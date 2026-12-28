from langchain_core.prompts import PromptTemplate

from providers import ApiError, get_llm

# Define the JSON schema
json_schema = {
    "title": "mcq_quiz_generator",
    "description": "Gives the quiz questions and correct answer and 4 options for each question and a hint for each question",
    "type": "object",
    "properties": {
        "question": {
            "type": "string",
            "description": "Give the quiz question"
        },
        "all_4_options": {
            "type": "object",
            "description": "All the 4 options for the question as a) b) c) d). There should be only 4 options",
            "properties": {
                "a": {"type": "string"},
                "b": {"type": "string"},
                "c": {"type": "string"},
                "d": {"type": "string"}
            }
        },
        "correct_answer": {
            "type": "string",
            "description": "The correct answer to the question."
        },
        "correct_answer_option": {
            "type": "string",
            "description": "The correct option (a, b, c, or d) corresponding to the correct answer."
        },
        "hint": {
            "type": "string",
            "description": "A hint for the question",
            "default": None
        }
    },
    "required": ["question", "correct_answer", "correct_answer_option", "all_4_options", "hint"]
}

def generate_quiz(topic, num_questions, api_key):
    # Chain the LLM to the structured output
    structured_llm = get_llm(api_key, temperature=0.5).with_structured_output(json_schema)
    quiz_questions = []  # contains all the quiz questions
    history = ""

    # Create a prompt template
    prompt_template = PromptTemplate.from_template("""
    You are a quiz generator. Generate a multiple-choice question (MCQ) on the topic of {topic}.
    Provide the question, four options labeled a, b, c, and d, the correct answer along with the correct option, and a hint.
    Ensure there are exactly four options.
    THE FORMAT SHOULD BE LIKE THIS STRICTLY like the one specified in the schema.
    Here are the questions that have already been generated:
    {history}
    THERE SHOULD BE NO DUPLICATE QUESTIONS STRICTLY.
    So these questions or related questions should not be generated again. Every question should be unique.
    """)

    for _ in range(num_questions):
        prompt = prompt_template.invoke({"topic": topic, "history": history})
        response = structured_llm.invoke(prompt)
        
        # Check if the response contains the required keys
        if response and all(key in response for key in ["question", "correct_answer", "all_4_options", "hint"]):
            quiz_questions.append(response)
            history += f"\nQuestion: {response['question']}\nOptions: {response['all_4_options']}\n"
        else:
            raise ApiError("The model returned an incomplete quiz question. Please try again.")

    return quiz_questions
