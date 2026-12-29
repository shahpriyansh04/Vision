const puppeteer = require("puppeteer-core");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { ApiError, geminiKey, describeGoogleError } = require("../utils/providers");
const { describeDemoMoment } = require("../utils/demoMoment");

// gemini-1.5-flash, used originally, was shut down by Google in September 2025.
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";

const CHROME_PATH = process.env.PUPPETEER_EXECUTABLE_PATH;

// Chrome needs most of a small server's memory, so only one capture runs at a time.
let queue = Promise.resolve();
let waiting = 0;
const oneAtATime = (task) => {
  if (waiting >= 5) throw new ApiError("The screenshot service is busy. Try again in a minute.", 503);
  waiting += 1;
  const run = queue.then(task).finally(() => {
    waiting -= 1;
  });
  queue = run.catch(() => {});
  return run;
};

const captureFrame = async (videoId, timestamp) => {
  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: CHROME_PATH,
      channel: CHROME_PATH ? undefined : "chrome",
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-gpu",
        "--disable-dev-shm-usage",
        "--disable-extensions",
        "--mute-audio",
        "--autoplay-policy=no-user-gesture-required",
      ],
    });
  } catch (error) {
    console.error("Chrome did not start:", error.message.split("\n")[0]);
    throw new ApiError("The screenshot browser could not start on the server.", 500);
  }

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });

    // Set a realistic user agent to avoid YouTube blocking
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36"
    );

    const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&start=${Math.floor(
      timestamp
    )}&controls=0&modestbranding=1`;
    try {
      await page.goto(embedUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
    } catch {
      throw new ApiError("Could not reach YouTube to capture this moment. Try again later.");
    }

    // Ensure the video is playing, seek to the correct timestamp and wait until that frame is there
    try {
      await page.waitForSelector("video", { timeout: 15000 });
      await page.evaluate((ts) => {
        const video = document.querySelector("video");
        video.muted = true;
        video.currentTime = ts;
        video.play().catch(() => {});
      }, timestamp);
      await page.waitForFunction(
        (ts) => {
          const video = document.querySelector("video");
          return video && video.videoWidth > 0 && video.readyState >= 2 && !video.seeking && video.currentTime >= ts - 1;
        },
        { timeout: 20000 },
        timestamp
      );
    } catch {
      throw new ApiError(
        "YouTube did not play this video for our server, which is common for cloud hosts. No frame was captured."
      );
    }
    // Give the player's title bar time to fade
    await new Promise((resolve) => setTimeout(resolve, 3000));

    const video = await page.$("video");
    return Buffer.from(await video.screenshot({ type: "jpeg", quality: 85 }));
  } finally {
    await browser.close().catch(() => {});
  }
};

/**
 * Captures a screenshot from a YouTube video at a specific timestamp
 * and generates an AI-based explanation of the content.
 */
const captureYouTubeScreenshot = async (req, res) => {
  const { videoId } = req.body;
  const timestamp = Number(req.body.timestamp) || 0;
  if (!/^[\w-]{11}$/.test(videoId || "")) throw new ApiError("Video ID is required", 400);

  const frame = await oneAtATime(() => captureFrame(videoId, timestamp));
  const image = `data:image/jpeg;base64,${frame.toString("base64")}`;
  res.json({ success: true, image, ...(await explain(req, image)) });
};

/** Explains a frame that the browser captured itself, from the sample lecture or an uploaded video. */
const explainFrame = async (req, res) => {
  if (!/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(req.body.image || "")) {
    throw new ApiError("A JPEG or PNG frame is required", 400);
  }
  res.json({ success: true, ...(await explain(req, req.body.image)) });
};

// The frame is still useful when Gemini fails, so the reason is returned next to it.
const explain = async (req, image) => {
  const key = geminiKey(req);
  if (!key) return { description: describeDemoMoment(req.body), demo: true };
  try {
    return { description: await getGeminiDescription(image, key), demo: false };
  } catch (error) {
    const { message } = describeGoogleError(error, "Gemini");
    console.error("Gemini failed:", error.status || error.name);
    return { description: null, descriptionError: message, demo: false };
  }
};

// Function to Get Image Description from Gemini
const getGeminiDescription = async (image, key) => {
  const [, mimeType, data] = image.match(/^data:(image\/\w+);base64,(.+)$/);
  const model = new GoogleGenerativeAI(key).getGenerativeModel({ model: GEMINI_MODEL });
  const result = await model.generateContent([
    { inlineData: { mimeType, data } },
    "Describe what is shown in this screenshot from a YouTube video. Focus on any educational content, diagrams, text, or key visuals.",
  ]);
  return result.response.text();
};

module.exports = { captureYouTubeScreenshot, explainFrame };
