import logging
import os

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

load_dotenv()

import demo
from keyword_identification_from_video import generate_keywords
from providers import ApiError, describe_error, groq_key, pinecone_key, transcribe_file
from qna_using_pinecone import answer_using_relevant_text, query_pinecone, store_embeddings
from quiz import generate_quiz
from retrieval import search
from transcripts_from_yt_final import (
    SAMPLE,
    SAMPLE_ID,
    extract_video_id,
    fetch_captions,
    group_captions,
    join_captions,
)
from viva_tool_final import generate_feedback, generate_viva_questions_and_answer, literal_score, to_messages
from yt_notes import generate_notes_from_yt_in

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 25 * 1024 * 1024
log = logging.getLogger("vision-ml")

# Comma-separated list of web app addresses. Without it, only a local web app may call this service.
origins = [o.strip().rstrip("/") for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()]
CORS(
    app,
    origins=origins or [r"http://localhost:\d+", r"http://127\.0\.0\.1:\d+"],
    allow_headers=["Content-Type", "Authorization", "x-groq-key", "x-pinecone-key"],
)


@app.errorhandler(ApiError)
@app.errorhandler(Exception)
def handle_error(error):
    code = getattr(error, "code", None)
    if isinstance(code, int) and 400 <= code < 500:  # Flask's own errors, such as 404
        return jsonify({"error": getattr(error, "description", "Bad request")}), code
    message, status = describe_error(error)
    # Only the type is logged: messages from providers can repeat parts of a request.
    log.error("%s failed: %s (%s)", request.path, type(error).__name__, status)
    return jsonify({"error": message}), status


def body():
    return request.get_json(silent=True) or {}


def required(data, field, message):
    value = data.get(field)
    value = value.strip() if isinstance(value, str) else value
    if not value:
        raise ApiError(message, 400)
    return value


def lecture_pieces(data):
    """Transcript pieces sent back by the browser, so the server keeps no state between requests."""
    if data.get("video_id") == SAMPLE_ID:
        return group_captions(SAMPLE["captions"])
    pieces = data.get("transcript") or []
    if not isinstance(pieces, list):
        raise ApiError("The transcript has the wrong format.", 400)
    return [
        {"text": str(p["text"]), "start": float(p.get("start", 0)), "end": float(p.get("end", 0))}
        for p in pieces[:500]
        if isinstance(p, dict) and p.get("text")
    ]


def load_captions(data):
    """(video id, caption entries) for the YouTube link or the built-in sample in a request."""
    if data.get("video_id") == SAMPLE_ID:
        return SAMPLE_ID, fetch_captions(SAMPLE_ID)
    video_id = extract_video_id(required(data, "youtube_url", "No YouTube URL provided"))
    return video_id, fetch_captions(video_id)


@app.route("/")
def home():
    return "Vision ML service"


@app.route("/health")
def health():
    # Tells the settings screen which features have a server key. Never the keys themselves.
    return jsonify({
        "status": "ok",
        "providers": {"groq": bool(os.getenv("GROQ_API_KEY")), "pinecone": bool(os.getenv("PINECONE_API_KEY"))},
    })


def make_notes(captions, video_id, key):
    if key:
        return generate_notes_from_yt_in(join_captions(captions), key)
    return demo.notes(group_captions(captions), video_id)


def make_keywords(captions, video_id, key):
    if key:
        return generate_keywords(join_captions(captions), key)
    return demo.keywords(group_captions(captions), video_id)


@app.route("/all", methods=["POST"])
def load_lecture():
    """Everything the study screen needs for one lecture."""
    video_id, captions = load_captions(body())
    pieces = group_captions(captions)
    key = groq_key()
    result = {
        "video_id": video_id,
        "title": SAMPLE["title"] if video_id == SAMPLE_ID else None,
        "transcript_with_timestamps": pieces,
        "notes": make_notes(captions, video_id, key),
        "keywords": make_keywords(captions, video_id, key),
        "demo": not key,
    }
    if pinecone_key():
        try:
            store_embeddings(pieces, video_id, pinecone_key())
        except Exception as error:  # The notes are still good, so report this next to them.
            result["warning"] = describe_error(error)[0]
            log.error("/all could not store embeddings: %s", type(error).__name__)
    return jsonify(result)


@app.route("/transcribe_with_timestamps", methods=["POST"])
def transcribe_with_timestamps():
    _, captions = load_captions(body())
    return jsonify({"transcript_with_timestamps": group_captions(captions)})


@app.route("/transcribe_text", methods=["POST"])
def transcribe_text():
    _, captions = load_captions(body())
    return jsonify({"transcript_text": join_captions(captions)})


@app.route("/transcribe", methods=["POST"])
def transcribe():
    """Speech to text for an uploaded video. There is no demo version: only a model can hear the audio."""
    video = request.files.get("video")
    if not video:
        raise ApiError("No video file provided", 400)
    if not groq_key():
        raise ApiError("Transcribing an uploaded video needs a Groq key. Add one in Settings.", 400)
    return jsonify({"segments": transcribe_file(video.filename, video.read(), groq_key())})


@app.route("/yt_notes", methods=["POST"])
def yt_notes():
    video_id, captions = load_captions(body())
    return jsonify({"notes": make_notes(captions, video_id, groq_key()), "demo": not groq_key()})


@app.route("/generate_keywords", methods=["POST"])
def generate_keywords_route():
    video_id, captions = load_captions(body())
    return jsonify({"keywords": make_keywords(captions, video_id, groq_key()), "demo": not groq_key()})


@app.route("/query", methods=["POST"])
def query_route():
    data = body()
    query_text = required(data, "query", "No query provided")
    video_id = required(data, "video_id", "Load a lecture before asking about it.")
    pieces = lecture_pieces(data)

    passages, retrieval = [], "pinecone"
    if pinecone_key():
        passages = query_pinecone(query_text, video_id, pinecone_key())
        if not passages and pieces:
            # The key was added after this lecture was loaded. New vectors take a moment to
            # become searchable, so this question uses keyword search.
            store_embeddings(pieces, video_id, pinecone_key())
    if not passages:
        retrieval = "keyword"
        passages = search(query_text, pieces)

    if groq_key():
        answer = answer_using_relevant_text(query_text, "---".join(p["text"] for p in passages), groq_key())
    else:
        answer = demo.answer(query_text, passages, video_id)
    return jsonify({
        "response": answer,
        "sources": sorted(({"start": p["start"], "end": p["end"]} for p in passages), key=lambda p: p["start"]),
        "retrieval": retrieval,
        "demo": not groq_key(),
    })


@app.route("/quiz", methods=["POST"])
def quiz():
    data = body()
    topic = required(data, "topic", "No topic provided")
    try:
        num_questions = max(1, min(10, int(data.get("num_questions", 5))))
    except (TypeError, ValueError):
        raise ApiError("num_questions must be a number.", 400)
    if groq_key():
        questions = generate_quiz(topic, num_questions, groq_key())
    else:
        questions = demo.quiz(topic, num_questions, lecture_pieces(data), data.get("video_id"))
    return jsonify({"quiz_questions": questions, "demo": not groq_key()})


@app.route("/viva", methods=["POST"])
def viva():
    data = body()
    topics = required(data, "topics", "No topics provided")
    history = [str(h) for h in data.get("history") or []]
    if groq_key():
        question, answer = generate_viva_questions_and_answer(topics, to_messages(history), groq_key())
    else:
        question, answer = demo.viva_question(topics, history, lecture_pieces(data), data.get("video_id"))
    return jsonify({"question": question, "answer": answer, "demo": not groq_key()})


@app.route("/viva/feedback", methods=["POST"])
def viva_feedback():
    """Feedback on a typed or spoken answer. Speech is turned into text in the browser, so no audio is needed."""
    data = body()
    question = required(data, "question", "Missing required fields")
    answer = required(data, "answer", "Missing required fields")
    user_answer = required(data, "user_answer", "Missing required fields")
    literal = literal_score(answer.replace("Answer:", ""), user_answer)
    if groq_key():
        history = to_messages(data.get("history"))
        feedback = generate_feedback(question, answer, user_answer, history, literal, groq_key())
    else:
        feedback = demo.viva_feedback(question, answer, user_answer, literal)
    return jsonify({"feedback": feedback, "literal_score": literal, "demo": not groq_key()})


if __name__ == "__main__":
    app.run(debug=False, host="0.0.0.0", port=int(os.getenv("PORT", 5001)))
