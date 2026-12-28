import React, { useState } from "react";
import { Button } from "./ui/button";
import { ListChecks } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger } from "./ui/select";
import Link from "next/link";

export default function QuizModal({ keywords, className }) {
  const [open, setOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className={className}>
          <ListChecks className="h-4 w-4" />
          Take Quiz
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Select a Topic</DialogTitle>
        <DialogDescription>
          {keywords?.length
            ? "Choose a topic for your quiz from the dropdown below."
            : "Load a lecture first. Its key concepts become the quiz topics."}
        </DialogDescription>
        <Select
          disabled={!keywords?.length}
          onValueChange={(value) => setSelectedTopic(value)}
        >
          <SelectTrigger className="mt-2 w-full">
            {selectedTopic ? selectedTopic : "Select a topic"}
          </SelectTrigger>
          <SelectContent>
            {keywords?.map((topic) => (
              <SelectItem key={topic} value={topic}>
                {topic}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          asChild={!!selectedTopic}
          disabled={!selectedTopic}
          className="w-full"
        >
          {selectedTopic ? (
            <Link
              href={`/test/quiz/${encodeURIComponent(selectedTopic)}`}
              target="_blank"
              onClick={() => setOpen(false)}
            >
              Take Quiz
            </Link>
          ) : (
            "Take Quiz"
          )}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
