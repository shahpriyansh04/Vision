import {
  Camera, Loader2, Maximize, Maximize2, Minimize2, Pause, Play, Volume2, VolumeX,
} from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { formatTime } from "@/lib/lecture";
import { cn } from "@/lib/utils";

const MAX_TICKS = 16;

function IconButton({ label, className, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "grid size-9 shrink-0 place-items-center transition-colors hover:bg-accent disabled:opacity-50 [&_svg]:size-[19px]",
        className
      )}
      {...props}
    />
  );
}

// The video with its controls. The ticks on the timeline are real transcript timestamps, thinned out.
export default function VideoPlayer({
  videoSrc, youtubeVideoId, videoRef, youtubeHostRef, videoEvents, transcript,
  isPlaying, togglePlay, volume, handleVolumeChange, isMuted, toggleMute, currentTime, duration, handleSeek,
  playbackRate, setPlaybackSpeed, isMiniplayer, toggleMiniplayer, takeScreenshot, capturing, handleFullscreen,
}) {
  const step = Math.ceil(transcript.length / MAX_TICKS);
  const ticks = duration ? transcript.filter((piece, i) => i % step === 0 && piece.start < duration) : [];

  return (
    <div
      className={cn(
        "@container",
        isMiniplayer &&
          "fixed right-4 bottom-5 sm:bottom-20 z-30 w-96 max-w-[calc(100vw-2rem)] border border-input bg-background shadow-[0_10px_30px_rgb(27_21_29/0.2)] sm:right-6 xl:right-10"
      )}
    >
      {youtubeVideoId ? (
        <div ref={youtubeHostRef} className="relative aspect-video bg-slide" />
      ) : (
        <div className="relative aspect-video bg-slide">
          <video ref={videoRef} src={videoSrc} className="h-full w-full" playsInline {...videoEvents} />
        </div>
      )}

      <div className={cn("border-b border-input pt-2.5", isMiniplayer && "border-0 px-3")}>
        <Slider
          value={[currentTime]}
          min={0}
          max={duration || 100}
          step={0.1}
          onValueChange={handleSeek}
          thumbLabel="Seek"
          thumbText={`${formatTime(currentTime)} of ${formatTime(duration)}`}
        >
          {ticks.map((piece) => (
            <i
              key={piece.start}
              aria-hidden="true"
              className="absolute -top-[3px] h-[9px] w-px bg-muted-foreground"
              style={{ left: `${(piece.start / duration) * 100}%` }}
            />
          ))}
        </Slider>

        <div className="flex flex-wrap items-center justify-between gap-x-3 py-1">
          <div className="flex items-center gap-1">
            <IconButton label={isPlaying ? "Pause" : "Play"} onClick={togglePlay} className="-ml-2">
              {isPlaying ? <Pause /> : <Play />}
            </IconButton>
            <IconButton label={isMuted ? "Unmute" : "Mute"} onClick={toggleMute}>
              {isMuted ? <VolumeX /> : <Volume2 />}
            </IconButton>
            <Slider
              value={[volume]}
              min={0}
              max={1}
              step={0.01}
              onValueChange={handleVolumeChange}
              thumbLabel="Volume"
              className="mr-2 w-16 [&_[role=slider]]:size-[9px] [&_[role=slider]]:shadow-none"
            />
            <span className="text-[13.5px] whitespace-nowrap">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center gap-1 @max-[430px]:-ml-2 @max-[430px]:w-full @max-[430px]:justify-between">
            {!isMiniplayer && (
              <div className="mr-1 flex">
                {[0.5, 1, 1.5, 2].map((speed) => (
                  <button
                    key={speed}
                    type="button"
                    aria-pressed={playbackRate === speed}
                    onClick={() => setPlaybackSpeed(speed)}
                    className={cn(
                      "h-9 px-2 text-[13px] text-muted-foreground underline-offset-[5px] hover:text-foreground",
                      playbackRate === speed && "font-semibold text-foreground underline"
                    )}
                  >
                    {speed}x
                  </button>
                ))}
              </div>
            )}
            <div className="flex items-center gap-1">
              <IconButton label={isMiniplayer ? "Leave miniplayer" : "Miniplayer"} onClick={toggleMiniplayer}>
                {isMiniplayer ? <Maximize2 /> : <Minimize2 />}
              </IconButton>
              <IconButton label="Explain this moment" onClick={takeScreenshot} disabled={capturing}>
                {capturing ? <Loader2 className="animate-spin" /> : <Camera />}
              </IconButton>
              <IconButton label="Fullscreen" onClick={handleFullscreen} className="-mr-2">
                <Maximize />
              </IconButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
