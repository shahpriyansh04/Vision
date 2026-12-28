"use client";

// A practice viva: ask a question, take a spoken or typed answer, return feedback.
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ml } from "@/lib/api";
import { lectureContext, loadLecture } from "@/lib/lecture";

const speak = (text) => {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
};

export function useViva() {
  const topicsFromUrl = useSearchParams().get("keywords");
  const [lecture, setLecture] = useState(null);
  const [topic, setTopic] = useState("");
  const [messages, setMessages] = useState([]);
  // The open question with its model answer, until it has been answered
  const [current, setCurrent] = useState(null);
  const [answer, setAnswer] = useState("");
  const [interim, setInterim] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [canRecord, setCanRecord] = useState(true);
  const [audioURL, setAudioURL] = useState(null);
  const recorderRef = useRef(null);
  const recognitionRef = useRef(null);
  // This session's questions and answers. The server keeps none, so students never share a history.
  const historyRef = useRef([]);

  const topics = (topicsFromUrl ? topicsFromUrl.split(",") : lecture?.keywords || [])
    .map((keyword) => keyword.trim())
    .filter(Boolean);

  useEffect(() => {
    setLecture(loadLecture());

    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      setCanRecord(false);
      return;
    }
    const recognition = new Recognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let partial = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) setAnswer((previous) => `${previous} ${text}`.trim());
        else partial += text;
      }
      setInterim(partial);
    };
    recognition.onerror = (event) => {
      const reasons = {
        "not-allowed": "The microphone is blocked. Allow it in the browser, or type your answer.",
        "no-speech": "Nothing was heard. Try again, or type your answer.",
        network: "Speech recognition is not reachable. Type your answer instead.",
      };
      setError(reasons[event.error] || "Speech recognition stopped. You can type your answer instead.");
    };
    recognition.onend = () => {
      setInterim("");
      setIsRecording(false);
      if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    };
    recognitionRef.current = recognition;

    return () => {
      recognition.abort();
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Records the answer so the student can play it back. The recording never leaves the browser.
  const startRecorder = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const chunks = [];
    const recorder = new MediaRecorder(stream);
    recorder.ondataavailable = (event) => event.data.size > 0 && chunks.push(event.data);
    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      if (chunks.length) setAudioURL(URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType })));
    };
    recorder.start();
    recorderRef.current = recorder;
  };

  const toggleRecording = async () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      return;
    }
    setError("");
    window.speechSynthesis?.cancel();
    try {
      await startRecorder();
      recognitionRef.current?.start();
      setIsRecording(true);
    } catch {
      setError("Could not start the microphone. You can type your answer instead.");
    }
  };

  const run = async (task) => {
    setError("");
    setIsLoading(true);
    try {
      await task();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const askQuestion = () => {
    if (!topic) {
      setError("Please select a topic");
      return;
    }
    return run(async () => {
      const data = await ml("/viva", { topics: topic, history: historyRef.current, ...lectureContext(lecture) });
      historyRef.current.push(data.question, data.answer);
      setCurrent({ question: data.question, answer: data.answer });
      setMessages((previous) => [...previous, { text: data.question, demo: data.demo }]);
      speak(data.question);
    });
  };

  const sendAnswer = () => {
    const userAnswer = `${answer} ${interim}`.trim();
    if (!current || !userAnswer) return;
    recognitionRef.current?.stop();
    return run(async () => {
      const data = await ml("/viva/feedback", { ...current, user_answer: userAnswer, history: historyRef.current });
      setMessages((previous) => [
        ...previous,
        { text: userAnswer, isUser: true },
        { text: data.feedback, demo: data.demo },
      ]);
      setAnswer("");
      setAudioURL(null);
      setCurrent(null);
      speak(data.feedback);
    });
  };

  return {
    audioURL, topics, topic, setTopic, messages, current, isLoading, error, canRecord, isRecording, toggleRecording,
    // Words still being recognised are shown after the answer. Without them nothing may be added, or typing breaks.
    answer: interim ? `${answer} ${interim}`.trimStart() : answer, setAnswer, askQuestion, sendAnswer,
  };
}
