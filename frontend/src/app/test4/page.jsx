"use client"
import React, { useState } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { ML_URL } from '@/lib/api';
import { keyHeaders } from '@/lib/keys';

export default function App() {
  const [file, setFile] = useState(null);
  const [transcript, setTranscript] = useState(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const handleUpload = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append('video', file);

    try {
      setError('');
      setProgress(0);
      
      const response = await axios.post(`${ML_URL}/transcribe`, formData, {
        headers: keyHeaders('ml'),
        onUploadProgress: (progressEvent) => {
          const percent = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setProgress(percent);
        }
      });

      setTranscript(response.data.segments);
    } catch (err) {
      setError(err.response?.data?.error || 'Transcription failed');
    }
  };

  return (
    <main className="mx-auto max-w-[860px] px-5 pt-12 pb-20 sm:px-10">
      <h1 className="font-display text-[40px] leading-tight tracking-[-0.015em] text-balance">Fast Video Transcriber</h1>

      <div className="mt-6 border-y border-foreground py-6">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            aria-label="Video file"
            accept="video/mp4,video/webm,video/quicktime"
            onChange={(e) => setFile(e.target.files[0])}
            className="h-11 min-w-0 flex-1 basis-64 truncate border border-input text-[15px] text-muted-foreground transition-colors file:mr-4 file:h-full file:cursor-pointer file:border-0 file:border-r file:border-input file:bg-accent file:px-4 file:font-medium file:text-foreground hover:border-ring"
          />
          <Button onClick={handleUpload} disabled={!file} className="h-11 max-sm:w-full">
            Transcribe Video
          </Button>
        </div>

        {progress > 0 && (
          <div className="mt-5 flex items-center gap-4">
            <div
              role="progressbar"
              aria-label="Upload"
              aria-valuenow={progress}
              className="relative h-[3px] flex-1 before:absolute before:inset-x-0 before:top-px before:h-px before:bg-input"
            >
              <div className="absolute h-[3px] bg-primary transition-[width]" style={{ width: `${progress}%` }} />
            </div>
            <span className="font-display text-lg">{progress}%</span>
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 font-medium text-destructive">
          {error}
        </p>
      )}

      {transcript && (
        <section className="mt-10">
          <h2 className="border-b border-foreground pb-3 font-display text-[26px] leading-tight">Transcript</h2>
          <ol>
            {transcript.map((segment, index) => (
              <li
                key={index}
                className="grid gap-x-6 border-b py-3 leading-normal sm:grid-cols-[180px_minmax(0,1fr)]"
              >
                <span className="font-display text-[17px] text-muted-foreground">
                  [{formatTime(segment.start)} - {formatTime(segment.end)}]
                </span>
                <span className="min-w-0 break-words">{segment.text}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </main>
  );
}

function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  return [hours, mins, secs]
    .map(v => v.toString().padStart(2, '0'))
    .join(':');
}
