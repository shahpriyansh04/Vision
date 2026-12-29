"use client";
import { useRef } from "react";
import {
  Award, BookOpen, Bookmark, Compass, Download, Link as LinkIcon, List, Maximize2, MessageSquare,
  PanelLeftClose, PanelRightClose, Send, Share, Upload, X,
} from "lucide-react";
import { useStudySession } from "@/hooks/use-study-session";
import { SAMPLE_TITLE, formatTime } from "@/lib/lecture";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Toaster } from "@/components/ui/toaster";
import AppHeader from "./app-header";
import QuizModal from "./quiz-modal";
import DemoBadge from "./demo-badge";
import Markdown from "./markdown";
import { SearchPage } from "./search-page";
import { SourceButton, TranscriptRow } from "./study/transcript-rows";
import VideoPlayer from "./study/video-player";

const LAYOUTS = [
  { mode: "balanced", label: "Balanced layout", Icon: Maximize2, columns: "lg:grid-cols-[minmax(0,1.23fr)_minmax(0,1fr)]" },
  { mode: "video", label: "Large video", Icon: PanelLeftClose, columns: "lg:grid-cols-[minmax(0,3fr)_minmax(320px,1fr)]" },
  { mode: "content", label: "Large notes", Icon: PanelRightClose, columns: "lg:grid-cols-[minmax(320px,1fr)_minmax(0,3fr)]" },
];

const TABS = [
  { value: "transcript", label: "Transcript", Icon: BookOpen },
  { value: "qa", label: "Q&A", Icon: MessageSquare },
  { value: "topics", label: "Find Topics", Icon: List },
  { value: "discover", label: "Discover", Icon: Compass },
];

const SECTION_TITLE = "text-[15px] font-semibold";

function PanelHeading({ children, action }) {
  return (
    <div className="flex min-h-[54px] flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-foreground py-2.5">
      <h2 className="flex flex-wrap items-center gap-2.5 font-semibold">{children}</h2>
      {action}
    </div>
  );
}

// Holds the shape of the tabs while a lecture loads
function PanelSkeleton() {
  return (
    <div role="status" className="pt-3">
      <span className="sr-only">Loading the lecture</span>
      <div className="mb-4 flex gap-8 border-b border-input pb-4">
        {TABS.map(({ value }) => (
          <span key={value} className="h-4 w-20 bg-muted" />
        ))}
      </div>
      <div className="animate-pulse">
        {[82, 64, 90, 58, 76, 86].map((width) => (
          <div key={width} className="grid grid-cols-[66px_1fr] gap-3 border-b py-4">
            <span className="h-4 w-11 bg-muted" />
            <span className="h-4 bg-muted" style={{ width: `${width}%` }} />
          </div>
        ))}
      </div>
    </div>
  );
}

// Shown until a lecture is loaded
const PLACEHOLDER_NOTES = `# Introduction to Machine Learning

## Basic Concepts

Machine learning is a subset of artificial intelligence that focuses on developing systems that learn from data. 
Unlike traditional programming, where explicit instructions are provided, machine learning algorithms build models based on sample data to make predictions or decisions.

### Key Components:

1. **Data Collection**: Gathering relevant information
2. **Feature Extraction**: Identifying important attributes
3. **Model Training**: Teaching the algorithm patterns
4. **Evaluation**: Testing the model's performance
5. **Deployment**: Implementing the model in real-world scenarios

## Types of Machine Learning

- **Supervised Learning**: Training with labeled data
- **Unsupervised Learning**: Finding patterns in unlabeled data
- **Reinforcement Learning**: Learning through trial and error
`;

const formatTimerTime = (totalSeconds) =>
  [totalSeconds / 3600, (totalSeconds % 3600) / 60, totalSeconds % 60]
    .map((part) => Math.floor(part).toString().padStart(2, "0"))
    .join(":");

export default function PlaybackApp() {
  const {
    user, handleLogout, darkMode, setDarkMode, activeTab, setActiveTab, layoutMode, setLayoutMode,
    searchText, searchTranscript, visibleTranscript, transcript, spokenAt,
    lecture, keywords, isSample, loading, loadError,
    youtubeUrl, setYoutubeUrl, submitYoutubeUrl, openSample, showUrlInput, setShowUrlInput,
    videoSrc, youtubeVideoId, videoRef, youtubeHostRef, canvasRef, fileInputRef, videoEvents,
    handleFileChange, isDragging, handleDragOver, handleDragLeave, handleDrop,
    isPlaying, togglePlay, volume, handleVolumeChange, isMuted, toggleMute, currentTime, duration, handleSeek,
    playbackRate, setPlaybackSpeed, isMiniplayer, toggleMiniplayer, handleFullscreen, jumpToTimestamp,
    screenshots, capturing, moment, setMoment, takeScreenshot,
    chatMessages, messageInput, setMessageInput, isLoading, sendMessage,
    library, openLecture, saveToLibrary, notAvailable, shareLecture, openViva, downloadPdf,
    notes, newNote, setNewNote, addNote, deleteNote,
    timerActive, timerSeconds, toggleTimer, resetTimer, analytics,
  } = useStudySession();

  const panelRef = useRef(null);
  // On a phone the tabs are far below the menu that switches them
  const showPanel = () => {
    if (panelRef.current?.getBoundingClientRect().top > window.innerHeight * 0.6) {
      panelRef.current.scrollIntoView();
    }
  };

  // The caption being spoken now
  const currentStart = transcript.findLast((piece) => currentTime >= piece.start)?.start;
  const player = {
    videoSrc, youtubeVideoId, videoRef, youtubeHostRef, videoEvents, transcript,
    isPlaying, togglePlay, volume, handleVolumeChange, isMuted, toggleMute, currentTime, duration, handleSeek,
    playbackRate, setPlaybackSpeed, isMiniplayer, toggleMiniplayer, takeScreenshot, capturing, handleFullscreen,
  };


  return (
    <div className={cn("min-h-screen bg-background text-foreground", darkMode && "dark")}>
      <AppHeader
        user={user}
        onAccount={handleLogout}
        darkMode={darkMode}
        onDarkModeChange={setDarkMode}
        searchText={searchText}
        onSearch={searchTranscript}
        library={library}
        onOpenLecture={openLecture}
        onDiscover={() => setActiveTab("discover")}
        onShowPanel={showPanel}
        onNotAvailable={notAvailable}
      />

      <main className="mx-auto max-w-[1680px] px-4 pt-6 pb-16 sm:px-6 sm:pb-28 xl:px-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 lg:flex-nowrap lg:items-center">
          <div className="min-w-0">
            {lecture?.title ? (
              <h1
                className="line-clamp-2 font-display text-[26px] leading-tight font-normal tracking-[-0.012em] text-balance break-words xl:text-[28px]"
                title={lecture.title}
              >
                {lecture.title}
              </h1>
            ) : (
              <h1 className="sr-only">Study a lecture</h1>
            )}
            {isSample && <p className="mt-0.5 text-sm text-muted-foreground">Built-in sample lecture</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:ml-auto lg:max-w-[560px] lg:shrink-0 lg:justify-end xl:max-w-none">
            {/* Below 1024 pixels everything is in one column, so there is no layout to choose */}
            <div className="mr-3 hidden items-center gap-0.5 lg:flex">
              <span className="mr-1.5 text-sm text-muted-foreground">Layout:</span>
              {LAYOUTS.map(({ mode, label, Icon }) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setLayoutMode(mode)}
                  aria-label={label}
                  aria-pressed={layoutMode === mode}
                  title={label}
                  className={cn(
                    "grid size-8 place-items-center border border-transparent text-muted-foreground transition-colors hover:text-foreground",
                    layoutMode === mode && "border-foreground text-foreground"
                  )}
                >
                  <Icon className="size-4" />
                </button>
              ))}
            </div>
            {!showUrlInput && (
              <Button variant="outline" onClick={() => setShowUrlInput(true)}>
                <LinkIcon />
                Load another
              </Button>
            )}
            <Button variant="outline" onClick={saveToLibrary}>
              <Bookmark />
              Save
            </Button>
            <Button variant="outline" onClick={shareLecture}>
              <Share />
              Share
            </Button>
            <QuizModal keywords={keywords} />
            <Button variant="outline" className="border-primary" onClick={openViva}>
              <Award />
              Viva
            </Button>
          </div>
        </div>

        {/* YouTube URL Input */}
        {showUrlInput && (
          <section className="mb-8 border-y border-foreground py-6">
            <h2 className="mb-4 font-display text-2xl leading-tight">Enter YouTube Video URL</h2>
            <form onSubmit={submitYoutubeUrl} className="flex flex-wrap gap-2">
              <Input
                type="text"
                placeholder="https://www.youtube.com/watch?v=..."
                aria-label="YouTube video URL"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                className="min-w-[240px] flex-1"
              />
              <Button type="submit" disabled={loading}>
                Load Video
              </Button>
              <Button type="button" variant="outline" disabled={loading} onClick={openSample}>
                Open sample lecture
              </Button>
            </form>
            <p className="mt-3 max-w-[75ch] text-sm text-muted-foreground">
              Enter a valid YouTube URL to load the video and access timestamp
              features. No link at hand? Open the built-in sample lecture:{" "}
              {SAMPLE_TITLE}
            </p>
            {loadError && (
              <p role="alert" className="mt-2 text-sm font-medium text-destructive">
                {loadError}
              </p>
            )}
          </section>
        )}

        <div
          className={cn(
            "grid grid-cols-1 items-start gap-x-8 gap-y-10 xl:gap-x-14",
            LAYOUTS.find(({ mode }) => mode === layoutMode)?.columns
          )}
        >
          {/* Left Section - Video Player */}
          <div className="@container min-w-0">
            {!videoSrc && !youtubeVideoId ? (
              <div
                className={cn(
                  "flex aspect-video min-h-64 w-full flex-col items-center justify-center border border-dashed border-ring px-4 text-center transition-colors",
                  isDragging && "border-solid border-primary bg-accent"
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <Upload className="mb-4 size-8" strokeWidth={1.4} aria-hidden="true" />
                <p className="font-display text-xl">Drag and drop your video here</p>
                <p className="my-3 text-sm text-muted-foreground">or</p>
                <Button onClick={() => fileInputRef.current?.click()}>Browse Files</Button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="video/*"
                  className="hidden"
                />
              </div>
            ) : (
              <VideoPlayer {...player} />
            )}

            {/* Hidden canvas for screenshots */}
            <canvas ref={canvasRef} className="hidden"></canvas>

            {/* Screenshots Gallery */}
            {screenshots.length > 0 && (
              <section className="border-b border-input py-5">
                <h3 className={SECTION_TITLE}>Video Screenshots</h3>
                <ul className="mt-3 grid grid-cols-2 gap-4 @xl:grid-cols-3">
                  {screenshots.map((screenshot, index) => (
                    <li key={index}>
                      <img
                        src={screenshot.dataUrl}
                        alt={`Screenshot at ${formatTime(screenshot.time)}`}
                        className="aspect-video w-full object-cover"
                      />
                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-2">
                        <span className="font-display text-lg text-muted-foreground">
                          {formatTime(screenshot.time)}
                        </span>
                        <button
                          type="button"
                          className="py-1 text-sm font-medium underline decoration-input underline-offset-4 hover:decoration-foreground"
                          onClick={() => setMoment({ time: screenshot.time, screenshot })}
                        >
                          View Details
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Selected Timestamp Explanation */}
            {moment && (
              <section className="border-b border-input py-5">
                <div className="flex items-start justify-between gap-4">
                  <h3 className={cn(SECTION_TITLE, "flex flex-wrap items-center gap-2.5")}>
                    Timestamp Analysis: {formatTime(moment.time)}
                    {moment.screenshot?.demo && <DemoBadge />}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setMoment(null)}
                    aria-label="Close"
                    className="-mt-1.5 -mr-2 grid size-8 shrink-0 place-items-center text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                </div>
                <div className="mt-2 max-w-[70ch] leading-relaxed">
                  {!moment.screenshot && (
                    <>
                      <p className="break-words">{spokenAt(moment.time)}</p>
                      <Button size="sm" variant="outline" className="mt-3" onClick={takeScreenshot} disabled={capturing}>
                        Explain what is on screen
                      </Button>
                    </>
                  )}
                  {moment.screenshot?.description && <Markdown>{moment.screenshot.description}</Markdown>}
                  {moment.screenshot?.error && (
                    <p role="alert" className="text-destructive">
                      The frame was captured, but it could not be explained.{" "}
                      {moment.screenshot.error}
                    </p>
                  )}
                </div>
              </section>
            )}

            <div className="mt-6 grid gap-8 @lg:grid-cols-[208px_minmax(0,1fr)] @lg:gap-0">
              {/* Study Timer */}
              <section className="flex flex-col gap-5">
                <h3 className={SECTION_TITLE}>Study Timer</h3>
                <div className="font-display text-[42px] leading-none font-light">
                  {formatTimerTime(timerSeconds)}
                </div>
                <div className="flex gap-2 @lg:mt-auto">
                  <Button variant="outline" size="sm" onClick={toggleTimer}>
                    {timerActive ? "Pause" : "Start"}
                  </Button>
                  <Button variant="outline" size="sm" onClick={resetTimer}>
                    Reset
                  </Button>
                </div>
              </section>

              {/* Quick Notes */}
              <section className="flex min-w-0 flex-col border-input max-@lg:border-t max-@lg:pt-6 @lg:border-l @lg:pl-8">
                <h3 className={SECTION_TITLE}>Quick Notes</h3>
                <ul className="mt-3 mb-5">
                  {notes.map((note, index) => (
                    <li key={index} className="flex items-start justify-between gap-3 border-b text-[14.5px]">
                      <span className="min-w-0 py-2 break-words">{note}</span>
                      <button
                        type="button"
                        className="-mr-2 grid size-9 shrink-0 place-items-center text-muted-foreground transition-colors hover:text-foreground"
                        onClick={() => deleteNote(index)}
                        aria-label="Delete note"
                      >
                        <X className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex gap-2">
                  <Input
                    placeholder="Add a note..."
                    aria-label="Add a note"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        addNote();
                      }
                    }}
                    className="h-[34px]"
                  />
                  <Button variant="outline" size="sm" onClick={addNote}>
                    Add
                  </Button>
                </div>
              </section>
            </div>
          </div>

          {/* Right Section - Tabs */}
          <div ref={panelRef} className="@container min-w-0 scroll-mt-20">
            {loading ? (
              <PanelSkeleton />
            ) : (
              <>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="flex justify-between border-b border-input @md:justify-start @md:gap-6 @lg:gap-7">
                    {TABS.map(({ value, label, Icon }) => (
                      <TabsTrigger
                        key={value}
                        value={value}
                        className="relative inline-flex h-12 items-center gap-2 text-[13.5px] font-medium whitespace-nowrap text-muted-foreground transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 hover:text-foreground data-[state=active]:font-semibold data-[state=active]:text-foreground data-[state=active]:after:bg-foreground @sm:text-[14.5px]"
                      >
                        <Icon className="hidden size-4 @lg:block" aria-hidden="true" />
                        {label}
                      </TabsTrigger>
                    ))}
                  </TabsList>

                  <div className="h-[520px]">
                    <TabsContent value="transcript" className="flex h-full flex-col data-[state=inactive]:hidden">
                      <PanelHeading
                        action={
                          <Button variant="outline" size="sm" onClick={downloadPdf}>
                            <Download />
                            Download PDF
                          </Button>
                        }
                      >
                        Lecture Transcript
                        {lecture?.demo && <DemoBadge>Demo notes</DemoBadge>}
                      </PanelHeading>
                      <ScrollArea className="min-h-0 flex-1 border-b border-input">
                        <div className="max-w-[68ch] py-5 pr-5 text-[15.5px] leading-[1.65] break-words">
                          {videoSrc && !lecture ? (
                            <p className="text-muted-foreground">
                              Uploaded videos have no captions, so notes, Q&A,
                              quiz and viva are not available for them. The
                              player, screenshots and quick notes still work.
                            </p>
                          ) : (
                            <Markdown>{lecture?.notes || PLACEHOLDER_NOTES}</Markdown>
                          )}
                        </div>
                      </ScrollArea>
                    </TabsContent>

                    <TabsContent value="qa" className="flex h-full flex-col data-[state=inactive]:hidden">
                      <PanelHeading>Ask Questions About the Lecture</PanelHeading>

                      {/* Messages Area */}
                      <ScrollArea className="min-h-0 flex-1">
                        <div className="pr-3">
                          {chatMessages.map((msg, index) =>
                            msg.sender === "user" ? (
                              <p
                                key={index}
                                className="max-w-[60ch] pt-5 font-display text-xl leading-snug break-words"
                              >
                                {msg.message}
                              </p>
                            ) : (
                              <div
                                key={index}
                                className={cn(
                                  "max-w-[68ch] border-b pt-2 pb-5 text-[15px] leading-relaxed break-words",
                                  msg.failed && "text-destructive"
                                )}
                                role={msg.failed ? "alert" : undefined}
                              >
                                {msg.failed ? msg.message : <Markdown>{msg.message}</Markdown>}
                                {!msg.failed && (
                                  <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1">
                                    {msg.sources?.map((source) => (
                                      <SourceButton
                                        key={source.start}
                                        start={source.start}
                                        current={currentTime >= source.start && currentTime < source.end}
                                        onOpen={() => jumpToTimestamp(source.start)}
                                      />
                                    ))}
                                    {msg.demo && <DemoBadge />}
                                  </div>
                                )}
                              </div>
                            )
                          )}

                          {/* AI is Thinking Indicator */}
                          {isLoading && (
                            <p role="status" className="animate-pulse py-3 text-[15px] text-muted-foreground">
                              AI is thinking...
                            </p>
                          )}
                        </div>
                      </ScrollArea>

                      {/* Input Box */}
                      <div className="flex gap-2 border-y border-input py-4">
                        <Input
                          placeholder="Ask a question about the lecture..."
                          aria-label="Ask a question about the lecture"
                          value={messageInput}
                          onChange={(e) => setMessageInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              sendMessage();
                            }
                          }}
                        />
                        <Button onClick={sendMessage} aria-label="Send question" disabled={isLoading}>
                          <Send />
                        </Button>
                      </div>
                    </TabsContent>

                    <TabsContent value="topics" className="flex h-full flex-col data-[state=inactive]:hidden">
                      <PanelHeading>Key Topics & Timestamps</PanelHeading>

                      {/* Topics List */}
                      <ScrollArea className="min-h-0 flex-1 border-b border-input">
                        {visibleTranscript.length === 0 && (
                          <p className="py-5 text-muted-foreground">
                            {transcript.length
                              ? `Nothing in the transcript matches "${searchText}".`
                              : "Load a lecture to see its transcript here."}
                          </p>
                        )}
                        <ol>
                          {visibleTranscript.map((topic, index) => (
                            <TranscriptRow
                              key={index}
                              piece={topic}
                              current={topic.start === currentStart}
                              onOpen={() => jumpToTimestamp(topic.start)}
                            />
                          ))}
                        </ol>
                      </ScrollArea>
                    </TabsContent>

                    <TabsContent value="discover" className="flex h-full flex-col data-[state=inactive]:hidden">
                      <PanelHeading>Discover based on the lecture</PanelHeading>
                      <ScrollArea className="min-h-0 flex-1 border-b border-input">
                        <div className="py-5 pr-4">
                          <SearchPage query={keywords.join(",")} />
                        </div>
                      </ScrollArea>
                    </TabsContent>
                  </div>
                </Tabs>

                <div className="mt-5 grid gap-x-7 gap-y-4 @sm:grid-cols-2">
                  <section>
                    <h3 className={SECTION_TITLE}>Deep Learning Fundamentals</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Neural networks, backpropagation, and more
                    </p>
                  </section>
                  <section>
                    <h3 className={SECTION_TITLE}>Natural Language Processing</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Text analysis, sentiment, and transformers
                    </p>
                  </section>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Learning Analytics Section */}
        <section className="mt-14 border-t border-foreground pt-4">
          <h2 className="font-display text-[26px] leading-tight">Learning Analytics</h2>
          <dl className="mt-3 grid sm:grid-cols-3">
            {[
              ["Average Completion Rate", `${analytics.completionRate}%`],
              ["Hours Watched This Month", analytics.hoursThisMonth],
              ["Courses In Progress", analytics.coursesInProgress],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex items-baseline justify-between gap-4 border-input py-3 max-sm:border-b sm:block sm:border-l sm:px-8 sm:first:border-l-0 sm:first:pl-0"
              >
                <dt className="text-[15px] text-muted-foreground">{label}</dt>
                <dd className="font-display text-[28px] leading-tight sm:mt-1">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      {/* Fixed Quiz Button. On phones it would cover the page, and the same button is at the top. */}
      <div className="fixed right-6 bottom-5 z-20 max-sm:hidden xl:right-10">
        <QuizModal keywords={keywords} className="shadow-[0_3px_8px_rgb(46_25_48/0.18)]" />
      </div>
      <Toaster />
    </div>
  );
}
