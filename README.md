# Vision

Turn a YouTube lecture into something you can study from: notes, quizzes, a practice viva and answers to your questions. A hackathon project.

## What it does

- **Transcript and notes:** fetches a timestamped transcript and writes structured notes from it.
- **Ask the video:** stores the transcript in Pinecone and answers questions from the most relevant parts.
- **Quizzes:** generates questions from the content and shows a report.
- **Practice viva:** asks oral-exam questions on a topic and gives feedback on your answers.
- **Keywords and screenshots:** picks out key terms and captures frames from the video.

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
