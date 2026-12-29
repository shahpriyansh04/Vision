"use client";

import { Suspense, useEffect, useRef } from "react";
import Link from "next/link";
import { Mic, MicOff, Send } from "lucide-react";
import DemoBadge from "@/components/demo-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useViva } from "@/hooks/use-viva";
import { cn } from "@/lib/utils";

function Viva() {
  const {
    audioURL, topics, topic, setTopic, messages, current, isLoading, error, canRecord,
    isRecording, toggleRecording, answer, setAnswer, askQuestion, sendAnswer,
  } = useViva();
  const chatContainerRef = useRef(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <main className="mx-auto grid min-h-screen max-w-[1280px] items-center gap-x-20 px-5 pt-8 pb-10 sm:px-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:px-20">
      <div className="flex items-center gap-6 pb-8 lg:flex-col lg:gap-10 lg:pb-0">
        <div
          aria-hidden="true"
          className={cn(
            "relative grid size-24 shrink-0 place-items-center rounded-full border-[1.5px] border-primary transition-shadow duration-300 lg:size-60",
            isRecording && "bg-primary text-primary-foreground shadow-[0_0_0_8px_var(--marker)] lg:shadow-[0_0_0_14px_var(--marker)]"
          )}
        >
          <Mic className={cn("size-9 lg:size-20", isRecording && "animate-pulse")} strokeWidth={1.2} />
        </div>
        <Link
          href="/test"
          className="font-medium underline decoration-input underline-offset-4 hover:decoration-foreground"
        >
          Back to the lecture
        </Link>
      </div>

      <div className="min-w-0">
        <h1 className="font-display text-[40px] leading-tight tracking-[-0.015em]">Practice Viva</h1>
        <div
          ref={chatContainerRef}
          role="log"
          aria-label="Viva conversation"
          tabIndex={0}
          className="mt-5 h-[420px] overflow-y-auto border-y border-foreground py-5 pr-3 focus-visible:-outline-offset-2 lg:h-[460px]"
        >
          {messages.length === 0 && !isLoading && (
            <p className="max-w-[46ch] font-display text-xl leading-normal text-muted-foreground">
              {topics.length
                ? "Select a topic and generate a question. Then answer it by voice or by typing."
                : "Load a lecture first. Its key concepts become the viva topics."}
            </p>
          )}
          <div className="space-y-6">
            {messages.map((message, index) => (
              <div
                key={index}
                className={cn(
                  "w-fit max-w-[62ch] leading-relaxed break-words",
                  message.isUser && "ml-auto max-w-[85%] border border-input bg-card px-4 py-3"
                )}
              >
                {message.text}
                {message.demo && (
                  <div className="mt-2">
                    <DemoBadge>Demo examiner</DemoBadge>
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <p role="status" className="animate-pulse text-muted-foreground">
                Processing...
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {error && (
            <p role="alert" className="text-[15px] font-medium text-destructive">
              {error}
            </p>
          )}
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              sendAnswer();
            }}
          >
            <Button
              type="button"
              onClick={toggleRecording}
              variant={isRecording ? "default" : "outline"}
              size="icon"
              className="size-11"
              disabled={!canRecord || !current || isLoading}
              aria-label={isRecording ? "Stop recording" : "Record answer"}
              title={canRecord ? undefined : "This browser has no speech recognition. Type your answer."}
            >
              {isRecording ? <MicOff /> : <Mic />}
            </Button>

            <Input
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              disabled={!current || isLoading}
              aria-label="Your answer"
              placeholder="Your transcribed speech will appear here..."
              className="h-11"
            />

            <Button
              type="submit"
              size="icon"
              className="size-11"
              disabled={!current || !answer.trim() || isLoading}
              aria-label="Send answer"
            >
              <Send />
            </Button>
          </form>

          <div className="flex gap-2">
            <Select value={topic} onValueChange={setTopic} disabled={!!current || !topics.length}>
              <SelectTrigger className="h-11 min-w-0" aria-label="Topic">
                <SelectValue placeholder="Select the topic" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {topics.map((keyword) => (
                    <SelectItem key={keyword} value={keyword}>
                      {keyword}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <Button onClick={askQuestion} disabled={!!current || isLoading || !topics.length} className="h-11">
              Generate
            </Button>
          </div>

          {audioURL && (
            <audio controls src={audioURL} aria-label="Your recording" className="h-11 w-full">
              Your browser does not support the audio element.
            </audio>
          )}
        </div>
      </div>
    </main>
  );
}

export default function VivaPage() {
  // useSearchParams needs a boundary in production builds
  return (
    <Suspense>
      <Viva />
    </Suspense>
  );
}
