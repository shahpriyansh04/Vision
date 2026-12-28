# Vision

Turn a YouTube lecture into something you can study from: notes, quizzes, a practice viva and answers to your questions. Built by four people for a hackathon in March 2025.

`Next.js` `React` `Redux Toolkit` `Tailwind CSS` `Node.js` `Express` `MongoDB` `Python` `Flask` `LangChain` `Groq` `Llama 3.1` `Pinecone` `Gemini` `Puppeteer`

![Vision study screen](docs/screenshots/player.webp)

[What we built](#what-we-built) · [Tech stack and why](#tech-stack-and-why) · [Decisions](#decisions-worth-explaining) · [Limits](#limits) · [Run it](#run-it-locally) · [Team](#team)

## The problem

Watching a lecture is passive. You can't search it, it doesn't test you, and finding one explanation again means dragging the slider. Vision turns the video into text and builds study tools on it.

## What we built

```mermaid
flowchart LR
  F[Next.js app] --> M[Flask ML service]
  F --> B[Express API]
  M --> Y[YouTube captions]
  M --> G[Groq: Llama 3.1]
  M --> P[(Pinecone)]
  B --> D[(MongoDB)]
  B --> S[Puppeteer screenshots]
  S --> GM[Gemini]
```

1. **Transcript.** Captions are fetched from YouTube and grouped into two-minute pieces, each with its start and end time.
2. **Notes and keywords.** The model writes structured notes and picks three key terms. The app uses those to find related videos and articles.
3. **Ask the video.** The pieces are stored as vectors. A question finds the closest two, and the model answers from them.
4. **Explain this moment.** A hidden browser takes a screenshot of the video at a chosen time, and Gemini explains what is on screen.
5. **Quiz.** Questions arrive one at a time, followed by a report.
6. **Practice viva.** The model asks an oral-exam question and prepares a model answer. It scores your reply on wording and on meaning, with short feedback.

## Tech stack and why

| Technology | What it does here | Why it fits |
|---|---|---|
| **Next.js 15, React 19** | Player, notes, quiz and viva | Many separate screens around one video |
| **Redux Toolkit** | Shares state between screens | The quiz and viva need what the player screen loaded |
| **Flask** | Language-model features | The transcript and LangChain libraries are in Python, and a small API needs little setup |
| **Groq, Llama 3.1 8B** | Notes, questions, feedback | Fast replies matter in a live quiz or viva, and a small model handles these short tasks |
| **LangChain** | Prompts and structured answers | Checks the model's reply against a fixed shape, so the quiz screen gets usable data |
| **Pinecone** | Finds relevant pieces | Hosted, and creates the embeddings too, so there was no model to run during a hackathon |
| **Express, MongoDB** | Accounts and screenshots | Quick to build, with no fixed schema to agree on first |
| **Puppeteer, Gemini** | Explains a frame | Captions miss what is drawn on a board. A screenshot captures it, and Gemini reads images |

## Decisions worth explaining

- **Captions instead of speech recognition.** They already exist and arrive in seconds. The cost is that a video without captions doesn't work.
- **Two-minute pieces.** Long enough to hold a whole explanation, and short enough to lead back to a moment in the video.
- **One quiz question at a time.** Earlier questions are sent along, so the model avoids repeating itself.
- **Different settings for different jobs.** Notes use temperature 0 to stay close to the lecture. Questions use 0.5 for variety.

## Limits

- Stored pieces and search questions currently use two different embedding models, so "Ask the video" can pick the wrong passages. Both should use the same one.
- All videos share one space in Pinecone, so answers can mix lectures.
- The viva history is shared by everyone using the server.

## How it is organised

| Folder | What it does | Built with |
|---|---|---|
| [`frontend/`](frontend) | Player, notes, quiz and viva screens | Next.js 15, React 19, Redux Toolkit |
| [`backend/`](backend) | Accounts and video screenshots | Express, MongoDB, Puppeteer |
| [`ml/`](ml) | Transcripts, notes, quizzes, viva and question answering | Flask, LangChain, Groq, Pinecone |

## Run it locally

**Web app**

```sh
cd frontend
npm install
npm run dev
```

**Backend.** Set `MONGO_URI` in `backend/.env`. It runs on port 8000.

```sh
cd backend
npm install
npm run dev
```

**ML service.** Set `GROQ_API_KEY`, `PINECONE_API_KEY` and `HUGGINGFACE_API_KEY` in `ml/.env`. It runs on port 5001.

```sh
cd ml
pip install -r requirements.txt
python app.py
```

`ml/app.py` loads a data file from a fixed Windows path for the `/filter_posts` route. Remove that line and the route to start the service on another machine.

## Team

[DivamSanghvi](https://github.com/DivamSanghvi), [Yugtgupta](https://github.com/Yugtgupta), [shahpriyansh04](https://github.com/shahpriyansh04) and [vedicamrudul](https://github.com/vedicamrudul).
