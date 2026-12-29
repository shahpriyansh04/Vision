"""Simulated answers for when there is no Groq key.

Every function returns the same shape as the real feature. Passages, word scores
and quoted sentences come from the actual transcript. Only the wording that a
language model would write is simulated, and the app labels it as a demo.
"""
import random
import re
from collections import Counter

from providers import ApiError
from retrieval import STOPWORDS, rank, sentences, stem, terms, words
from transcripts_from_yt_final import SAMPLE, SAMPLE_ID


def _clock(seconds):
    return f"{int(seconds) // 60:02d}:{int(seconds) % 60:02d}"


def _sample_bank(kind, video_id, topic):
    if video_id != SAMPLE_ID:
        return None
    return SAMPLE["demo"][kind].get(topic.strip().lower())


def keywords(passages, video_id):
    """Three key concepts, comma separated, like the real prompt asks for."""
    if video_id == SAMPLE_ID:
        return SAMPLE["demo"]["keywords"]
    text = " ".join(p["text"] for p in passages)
    tokens = words(text)
    singles = Counter(w for w in tokens if w not in STOPWORDS and len(w) > 3)
    pairs = Counter(
        (a, b)
        for a, b in zip(tokens, tokens[1:])
        if a not in STOPWORDS and b not in STOPWORDS and a != b and len(a) > 2 and len(b) > 2
    )
    chosen = []
    candidates = [(count * 2.5, " ".join(pair)) for pair, count in pairs.items() if count > 1]
    candidates += [(count, word) for word, count in singles.items()]
    for _, name in sorted(candidates, key=lambda c: (-c[0], c[1])):
        used = {stem(w) for c in chosen for w in c.split()}
        if not used & {stem(w) for w in name.split()}:
            chosen.append(name)
        if len(chosen) == 3:
            break
    return ", ".join(name.capitalize() for name in chosen)


def notes(passages, video_id):
    """Markdown notes. For other videos they are built from the transcript's own key sentences."""
    if video_id == SAMPLE_ID:
        return SAMPLE["demo"]["notes"]
    concepts = [k.strip() for k in keywords(passages, video_id).split(",") if k.strip()]
    lines = ["# Lecture Notes", "", "## Key concepts", ""]
    lines += [f"- **{concept}**" for concept in concepts]
    lines += ["", "## Key points", ""]
    everything = " ".join(p["text"] for p in passages)
    common = " ".join(word for word, _ in Counter(terms(everything)).most_common(12))
    for passage in passages:
        parts = sentences(passage["text"])
        best = sorted(index for _, index in rank(common, parts)[:2])
        lines += [f"### {_clock(passage['start'])}", ""] + [f"- {parts[i]}" for i in best] + [""]
    return "\n".join(lines).strip()


def answer(query, passages, video_id=None):
    """Prepared wording for common sample questions, otherwise the best matching transcript sentences."""
    asked = set(terms(query))
    if video_id == SAMPLE_ID and passages and asked:
        def overlap(item):
            expected = set(terms(item["question"]))
            return len(asked & expected) / len(asked | expected)

        best = max(SAMPLE["demo"]["answers"], key=overlap)
        if overlap(best) >= 0.6:
            return best["answer"]
    if not passages:
        return "I could not find that in this lecture. Try asking about something the lecturer explains."
    parts = [s for p in sorted(passages, key=lambda p: p["start"]) for s in sentences(p["text"])]
    ranked = [(score, i) for score, i in rank(query, parts, length_weight=0) if score > 0]
    keep = {i for score, i in ranked[:3] if score >= ranked[0][0] * 0.4}
    # The sentence after the best match usually finishes the explanation.
    if len(keep) < 3 and ranked and ranked[0][1] + 1 < len(parts):
        keep.add(ranked[0][1] + 1)
    return " ".join(parts[i] for i in sorted(keep))


def quiz(topic, num_questions, passages, video_id):
    """Questions with the same fields as the real structured output."""
    bank = _sample_bank("quiz", video_id, topic)
    if bank:
        return random.sample(bank, min(num_questions, len(bank)))
    if not passages:
        raise ApiError("Demo quizzes are built from a loaded lecture. Load one first, or add a Groq key in Settings.", 400)

    parts = [s for p in passages for s in sentences(p["text"]) if len(s.split()) >= 7]
    frequent = [w for w, _ in Counter(
        w for s in parts for w in words(s) if w not in STOPWORDS and len(w) > 3
    ).most_common(40)]
    order = [i for _, i in rank(topic, parts)]
    questions, used = [], set()
    for index in order:
        tokens = words(parts[index])
        gaps = [w for w in tokens if w in frequent and w not in used and tokens.count(w) == 1]
        if not gaps:
            continue
        gap = min(gaps, key=frequent.index)
        others = [w for w in frequent if stem(w) != stem(gap) and w not in words(parts[index])]
        if len(others) < 3:
            continue
        used.add(gap)
        options = random.sample(others[:15], 3) + [gap]
        random.shuffle(options)
        blanked = re.sub(rf"\b{re.escape(gap)}\b", "_____", parts[index], flags=re.I)
        letters = dict(zip("abcd", options))
        questions.append({
            "question": f"Complete the sentence from the lecture: \"{blanked}\"",
            "all_4_options": letters,
            "correct_answer": gap,
            "correct_answer_option": next(k for k, v in letters.items() if v == gap),
            "hint": f"It starts with \"{gap[0]}\" and has {len(gap)} letters.",
        })
        if len(questions) == num_questions:
            break
    if not questions:
        raise ApiError("This lecture is too short to build a demo quiz. Add a Groq key in Settings.", 422)
    return questions


def viva_question(topic, history, passages, video_id):
    """A question and its model answer, skipping the ones already asked in this session."""
    bank = _sample_bank("viva", video_id, topic)
    if bank:
        fresh = [item for item in bank if item["question"] not in history]
        item = (fresh or bank)[0]
        return item["question"], item["answer"]
    if not passages:
        raise ApiError("Demo vivas are built from a loaded lecture. Load one first, or add a Groq key in Settings.", 400)
    forms = [f"In your own words, what is {topic}?", f"Why is {topic} important in this lecture?",
             f"Can you give an example that explains {topic}?"]
    question = next((q for q in forms if q not in history), forms[0])
    parts = [s for p in passages for s in sentences(p["text"])]
    best = sorted(i for _, i in rank(topic, parts)[:3])
    return question, "Answer: " + " ".join(parts[i] for i in best)


def viva_feedback(question, model_answer, user_answer, literal):
    """Short teacher-style feedback. The literal score is measured, the semantic score is an estimate."""
    said = set(words(user_answer))
    item = next((i for bank in SAMPLE["demo"]["viva"].values() for i in bank if i["question"] == question), None)
    if item:
        covered = sum(1 for idea in item["ideas"] if said & set(idea))
        semantic = round(100 * covered / len(item["ideas"]))
        correct = item["short"]
    else:
        semantic = min(100, round(literal * 1.6))
        correct = " ".join(model_answer.replace("Answer:", "").split()[:18]) + "..."
    scores = f"Literal score: {literal}%, semantic score: {semantic}%."
    if semantic >= 70:
        return f"Well done, your answer is correct and covers the main ideas. {scores}"
    if semantic >= 40:
        return f"You are partly correct. {correct} {scores}"
    return f"Not quite. {correct} {scores}"
