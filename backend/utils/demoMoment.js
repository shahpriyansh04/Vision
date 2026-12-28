// Simulated "explain this moment" answers, used when there is no Gemini key.
// The sample lecture has a prepared description for each slide. For other videos there is
// nothing that can read the picture, so the text comes from the transcript around that moment.
const scenes = require("./sampleScenes.json");

const SAMPLE_ID = "sample-hash-tables";

const clock = (seconds) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

const describeDemoMoment = ({ videoId, timestamp, transcriptText }) => {
  const time = Number(timestamp) || 0;
  if (videoId === SAMPLE_ID) {
    return [...scenes].reverse().find((scene) => time >= scene.start)?.description || scenes[0].description;
  }
  const spoken = String(transcriptText || "").trim().split(/\s+/).slice(0, 70).join(" ");
  return spoken
    ? `Reading the picture needs a Gemini key. Around ${clock(time)} the lecturer says: "${spoken}..."`
    : "The frame was captured. Reading what is on it needs a Gemini key, which you can add in Settings.";
};

module.exports = { describeDemoMoment, SAMPLE_ID };
