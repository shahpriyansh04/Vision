"use client";

// Loads a quiz on one topic and walks through it, one question at a time.
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ml } from "@/lib/api";
import { lectureContext, loadLecture } from "@/lib/lecture";
import { saveReport, scoreFor, shuffle, toQuestion } from "@/lib/quiz";

export function useQuiz(topic) {
  const router = useRouter();
  const [questions, setQuestions] = useState([]);
  const [demo, setDemo] = useState(false);
  const [error, setError] = useState("");
  const [index, setIndex] = useState(0);
  const [attempts, setAttempts] = useState([]);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [startTime, setStartTime] = useState(0);

  const load = useCallback(async () => {
    setError("");
    try {
      const data = await ml("/quiz", { topic, ...lectureContext(loadLecture()) });
      setQuestions(shuffle(data.quiz_questions).map(toQuestion));
      setDemo(data.demo);
      setStartTime(Date.now());
    } catch (err) {
      setError(err.message);
    }
  }, [topic]);

  useEffect(() => {
    load();
  }, [load]);

  const question = questions[index];
  const attemptNumber = attempts.filter((attempt) => attempt.questionId === question?.id).length + 1;

  const submitAnswer = () => {
    if (!question || !selectedAnswer) return;
    const isCorrect = selectedAnswer === question.correctAnswer;
    const allAttempts = [
      ...attempts,
      {
        questionId: question.id,
        userAnswer: selectedAnswer,
        isCorrect,
        score: scoreFor(isCorrect, attemptNumber),
        timeTaken: Math.round((Date.now() - startTime) / 1000),
      },
    ];
    setAttempts(allAttempts);
    setSelectedAnswer("");
    setStartTime(Date.now());

    // A wrong first answer gets a hint and one more try
    if (!isCorrect && attemptNumber === 1) return;
    if (index < questions.length - 1) {
      setIndex(index + 1);
    } else {
      saveReport({ topic, demo, questions, attempts: allAttempts, finishedAt: Date.now() });
      router.push("/test/quiz/report");
    }
  };

  return {
    question, number: index + 1, total: questions.length, demo, error, retry: load,
    showHint: attemptNumber === 2, selectedAnswer, setSelectedAnswer, submitAnswer,
  };
}
