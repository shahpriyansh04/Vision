"use client";

import { useParams } from "next/navigation";
import { Lightbulb } from "lucide-react";
import DemoBadge from "@/components/demo-badge";
import { Button } from "@/components/ui/button";
import { useQuiz } from "@/hooks/use-quiz";
import { cn } from "@/lib/utils";

// The questions as ticks on the lecture timeline, with the knob on the current one
function QuizTimeline({ number, total }) {
  const position = (n) => `${total > 1 ? ((n - 1) / (total - 1)) * 100 : 0}%`;
  return (
    <div aria-hidden="true" className="relative mx-1.5 h-3.5">
      <span className="absolute inset-x-0 top-1.5 h-px bg-input" />
      <span className="absolute top-[5px] left-0 h-[3px] bg-primary" style={{ width: position(number) }} />
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className="absolute top-0.5 h-[9px] w-px bg-muted-foreground" style={{ left: position(i + 1) }} />
      ))}
      <span
        className="absolute top-0 -ml-1.5 size-[13px] rounded-full bg-primary shadow-[0_0_0_4px_var(--marker)]"
        style={{ left: position(number) }}
      />
    </div>
  );
}

export default function TakeQuizPage() {
  const topic = decodeURIComponent(useParams().quizId);
  const {
    question, number, total, demo, error, retry,
    showHint, selectedAnswer, setSelectedAnswer, submitAnswer,
  } = useQuiz(topic);

  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-5 p-6 text-center">
        <p role="alert" className="max-w-[56ch] font-medium text-destructive">{error}</p>
        <Button variant="outline" onClick={retry}>
          Try again
        </Button>
      </main>
    );
  }

  if (!question) {
    return (
      <main className="mx-auto max-w-[760px] px-5 pt-14 sm:px-10" role="status" aria-label="Loading quiz">
        <div className="animate-pulse">
          <div className="h-8 w-52 bg-muted" />
          <div className="mt-10 h-px bg-input" />
          <div className="mt-12 h-7 w-4/5 bg-muted" />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="mt-6 h-6 border-b bg-muted" />
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[760px] px-5 pt-10 pb-16 sm:px-10 sm:pt-14">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-[28px] leading-tight break-words">
          {topic} {demo && <DemoBadge>Demo quiz</DemoBadge>}
        </h1>
        <div className="text-[15px] text-muted-foreground">
          Question {number} of {total}
        </div>
      </div>
      <div className="mt-6">
        <QuizTimeline number={number} total={total} />
      </div>

      <p className="mt-12 mb-7 font-display text-[26px] leading-snug text-pretty break-words">{question.text}</p>

      {showHint && (
        <p role="status" className="mb-6 flex gap-3 border border-input bg-accent px-4 py-3 leading-normal font-medium">
          <Lightbulb className="mt-0.5 size-5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
          <span>Not quite. Hint: {question.hint}</span>
        </p>
      )}

      <div className="border-t border-foreground">
        {question.options.map((option) => {
          const selected = selectedAnswer === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => setSelectedAnswer(option)}
              aria-pressed={selected}
              className={cn(
                "grid w-full grid-cols-[22px_minmax(0,1fr)] items-start gap-3.5 border-b border-input px-1 py-4 text-left leading-normal break-words transition-colors hover:bg-accent focus-visible:-outline-offset-2",
                selected && "bg-accent font-medium"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "mt-0.5 grid size-5 place-items-center rounded-full border-[1.5px] border-ring",
                  selected && "border-primary after:size-2.5 after:rounded-full after:bg-primary"
                )}
              />
              {option}
            </button>
          );
        })}
      </div>

      <Button onClick={submitAnswer} disabled={!selectedAnswer} className="mt-7 h-12 min-w-40 text-base max-sm:w-full">
        Next
      </Button>
    </main>
  );
}
