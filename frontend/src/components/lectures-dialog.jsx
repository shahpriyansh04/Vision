import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";

// A navigation item that lists lectures kept in this browser
export default function LecturesDialog({ title, emptyText, lectures, onOpen }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" className="text-sm">
          {title}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>
          {lectures.length ? "Choose a lecture to open it." : emptyText}
        </DialogDescription>
        {lectures.map((lecture) => (
          <Button
            key={lecture.videoId}
            variant="outline"
            className="w-full justify-start truncate"
            onClick={() => onOpen(lecture.videoId)}
          >
            {lecture.title}
          </Button>
        ))}
      </DialogContent>
    </Dialog>
  );
}
