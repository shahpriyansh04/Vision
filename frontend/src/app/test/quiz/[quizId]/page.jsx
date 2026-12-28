"use client";

import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import DemoBadge from "@/components/demo-badge";
import { useQuiz } from "@/hooks/use-quiz";

export default function TakeQuizPage() {
  const topic = decodeURIComponent(useParams().quizId);
  const {
    question, number, total, demo, error, retry,
    showHint, selectedAnswer, setSelectedAnswer, submitAnswer,
  } = useQuiz(topic);

  if (error) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
        <p role="alert" className="text-red-600">{error}</p>
        <button onClick={retry} className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200">
          Try again
        </button>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="h-screen flex items-center justify-center" role="status" aria-label="Loading quiz">
        <Loader2 className="w-12 h-12 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      {question && (
        <div className="max-w-2xl mx-auto bg-white shadow-md rounded-lg p-8">
          <h2 className="text-2xl font-bold mb-4">
            {topic} {demo && <DemoBadge>Demo quiz</DemoBadge>}
          </h2>

          <p className="text-lg mb-6">{question.text}</p>

          {showHint && (
            <div className="bg-pink-100 border-l-4 border-pink-500 p-4 mb-4">
              <p className="font-semibold">Not quite. Hint: {question.hint}</p>
            </div>
          )}

          <div className="space-y-4">
            {question.options.map((option) => (
              <button
                key={option}
                onClick={() => setSelectedAnswer(option)}
                aria-pressed={selectedAnswer === option}
                className={`w-full p-3 text-left rounded-lg transition-colors 
                  ${
                    selectedAnswer === option
                      ? "bg-blue-300 text-white"
                      : "bg-gray-100 hover:bg-gray-200"
                  }`}
              >
                {option}
              </button>
            ))}
          </div>

          <button
            onClick={submitAnswer}
            disabled={!selectedAnswer}
            className="mt-6 w-full p-3 bg-green-300 text-slate-700 rounded-lg 
              disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Next
          </button>

          <div className="mt-4 text-center">
            Question {number} of {total}
          </div>
        </div>
      )}
    </div>
  );
}
