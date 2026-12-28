import React, { useState } from "react";
import { Button } from "./ui/button";
import { Award } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger } from "./ui/select";
import Link from "next/link";

export default function QuizModal({ keywords }) {
  const [open, setOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-purple-600 hover:bg-purple-700 gap-1">
          <Award className="h-4 w-4" />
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
          <SelectTrigger className="w-full mt-4">
            {selectedTopic ? selectedTopic : "Select a topic"}
          </SelectTrigger>
          <SelectContent className="bg-white">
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
          className="bg-[#8200DA] w-full hover:bg-[#8200DA] hover:opacity-80"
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
