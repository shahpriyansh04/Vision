"use client";
import NextLink from "next/link";
import { useStudySession } from "@/hooks/use-study-session";
import { SAMPLE_TITLE, formatTime } from "@/lib/lecture";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Upload,
  Download,
  Send,
  Clock,
  BookOpen,
  MessageSquare,
  List,
  ChevronRight,
  RotateCcw,
  ChevronDown,
  Menu,
  Bell,
  Settings,
  Search,
  Bookmark,
  Clock3,
  Award,
  PanelLeftClose,
  PanelRightClose,
  Maximize2,
  Minimize2,
  Camera,
  Link as LinkIcon,
  Info,
  Loader2,
} from "lucide-react";
import {
  BackgroundBeams,
  BackgroundGradient,
  SparklesCore,
  HoverBorderGradient,
} from "@/components/ui/acaternity";
import { Toaster } from "@/components/ui/toaster";
import QuizModal from "./quiz-modal";
import DemoBadge from "./demo-badge";
import LecturesDialog from "./lectures-dialog";
import Markdown from "./markdown";
import { SearchPage } from "./search-page";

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

  const getLayoutClasses = () => {
    switch (layoutMode) {
      case "video":
        return {
          videoSection: "lg:w-3/4 w-full",
          contentSection: "lg:w-1/4 w-full",
        };
      case "content":
        return {
          videoSection: "lg:w-1/4 w-full",
          contentSection: "lg:w-3/4 w-full",
        };
      default:
        return {
          videoSection: "lg:w-2/5 w-full",
          contentSection: "lg:w-3/5 w-full",
        };
    }
  };

  const layoutClasses = getLayoutClasses();

  return (
    <div className={`min-h-screen ${darkMode ? "dark" : ""}`}>
      <div className="relative">
        <BackgroundBeams className="absolute top-0 left-0 h-full w-full z-0" />

        {/* Navbar */}
        <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-md dark:bg-slate-900/80 dark:border-slate-700">
          <div className="container mx-auto flex h-16 items-center justify-between px-4">
            <div className="flex items-center gap-2">
              <Menu className="h-6 w-6 lg:hidden" />
              <div className="flex items-center gap-2">
                <Play className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-blue-500">
                  Vision
                </h1>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-6">
              <Button
                variant="ghost"
                className="text-sm"
                onClick={() => setActiveTab("discover")}
              >
                Discover
              </Button>
              <LecturesDialog
                title="Library"
                emptyText="Lectures you save appear here."
                lectures={library.saved}
                onOpen={openLecture}
              />
              <LecturesDialog
                title="My Courses"
                emptyText="Lectures you have opened appear here."
                lectures={library.opened}
                onOpen={openLecture}
              />
              <Button
                variant="ghost"
                className="text-sm"
                onClick={() => notAvailable("Community")}
              >
                Community
              </Button>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative hidden md:block">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search..."
                  aria-label="Search transcript"
                  value={searchText}
                  onChange={(e) => searchTranscript(e.target.value)}
                  className="w-[200px] pl-8 rounded-full bg-background"
                />
              </div>

              <Button
                variant="ghost"
                size="icon"
                className="relative"
                aria-label="Notifications"
                onClick={() => notAvailable("Notifications")}
              >
                <Bell className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-medium text-white">
                  3
                </span>
              </Button>

              <Button variant="ghost" size="icon" asChild>
                <NextLink href="/settings" aria-label="Settings">
                  <Settings className="h-5 w-5" />
                </NextLink>
              </Button>

              <div className="flex items-center gap-2">
                <Switch
                  id="dark-mode"
                  checked={darkMode}
                  onCheckedChange={setDarkMode}
                  className="data-[state=checked]:bg-purple-600"
                />
                <Label htmlFor="dark-mode" className="text-sm">
                  {darkMode ? "Dark" : "Light"}
                </Label>
              </div>

              <div className="flex items-center gap-2">
                <Avatar>
                  <AvatarFallback>{(user?.name || "Guest").slice(0, 1).toUpperCase()}</AvatarFallback>
                </Avatar>
                <button className="text-left" onClick={handleLogout}>
                  <div className="text-sm font-medium">
                    {user?.name || "Guest"}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {user ? "LogOut" : "Login"}
                  </div>
                </button>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-6 relative z-10">
          <div className="mb-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                {lecture?.title && (
                  <h2 className="text-lg font-semibold">{lecture.title}</h2>
                )}
                {isSample && (
                  <p className="text-sm text-muted-foreground">
                    Built-in sample lecture
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!showUrlInput && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1"
                    onClick={() => setShowUrlInput(true)}
                  >
                    <LinkIcon className="h-4 w-4" />
                    Load another
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1"
                  onClick={saveToLibrary}
                >
                  <Bookmark className="h-4 w-4" />
                  Save
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1"
                  onClick={shareLecture}
                >
                  <Share className="h-4 w-4" />
                  Share
                </Button>
                <QuizModal keywords={keywords} />

                <Button
                  className="bg-purple-600 hover:bg-purple-700 gap-1"
                  onClick={openViva}
                >
                  <Award className="h-4 w-4" />
                  Viva
                </Button>
              </div>
            </div>
          </div>

          {/* YouTube URL Input */}
          {showUrlInput && (
            <div className="mb-6 bg-white dark:bg-slate-900 rounded-xl shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <LinkIcon className="h-5 w-5 text-purple-600" />
                Enter YouTube Video URL
              </h2>
              <form onSubmit={submitYoutubeUrl} className="flex flex-wrap gap-2">
                <Input
                  type="text"
                  placeholder="https://www.youtube.com/watch?v=..."
                  aria-label="YouTube video URL"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  className="flex-1"
                />
                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  Load Video
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={loading}
                  onClick={openSample}
                >
                  Open sample lecture
                </Button>
              </form>
              <p className="text-sm text-muted-foreground mt-2">
                Enter a valid YouTube URL to load the video and access timestamp
                features. No link at hand? Open the built-in sample lecture:{" "}
                {SAMPLE_TITLE}
              </p>
              {loadError && (
                <p
                  role="alert"
                  className="text-sm text-red-600 dark:text-red-400 mt-2"
                >
                  {loadError}
                </p>
              )}
            </div>
          )}

          {/* Layout Controls */}
          <div className="mb-4 flex items-center justify-end gap-2">
            <span className="text-sm text-muted-foreground">Layout:</span>
            <Button
              variant={layoutMode === "balanced" ? "default" : "outline"}
              size="sm"
              onClick={() => setLayoutMode("balanced")}
              aria-label="Balanced layout"
              title="Balanced layout"
              className={
                layoutMode === "balanced"
                  ? "bg-purple-600 hover:bg-purple-700"
                  : ""
              }
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
            <Button
              variant={layoutMode === "video" ? "default" : "outline"}
              size="sm"
              onClick={() => setLayoutMode("video")}
              aria-label="Large video"
              title="Large video"
              className={
                layoutMode === "video"
                  ? "bg-purple-600 hover:bg-purple-700"
                  : ""
              }
            >
              <PanelLeftClose className="h-4 w-4" />
            </Button>
            <Button
              variant={layoutMode === "content" ? "default" : "outline"}
              size="sm"
              onClick={() => setLayoutMode("content")}
              aria-label="Large notes"
              title="Large notes"
              className={
                layoutMode === "content"
                  ? "bg-purple-600 hover:bg-purple-700"
                  : ""
              }
            >
              <PanelRightClose className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left Section - Video Player */}
            <div
              className={`${layoutClasses.videoSection} transition-all duration-300`}
            >
              <BackgroundGradient className="rounded-xl overflow-hidden">
                <div className="bg-white dark:bg-slate-900 rounded-xl shadow-md overflow-hidden">
                  {!videoSrc && !youtubeVideoId ? (
                    <div
                      className={`h-64 md:h-80 flex flex-col items-center justify-center border-2 border-dashed rounded-lg transition-colors ${
                        isDragging
                          ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
                          : "border-gray-300 dark:border-gray-700"
                      }`}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                    >
                      <div className="relative">
                        <SparklesCore
                          id="tsparticles"
                          background="transparent"
                          minSize={0.6}
                          maxSize={1.4}
                          particleDensity={100}
                          className="w-full h-full absolute"
                          particleColor="#8b5cf6"
                        />
                        <div className="relative z-10 flex flex-col items-center">
                          <Upload className="w-12 h-12 text-purple-500 mb-4" />
                          <p className="text-gray-700 dark:text-gray-300 mb-2 font-medium">
                            Drag and drop your video here
                          </p>
                          <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
                            or
                          </p>
                          <Button
                            onClick={() => fileInputRef.current?.click()}
                            className="bg-purple-600 hover:bg-purple-700"
                          >
                            Browse Files
                          </Button>
                          <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="video/*"
                            className="hidden"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`${
                        isMiniplayer
                          ? "fixed bottom-20 right-6 z-50 w-96 shadow-lg rounded-lg overflow-hidden"
                          : "relative"
                      }`}
                    >
                      {youtubeVideoId ? (
                        <div
                          ref={youtubeHostRef}
                          className="aspect-video bg-black relative"
                        />
                      ) : (
                        <div className="aspect-video bg-black relative">
                          <video
                            ref={videoRef}
                            src={videoSrc}
                            className="w-full h-full"
                            playsInline
                            {...videoEvents}
                          />
                        </div>
                      )}

                      {/* Video Controls */}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                        <div className="flex flex-col gap-2">
                          {/* Progress Bar */}
                          <Slider
                            value={[currentTime]}
                            min={0}
                            max={duration || 100}
                            step={0.1}
                            onValueChange={handleSeek}
                            className="w-full"
                          />

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={togglePlay}
                                aria-label={isPlaying ? "Pause" : "Play"}
                                title={isPlaying ? "Pause" : "Play"}
                                className="text-white hover:bg-white/20"
                              >
                                {isPlaying ? (
                                  <Pause className="h-5 w-5" />
                                ) : (
                                  <Play className="h-5 w-5" />
                                )}
                              </Button>

                              <div className="flex items-center gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={toggleMute}
                                aria-label={isMuted ? "Unmute" : "Mute"}
                                title={isMuted ? "Unmute" : "Mute"}
                                  className="text-white hover:bg-white/20"
                                >
                                  {isMuted ? (
                                    <VolumeX className="h-5 w-5" />
                                  ) : (
                                    <Volume2 className="h-5 w-5" />
                                  )}
                                </Button>
                                <Slider
                                  value={[volume]}
                                  min={0}
                                  max={1}
                                  step={0.01}
                                  onValueChange={handleVolumeChange}
                                  className="w-20"
                                />
                              </div>

                              <span className="text-white text-xs">
                                {formatTime(currentTime)} /{" "}
                                {formatTime(duration)}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              {!isMiniplayer && (
                                <div className="flex bg-black/30 rounded-md">
                                  {[0.5, 1, 1.5, 2].map((speed) => (
                                    <Button
                                      key={speed}
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => setPlaybackSpeed(speed)}
                                      className={`text-white text-xs px-2 h-7 hover:bg-white/20 ${
                                        playbackRate === speed
                                          ? "bg-white/20"
                                          : ""
                                      }`}
                                    >
                                      {speed}x
                                    </Button>
                                  ))}
                                </div>
                              )}

                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={toggleMiniplayer}
                                aria-label={isMiniplayer ? "Leave miniplayer" : "Miniplayer"}
                                title={isMiniplayer ? "Leave miniplayer" : "Miniplayer"}
                                className="text-white hover:bg-white/20"
                              >
                                {isMiniplayer ? (
                                  <Maximize2 className="h-5 w-5" />
                                ) : (
                                  <Minimize2 className="h-5 w-5" />
                                )}
                              </Button>

                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={takeScreenshot}
                                disabled={capturing}
                                aria-label="Explain this moment"
                                title="Explain this moment"
                                className="text-white hover:bg-white/20"
                              >
                                {capturing ? (
                                  <Loader2 className="h-5 w-5 animate-spin" />
                                ) : (
                                  <Camera className="h-5 w-5" />
                                )}
                              </Button>

                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={handleFullscreen}
                                aria-label="Fullscreen"
                                title="Fullscreen"
                                className="text-white hover:bg-white/20"
                              >
                                <Maximize className="h-5 w-5" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </BackgroundGradient>

              {/* Hidden canvas for screenshots */}
              <canvas ref={canvasRef} className="hidden"></canvas>

              {/* Screenshots Gallery */}
              {screenshots.length > 0 && (
                <div className="mt-6 bg-white dark:bg-slate-900 rounded-xl shadow-md p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-medium flex items-center gap-2">
                      <Camera className="h-4 w-4 text-purple-500" />
                      Video Screenshots
                    </h3>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {screenshots.map((screenshot, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={screenshot.dataUrl}
                          alt={`Screenshot at ${formatTime(screenshot.time)}`}
                          className="w-full h-auto rounded-md object-cover aspect-video"
                        />
                        <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-xs p-1 text-center">
                          {formatTime(screenshot.time)}
                        </div>
                        <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center justify-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-white"
                            onClick={() =>
                              setMoment({ time: screenshot.time, screenshot })
                            }
                          >
                            <Info className="h-4 w-4 mr-1" />
                            View Details
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Selected Timestamp Explanation */}
              {moment && (
                <div>
                  <div className="mt-6 bg-white dark:bg-slate-900 rounded-xl shadow-md p-4">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-medium flex items-center gap-2">
                        <Info className="h-4 w-4 text-blue-500" />
                        Timestamp Analysis: {formatTime(moment.time)}
                        {moment.screenshot?.demo && <DemoBadge />}
                      </h3>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setMoment(null)}
                        aria-label="Close"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      {!moment.screenshot && (
                        <>
                          <p>{spokenAt(moment.time)}</p>
                          <Button
                            size="sm"
                            className="mt-3 bg-purple-600 hover:bg-purple-700"
                            onClick={takeScreenshot}
                            disabled={capturing}
                          >
                            Explain what is on screen
                          </Button>
                        </>
                      )}
                      {moment.screenshot?.description && (
                        <Markdown>{moment.screenshot.description}</Markdown>
                      )}
                      {moment.screenshot?.error && (
                        <p
                          role="alert"
                          className="text-red-600 dark:text-red-400"
                        >
                          The frame was captured, but it could not be explained.{" "}
                          {moment.screenshot.error}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Study Timer */}
              <div className="mt-6 bg-white dark:bg-slate-900 rounded-xl shadow-md p-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-medium flex items-center gap-2">
                    <Clock3 className="h-4 w-4 text-purple-500" />
                    Study Timer
                  </h3>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={toggleTimer}
                      className={
                        timerActive
                          ? "bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400"
                          : ""
                      }
                    >
                      {timerActive ? "Pause" : "Start"}
                    </Button>
                    <Button variant="outline" size="sm" onClick={resetTimer}>
                      Reset
                    </Button>
                  </div>
                </div>
                <div className="text-3xl font-mono text-center py-2 font-bold text-purple-600 dark:text-purple-400">
                  {formatTimerTime(timerSeconds)}
                </div>
              </div>

              {/* Sticky Notes */}
              <div className="mt-6 bg-white dark:bg-slate-900 rounded-xl shadow-md p-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-medium flex items-center gap-2">
                    <Bookmark className="h-4 w-4 text-amber-500" />
                    Quick Notes
                  </h3>
                </div>
                <div className="space-y-2 mb-4">
                  {notes.map((note, index) => (
                    <div
                      key={index}
                      className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-md relative group"
                    >
                      <p className="text-sm">{note}</p>
                      <button
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => deleteNote(index)}
                        aria-label="Delete note"
                      >
                        <X className="h-4 w-4 text-gray-500 hover:text-red-500" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add a note..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        addNote();
                      }
                    }}
                  />
                  <Button onClick={addNote} size="sm">
                    Add
                  </Button>
                </div>
              </div>
            </div>

            {/* Right Section - Tabs */}

            {!loading ? (
              <div
                className={`${layoutClasses.contentSection} transition-all duration-300`}
              >
                <div className="bg-white  dark:bg-slate-900 rounded-xl shadow-md overflow-hidden">
                  <Tabs
                    value={activeTab}
                    onValueChange={setActiveTab}
                  >
                    <div className="border-b m-4 dark:border-gray-700">
                      <TabsList className="w-full  justify-start flex rounded-none bg-transparent border-b dark:border-gray-700">
                        <TabsTrigger
                          value="transcript"
                          className="data-[state=active]:border-b-2 px-8 flex  data-[state=active]:border-purple-500 rounded-none data-[state=active]:shadow-none"
                        >
                          <BookOpen className="w-4 h-4 mr-2" />
                          Transcript
                        </TabsTrigger>
                        <TabsTrigger
                          value="qa"
                          className="data-[state=active]:border-b-2  flex px-8 data-[state=active]:border-purple-500 rounded-none data-[state=active]:shadow-none"
                        >
                          <MessageSquare className="w-4 h-4 mr-2" />
                          Q&A
                        </TabsTrigger>
                        <TabsTrigger
                          value="topics"
                          className="data-[state=active]:border-b-2  flex  mx-16 data-[state=active]:border-purple-500 rounded-none data-[state=active]:shadow-none"
                        >
                          <List className="w-4 h-4 mr-2" />
                          Find Topics
                        </TabsTrigger>
                        <TabsTrigger
                          value="discover"
                          className="data-[state=active]:border-b-2  flex  mx-16 data-[state=active]:border-purple-500 rounded-none data-[state=active]:shadow-none"
                        >
                          <List className="w-4 h-4 mr-2" />
                          Discover
                        </TabsTrigger>
                      </TabsList>
                    </div>

                    <div className="h-[500px]">
                      <TabsContent value="transcript" className="m-0 h-full">
                        <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
                          <h2 className="font-semibold flex items-center gap-2">
                            Lecture Transcript
                            {lecture?.demo && (
                              <DemoBadge>Demo notes</DemoBadge>
                            )}
                          </h2>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={downloadPdf}
                            className="flex items-center gap-1 border-purple-200 hover:bg-purple-50 dark:border-purple-800 dark:hover:bg-purple-900/30"
                          >
                            <Download className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                            Download PDF
                          </Button>
                        </div>
                        <ScrollArea className="h-[440px] p-4">
                          {videoSrc && !lecture ? (
                            <p className="text-gray-500 dark:text-gray-400">
                              Uploaded videos have no captions, so notes, Q&A,
                              quiz and viva are not available for them. The
                              player, screenshots and quick notes still work.
                            </p>
                          ) : (
                            <Markdown>
                              {lecture?.notes || PLACEHOLDER_NOTES}
                            </Markdown>
                          )}
                        </ScrollArea>
                      </TabsContent>

                      <TabsContent
                        value="qa"
                        className="m-0 h-full flex flex-col data-[state=inactive]:hidden"
                      >
                        {/* Header */}
                        <div className="p-4 border-b dark:border-gray-700">
                          <h2 className="font-semibold">
                            Ask Questions About the Lecture
                          </h2>
                        </div>

                        {/* Messages Area */}
                        <ScrollArea className="flex-1 min-h-0 p-4">
                          <div className="space-y-4">
                            {chatMessages.map((msg, index) => (
                              <div
                                key={index}
                                className={`flex ${
                                  msg.sender === "user"
                                    ? "justify-end"
                                    : "justify-start"
                                }`}
                              >
                                <div
                                  className={`max-w-[80%] p-3 rounded-lg text-sm ${
                                    msg.sender === "user"
                                      ? "bg-purple-600 text-white"
                                      : msg.failed
                                      ? "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                                      : "bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-gray-100"
                                  }`}
                                  role={msg.failed ? "alert" : undefined}
                                >
                                  {msg.sender === "ai" && !msg.failed ? (
                                    <Markdown>{msg.message}</Markdown>
                                  ) : (
                                    msg.message
                                  )}
                                  {msg.sender === "ai" && !msg.failed && (
                                    <div className="mt-2 flex flex-wrap items-center gap-2">
                                      {msg.sources?.map((source) => (
                                        <Button
                                          key={source.start}
                                          variant="outline"
                                          size="sm"
                                          onClick={() =>
                                            jumpToTimestamp(source.start)
                                          }
                                          aria-label={`Go to ${formatTime(source.start)}`}
                                        >
                                          <Clock className="h-3 w-3" />
                                          {formatTime(source.start)}
                                        </Button>
                                      ))}
                                      {msg.demo && <DemoBadge />}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}

                            {/* AI is Thinking Indicator */}
                            {isLoading && (
                              <div className="flex justify-start">
                                <div className="max-w-[80%] rounded-lg p-3 bg-gray-100 dark:bg-slate-800 flex items-center gap-2">
                                  <RotateCcw className="h-4 w-4 animate-spin" />
                                  <span>AI is thinking...</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </ScrollArea>

                        {/* Input Box */}
                        <div className="p-4 border-t dark:border-gray-700">
                          <div className="flex gap-2">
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
                              className="border-purple-200 focus-visible:ring-purple-500 dark:border-purple-800"
                            />
                            <Button
                              onClick={sendMessage}
                              aria-label="Send question"
                              disabled={isLoading}
                              className="bg-purple-600 hover:bg-purple-700"
                            >
                              <Send className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </TabsContent>

                      <TabsContent value="topics" className="m-0 h-full">
                        {/* Header */}
                        <div className="p-4 border-b dark:border-gray-700">
                          <h2 className="font-semibold">
                            Key Topics & Timestamps
                          </h2>
                        </div>

                        {/* Topics List */}
                        <ScrollArea className="h-[440px]">
                          <div className="divide-y w-full dark:divide-gray-700">
                            {visibleTranscript.length === 0 && (
                              <p className="p-4 text-gray-500 dark:text-gray-400">
                                {transcript.length
                                  ? `Nothing in the transcript matches "${searchText}".`
                                  : "Load a lecture to see its transcript here."}
                              </p>
                            )}
                            {visibleTranscript.map((topic, index) => (
                              <HoverBorderGradient
                                key={index}
                                className="p-4 bg-white dark:bg-slate-900 cursor-pointer transition-colors duration-200 hover:bg-gray-100 dark:hover:bg-slate-800"
                                onClick={() => jumpToTimestamp(topic.start)}
                                containerClassName="rounded-none"
                                as="div"
                              >
                                <div className="flex items-center justify-between gap-4">
                                  <div className="flex items-center w-full gap-3">
                                    <Clock className="h-5 w-5 shrink-0 text-purple-500" />
                                    <span className="text-sm text-black dark:text-gray-100">
                                      {topic.text}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Badge
                                      variant="outline"
                                      className="border-purple-200 text-black dark:text-gray-100 dark:border-purple-800"
                                    >
                                      {formatTime(topic.start)}
                                    </Badge>
                                    <ChevronRight className="h-4 w-4 text-purple-500" />
                                  </div>
                                </div>
                              </HoverBorderGradient>
                            ))}
                          </div>
                        </ScrollArea>
                      </TabsContent>

                      <TabsContent value="discover" className="m-0 h-full">
                        <div className="p-4 border-b dark:border-gray-700">
                          <h2 className="font-semibold">
                            Discover based on the lecture
                          </h2>
                        </div>

                        <ScrollArea className="h-[440px] p-4">
                          <SearchPage query={keywords.join(",")} />
                        </ScrollArea>
                      </TabsContent>
                    </div>
                  </Tabs>
                </div>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="overflow-hidden p-8">
                    <BackgroundGradient className="rounded-xl">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 rounded-md bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                            <BookOpen className="h-6 w-6 text-blue-600 dark:text-blue-300" />
                          </div>
                          <div>
                            <h3 className="font-medium">
                              Deep Learning Fundamentals
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                              Neural networks, backpropagation, and more
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </BackgroundGradient>
                  </Card>

                  <Card className="overflow-hidden p-8">
                    <BackgroundGradient className="rounded-xl">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 rounded-md bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
                            <BookOpen className="h-6 w-6 text-purple-600 dark:text-purple-300" />
                          </div>
                          <div>
                            <h3 className="font-medium">
                              Natural Language Processing
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                              Text analysis, sentiment, and transformers
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </BackgroundGradient>
                  </Card>
                </div>
              </div>
            ) : (
              <div className="flex-1 -mt-28 flex items-center justify-center">
                <Loader2 className="w-12 h-12 animate-spin" />
              </div>
            )}
          </div>

          {/* Learning Analytics Section */}
          <div className="my-16 ">
            <div className="max-w-5xl mx-auto bg-white dark:bg-slate-900 rounded-xl shadow-md overflow-hidden">
              <div className="p-6 w-full">
                <h2 className="text-xl font-bold mb-6 text-center">
                  Learning Analytics
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="flex flex-col items-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                    <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                      {analytics.completionRate}%
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 text-center mt-2">
                      Average Completion Rate
                    </div>
                  </div>
                  <div className="flex flex-col items-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                      {analytics.hoursThisMonth}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 text-center mt-2">
                      Hours Watched This Month
                    </div>
                  </div>
                  <div className="flex flex-col items-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                      {analytics.coursesInProgress}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 text-center mt-2">
                      Courses In Progress
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Fixed Quiz Button */}
        <div className="fixed bottom-6 right-6 z-20">
          <QuizModal keywords={keywords} />
        </div>
      </div>
      <Toaster />
    </div>
  );
}

function Share(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
      <polyline points="16 6 12 2 8 6" />
      <line x1="12" x2="12" y1="2" y2="15" />
    </svg>
  );
}

function X(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}
