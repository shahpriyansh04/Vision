"""Keyword search over a transcript (BM25), used when there is no Pinecone key."""
import math
import re
from collections import Counter

STOPWORDS = set(
    """a about above after again all also am an and any are as at be because been before being below between both but
    by can could did do does doing down during each few for from further get give had has have having he her here hers
    him his how i if in into is it its itself just let lets like look make many me more most much my need no nor not now
    of off on once one only or other our out over own really same see she should so some such take tell than that the
    their them then there these they thing think this those through to too under until up us use used very want was way
    we well were what when where which while who why will with would you your yeah okay going know say said says video
    lecture explain explained mean means called work works lecturer happen happens""".split()
)


def stem(word):
    for suffix in ("ingly", "edly", "ing", "ies", "ied", "ed", "es", "ly", "s"):
        if word.endswith(suffix) and len(word) - len(suffix) >= 3:
            word = word[: -len(suffix)] + ("y" if suffix in ("ies", "ied") else "")
            break
    if len(word) > 4 and word.endswith("e"):
        word = word[:-1]
    if len(word) > 4 and word[-1] == word[-2] and word[-1] not in "sl":
        word = word[:-1]
    return word


def words(text):
    return re.findall(r"[a-z][a-z0-9'+#-]*", text.lower().replace("'s", ""))


def terms(text):
    return [stem(w) for w in words(text) if w not in STOPWORDS and len(w) > 1]


def rank(query, texts, length_weight=0.75):
    """Score every text against the query. Returns [(score, index)], best first."""
    docs = [Counter(terms(t)) for t in texts]
    lengths = [sum(d.values()) for d in docs]
    average = (sum(lengths) / len(lengths)) if lengths else 1
    scored = []
    query_terms = set(terms(query))
    idf = {}
    for term in query_terms:
        found = sum(1 for d in docs if term in d)
        idf[term] = math.log(1 + (len(docs) - found + 0.5) / (found + 0.5))
    for index, doc in enumerate(docs):
        score = 0.0
        for term in query_terms:
            count = doc.get(term, 0)
            if count:
                score += idf[term] * count * 2.2 / (count + 1.2 * (1 - length_weight + length_weight * lengths[index] / (average or 1)))
        scored.append((score, index))
    return sorted(scored, key=lambda s: (-s[0], s[1]))


def search(query, passages, top_k=2):
    """The passages that share the most meaningful words with the query."""
    ranked = rank(query, [p["text"] for p in passages])[:top_k]
    return [passages[i] for score, i in ranked if score > 0]


def sentences(text):
    """Split into sentences. Automatic captions have no punctuation, so fall back to fixed windows."""
    parts = [s.strip() for s in re.split(r"(?<=[.?!])\s+", text) if s.strip()]
    result = []
    for part in parts:
        tokens = part.split()
        if len(tokens) <= 45:
            result.append(part)
        else:
            result.extend(" ".join(tokens[i : i + 25]) for i in range(0, len(tokens), 25))
    return result
