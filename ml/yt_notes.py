from langchain_core.prompts import ChatPromptTemplate

from providers import get_llm


def generate_notes_from_yt_in(transcript_text, api_key):
    prompt = """
    You are an expert at making notes for exam purposes from YouTube videos. I will provide you with a transcript of a YouTube video, 
    and you need to generate detailed notes based on the content of the video.
    The notes should be structured and cover all the key points discussed in the video.
    Identify which subject the video is about and generate notes accordingly.
    Include-
    - Key concepts and theories discussed in the video.
    - Any formulas, equations, or diagrams that were explained.
    - Definitions of important terms and concepts.
    - Any chemical reactions, equations, or mechanisms discussed.
    - Real-world applications or examples of the concepts.
    - At the last keep definitions or important points with heading summary(very short)
    The notes should be such that help the student prepare for an exam or understand the topic better.
    Make sure that the notes are clear, concise, and well-organized.
    The notes should be in the form of headings,subheadings, bullet points, and paragraphs.
    The notes should be in markdown format strictly.
    """

    # Build the full prompt with the transcript text
    actual_prompt = ChatPromptTemplate.from_messages([
        ("system", prompt + "{transcript}"),
        ("human", "{input}")
    ])

    chain = actual_prompt | get_llm(api_key, temperature=0)
    response = chain.invoke({
        "transcript": transcript_text,
        "input": "generate notes from the information provided",
    })

    # Return the notes content
    return response.content
