from langchain_core.prompts import ChatPromptTemplate

from providers import get_llm


def generate_keywords(transcript_text, api_key):
    prompt = """
    You are an expert at identifying key concepts from the transcripts i have provided you of the video.
    Give me only 3 key concepts from the entire transcript that you think are important to study more about.
    I will use those 3 concepts to generate questions for a quiz, and study more about them.
    Give only 3 key concepts, and keep it strictly comma separated.
    Keep the output in this format-
    atomic structure, periodic table, chemical bonding
    or
    Diffusion, osmosis, active transport
    or
    Photosynthesis, cellular respiration, fermentation
    
    """

    # Build the full prompt with the transcript text
    actual_prompt = ChatPromptTemplate.from_messages([
        ("system", prompt + "{transcript}"),
        ("human", "{input}")
    ])

    chain = actual_prompt | get_llm(api_key, temperature=0.2)
    response = chain.invoke({
        "transcript": transcript_text,
        "input": "generate 3 key concepts as comma separated from the information provided. Dont give anthing else",
    })

    # Return the keywords content
    return response.content
