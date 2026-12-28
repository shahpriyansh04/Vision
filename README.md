# Vision

Turn a YouTube lecture into something you can study from: notes, quizzes, a practice viva and answers to your questions. Built by four people for a hackathon in March 2025.

`Next.js` `React` `Redux Toolkit` `Tailwind CSS` `Node.js` `Express` `MongoDB` `Python` `Flask` `LangChain` `Groq` `gpt-oss-20b` `Pinecone` `Gemini` `Puppeteer`

![Vision study screen](docs/screenshots/player.webp)

[Demo](#demo) · [What we built](#what-we-built) · [Tech stack and why](#tech-stack-and-why) · [Decisions](#decisions-worth-explaining) · [Limits](#limits) · [Run it](#run-it-locally) · [Team](#team)

## Demo

[![Vision demo, looping preview](docs/demo/preview.webp)](docs/demo/vision-demo.mp4)

[Watch the full demo](docs/demo/vision-demo.mp4) (3 min 48 s, 1440p, no sound). Recorded without API keys, on the built-in sample lecture: the AI answers are simulated and labelled.

## The problem

Watching a lecture is passive. You can't search it, it doesn't test you, and finding one explanation again means dragging the slider. Vision turns the video into text and builds study tools on it.

## What we built

```mermaid
flowchart LR
  F[Next.js app] --> M[Flask ML service]
  F --> B[Express API]
  M --> Y[YouTube captions]
  M --> G[Groq: gpt-oss-20b]
  M --> P[(Pinecone)]
  B --> D[(MongoDB)]
  B --> S[Puppeteer screenshots]
  S --> GM[Gemini]
  F -. sample or uploaded frame .-> B
```

1. **Transcript.** Captions are fetched from YouTube, or from the built-in sample lecture, and grouped into two-minute pieces (30 seconds for videos under ten minutes), each with its start and end time.
2. **Notes and keywords.** The model writes structured notes and picks three key terms. The app uses those to find related videos and articles.
3. **Ask the video.** The pieces are stored as vectors. A question finds the closest two, and the model answers from them. Without a Pinecone key, the two pieces that share the most meaningful words with the question are used.
4. **Explain this moment.** A hidden browser takes a screenshot of the video at a chosen time, and Gemini explains what is on screen.
5. **Quiz.** Questions arrive one at a time, followed by a report.
6. **Practice viva.** The model asks an oral-exam question and prepares a model answer. It scores your reply on wording and on meaning, with short feedback. The wording score is measured in code, and the meaning score comes from the model.

## Tech stack and why

| Technology | What it does here | Why it fits |
|---|---|---|
| **Next.js 15, React 19** | Player, notes, quiz and viva | Many separate screens around one video |
| **Redux Toolkit** | Set up for shared state | The open lecture itself is kept in the browser, because the quiz opens in a new tab |
| **Flask** | Language-model features | The transcript and LangChain libraries are in Python, and a small API needs little setup |
| **Groq, gpt-oss-20b** | Notes, questions, feedback | Fast replies matter in a live quiz or viva, and a small model handles these short tasks. It replaced Llama 3.1 8B, which Groq retired in August 2026 |
| **LangChain** | Prompts and structured answers | Checks the model's reply against a fixed shape, so the quiz screen gets usable data |
| **Pinecone** | Finds relevant pieces | Hosted, and creates the embeddings too, so there was no model to run during a hackathon |
| **Express, MongoDB** | Accounts and screenshots | Quick to build, with no fixed schema to agree on first |
| **Puppeteer, Gemini** | Explains a frame | Captions miss what is drawn on a board. A screenshot captures it, and Gemini reads images |

## Decisions worth explaining

- **Captions instead of speech recognition.** They already exist and arrive in seconds. The cost is that a video without captions doesn't work.
- **Two-minute pieces.** Long enough to hold a whole explanation, and short enough to lead back to a moment in the video.
- **One quiz question at a time.** Earlier questions are sent along, so the model avoids repeating itself.
- **Different settings for different jobs.** Notes use temperature 0 to stay close to the lecture. Questions use 0.5 for variety.

## Demo mode and your own keys

Vision runs without any API key. Simulated answers carry a **Demo** label, and errors from a real provider are shown as errors, never replaced by demo text.

To get real answers, open **Settings** (the gear in the study screen) and add your own keys. They stay in your browser and are sent with each request as headers. The servers use them for that request and don't store or log them. The order is: your key, then the server's key, then demo.

| Key | Used for | Without it |
|---|---|---|
| Groq | Notes, keywords, answers, quiz, viva, `/test4` transcription | Demo text. The sample lecture has prepared material, and other lectures use sentences from their transcript |
| Pinecone | Finding passages by meaning | Keyword search over the transcript |
| Gemini | Explaining a frame | Prepared descriptions for the sample. The transcript around that moment for other videos |
| YouTube Data API | Related videos | Links to YouTube searches |
| Google Custom Search | Related articles | Links to Wikipedia and MIT OpenCourseWare searches |

The built-in sample lecture on hash tables is original: its slides, script and transcript were written for this project, and the voice is synthetic (Kokoro, Apache 2.0).

## Limits

- YouTube often blocks caption requests and playback from cloud servers such as Render. The app then says so. Setting `YOUTUBE_PROXY_URL` to a residential proxy is the usual way around it for captions.
- A video without captions doesn't work. Uploaded videos only get the player, screenshots and quick notes.
- The service endpoints are open. A key set on the server can be spent by anyone who can reach it, so prefer users' own keys on a public deployment.
- Google closed Custom Search to new customers and has announced its end for January 1, 2027. Article search falls back to search links without a key.
- Saved lectures and progress are kept in the browser, not in the account.

## How it is organised

| Folder | What it does | Built with |
|---|---|---|
| [`frontend/`](frontend) | Player, notes, quiz and viva screens | Next.js 15, React 19, Redux Toolkit |
| [`backend/`](backend) | Accounts and video screenshots | Express, MongoDB, Puppeteer |
| [`ml/`](ml) | Transcripts, notes, quizzes, viva and question answering | Flask, LangChain, Groq, Pinecone |

## Run it locally

You need Node.js 20 or newer, Python 3.11 or newer, and MongoDB. Each folder has an `.env.example` that explains its settings.

**Backend.** Runs on port 8000. YouTube screenshots use an installed Google Chrome, or the browser in `PUPPETEER_EXECUTABLE_PATH`.

```sh
cd backend
cp .env.example .env
npm install
npm run dev
```

**ML service.** Runs on port 5001. No key is required.

```sh
cd ml
cp .env.example .env
pip install -r requirements.txt
python app.py
```

**Web app.** Runs on port 3000.

```sh
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

## Deploy

1. **Database.** Create a MongoDB database, for example on Atlas, and copy its connection string.
2. **Render.** Create a Blueprint from this repository. `render.yaml` defines `vision-api` and `vision-ml`. Enter `MONGO_URI` and `ALLOWED_ORIGINS` (the Vercel address, without a slash at the end). `JWT_SECRET` is generated.
3. **Vercel.** Import the repository with `frontend` as the root directory. Set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_ML_URL` to the two Render addresses. They are built into the app, so redeploy after changing them.

The API runs from `backend/Dockerfile`, because Puppeteer needs Chrome and its system libraries at matching versions. The ML service uses about 110 MB of memory when idle, which fits Render's free 512 MB. Chrome playing a video usually does not: use a 2 GB plan for `vision-api` if you need YouTube screenshots. Everything else in it fits the free plan. Free services sleep when idle, so the first request can take about a minute. No persistent disk is needed.

## Team

[DivamSanghvi](https://github.com/DivamSanghvi), [Yugtgupta](https://github.com/Yugtgupta), [shahpriyansh04](https://github.com/shahpriyansh04) and [vedicamrudul](https://github.com/vedicamrudul).
