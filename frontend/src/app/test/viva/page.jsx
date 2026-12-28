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
    <div className="min-h-screen bg-gradient-to-br from-white via-purple-100 to-purple-300 flex items-center justify-center p-4">
      <div className="w-full max-w-7xl flex flex-col lg:flex-row items-start">
        <div className="w-full lg:w-1/2 flex flex-col items-center justify-center gap-6 py-8 lg:h-[500px]">
          <div
            aria-hidden
            className={`flex h-48 w-48 items-center justify-center rounded-full bg-purple-200 ${
              isRecording ? "animate-pulse" : ""
            }`}
          >
            <Mic className="h-20 w-20 text-purple-600" />
          </div>
          <Link href="/test" className="text-purple-800 underline">
            Back to the lecture
          </Link>
        </div>

        <div className="w-full lg:w-1/2 lg:pl-8">
          <h1 className="mb-4 text-2xl font-bold text-purple-900">Practice Viva</h1>
          <div
            ref={chatContainerRef}
            role="log"
            aria-label="Viva conversation"
            className="h-[500px] mb-4 space-y-4 pr-8 overflow-y-auto"
          >
            {messages.length === 0 && (
              <p className="text-purple-900/70">
                {topics.length
                  ? "Select a topic and generate a question. Then answer it by voice or by typing."
                  : "Load a lecture first. Its key concepts become the viva topics."}
              </p>
            )}
            {messages.map((message, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg h-auto w-fit max-w-[80%] bg-white shadow-md break-words ${
                  message.isUser ? "ml-auto" : ""
                }`}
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
              <div role="status" className="text-center text-purple-500 font-semibold">
                Processing...
              </div>
            )}
          </div>

          <div className="space-y-2">
            {error && (
              <p role="alert" className="text-sm text-red-600">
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
                variant={isRecording ? "destructive" : "secondary"}
                size="icon"
                className="rounded-full shadow-md"
                disabled={!canRecord || !current || isLoading}
                aria-label={isRecording ? "Stop recording" : "Record answer"}
                title={canRecord ? undefined : "This browser has no speech recognition. Type your answer."}
              >
                {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>

              <Input
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                disabled={!current || isLoading}
                aria-label="Your answer"
                placeholder="Your transcribed speech will appear here..."
                className="rounded-full bg-white shadow-md border-purple-200 focus:border-purple-300 focus:ring-purple-300"
              />

              <Button
                type="submit"
                size="icon"
                className="rounded-full shadow-md bg-purple-500 hover:bg-purple-600 text-white"
                disabled={!current || !answer.trim() || isLoading}
                aria-label="Send answer"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>

            <div className="flex gap-2">
              <Select value={topic} onValueChange={setTopic} disabled={!!current || !topics.length}>
                <SelectTrigger className="bg-white" aria-label="Topic">
                  <SelectValue placeholder="Select the topic" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectGroup>
                    {topics.map((keyword) => (
                      <SelectItem key={keyword} value={keyword}>
                        {keyword}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <Button
                onClick={askQuestion}
                disabled={!!current || isLoading || !topics.length}
                className="rounded-full shadow-md"
              >
                Generate
              </Button>
            </div>

            {audioURL && (
              <audio controls src={audioURL} aria-label="Your recording" className="mt-4 w-full">
                Your browser does not support the audio element.
              </audio>
            )}
          </div>
        </div>
      </div>
    </div>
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
