import os

from langchain_core.prompts import ChatPromptTemplate

from providers import get_llm, get_pinecone

INDEX_NAME = os.getenv("PINECONE_INDEX", "synergy")

# Passages and questions must use the same model, or their vectors cannot be compared.
EMBEDDING_MODEL = "llama-text-embed-v2"
EMBEDDING_DIMENSION = 1024
EMBED_BATCH = 90


def video_namespace(video_id):
    """Every video has its own namespace, so answers never mix lectures."""
    return f"video-{video_id}"


def _index(pc, create=False):
    if create and not pc.has_index(INDEX_NAME):
        pc.create_index(
            name=INDEX_NAME,
            dimension=EMBEDDING_DIMENSION,
            metric="cosine",
            spec={"serverless": {"cloud": "aws", "region": "us-east-1"}},
        )
    return pc.Index(INDEX_NAME)


def _embed(pc, texts, input_type):
    vectors = []
    for start in range(0, len(texts), EMBED_BATCH):
        batch = pc.inference.embed(
            model=EMBEDDING_MODEL,
            inputs=texts[start : start + EMBED_BATCH],
            parameters={"input_type": input_type, "dimension": EMBEDDING_DIMENSION},
        )
        vectors.extend(e["values"] for e in batch)
    return vectors


def store_embeddings(passages, video_id, api_key):
    """Embed the transcript pieces and store them in this video's namespace."""
    pc = get_pinecone(api_key)
    index = _index(pc, create=True)
    embeddings = _embed(pc, [p["text"] for p in passages], "passage")

    # Fixed ids, so loading the same video again replaces its vectors instead of adding copies.
    vectors = [
        {
            "id": f"piece-{number}",
            "values": values,
            "metadata": {"text": p["text"], "start": p["start"], "end": p["end"]},
        }
        for number, (p, values) in enumerate(zip(passages, embeddings))
    ]
    index.upsert(vectors=vectors, namespace=video_namespace(video_id), batch_size=100, show_progress=False)


def query_pinecone(query, video_id, api_key, top_k=2):
    """The transcript pieces closest in meaning to the question."""
    pc = get_pinecone(api_key)
    if not pc.has_index(INDEX_NAME):
        return []
    results = _index(pc).query(
        namespace=video_namespace(video_id),
        vector=_embed(pc, [query], "query")[0],
        top_k=top_k,
        include_values=False,
        include_metadata=True,
    )
    return [
        {"text": m.metadata["text"], "start": m.metadata["start"], "end": m.metadata["end"]} for m in results.matches
    ]


def answer_using_relevant_text(query, relevant_text, api_key):
    """Generate an answer using retrieved relevant text."""
    prompt = """
    Your role is to answer the question based on the information provided.
    Be concise and to the point. Keep your answer short and simple using the information given yet comprehensive.
    Answer the question using the information provided.
    """

    # Build the full prompt with the transcript text
    actual_prompt = ChatPromptTemplate.from_messages([
        ("system", prompt + "{relevant_text}"),
        ("human", "Answer the question: {query} using the provided information")
    ])

    chain = actual_prompt | get_llm(api_key, temperature=0)
    return chain.invoke({"relevant_text": relevant_text, "query": query}).content
