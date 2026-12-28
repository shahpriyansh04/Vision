// Quiz scoring, shared by the quiz screen and its report.
const STORAGE_KEY = "vision:quiz-report";

export const shuffle = (items) =>
  items
    .map((value) => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value);

// Turns a question from the ML service into what the screen shows. The model sometimes writes
// the answer slightly differently from the option, so the option letter decides when it is there.
export function toQuestion(raw, index) {
  const options = raw.all_4_options;
  const letter = raw.correct_answer_option?.trim().toLowerCase().match(/[a-d]/)?.[0];
  return {
    id: `q${index + 1}`,
    text: raw.question,
    options: shuffle(Object.values(options)),
    correctAnswer: options[letter] ?? raw.correct_answer,
    hint: raw.hint,
  };
}

// A right first answer is worth 1 point, and a right second answer half a point.
export const scoreFor = (isCorrect, attemptNumber) => (!isCorrect ? 0 : attemptNumber === 1 ? 1 : 0.5);

export function summarize({ questions, attempts }) {
  const results = questions.map((question, index) => {
    const tries = attempts.filter((attempt) => attempt.questionId === question.id);
    return {
      ...question,
      label: `Q${index + 1}`,
      userAnswer: tries.at(-1)?.userAnswer,
      score: Math.max(0, ...tries.map((attempt) => attempt.score)),
      tries: tries.length,
      timeTaken: tries.reduce((sum, attempt) => sum + attempt.timeTaken, 0),
    };
  });
  const score = results.reduce((sum, result) => sum + result.score, 0);
  const totalTime = results.reduce((sum, result) => sum + result.timeTaken, 0);
  return {
    results,
    score,
    percent: (score / results.length) * 100,
    totalTime,
    averageTime: totalTime / results.length,
    strengths: results.filter((result) => result.score === 1),
    toImprove: results.filter((result) => result.score < 1),
  };
}

// Kept in the tab instead of the address, which is too short for a long quiz.
export const saveReport = (report) => sessionStorage.setItem(STORAGE_KEY, JSON.stringify(report));
export function loadReport() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}
