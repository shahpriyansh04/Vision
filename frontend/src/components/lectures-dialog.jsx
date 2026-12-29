import { Button } from "./ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";

// A navigation item that lists lectures kept in this browser
export default function LecturesDialog({ title, emptyText, lectures, onOpen, triggerClassName }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className={triggerClassName}>
          {title}
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>
          {lectures.length ? "Choose a lecture to open it." : emptyText}
        </DialogDescription>
        {lectures.map((lecture) => (
          <DialogClose key={lecture.videoId} asChild>
            <Button
              variant="outline"
              className="h-auto min-h-[42px] w-full min-w-0 justify-start py-2 text-left whitespace-normal break-words"
              onClick={() => onOpen(lecture.videoId)}
            >
              {lecture.title}
            </Button>
          </DialogClose>
        ))}
      </DialogContent>
    </Dialog>
  );
}
