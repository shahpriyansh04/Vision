"use client";

// All state and actions of the study screen. The markup lives in components/playback-app.jsx.
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/use-toast";
import { api, ml } from "@/lib/api";
import {
  SAMPLE_ID,
  extractYoutubeId,
  lectureContext,
  loadLecture,
  sampleVideoSrc,
  saveLecture,
} from "@/lib/lecture";
import { addLecture, addWatchedSecond, hoursThisMonth, loadLibrary } from "@/lib/library";
import { downloadNotesPdf } from "@/lib/notes-pdf";
import { currentUser, logout } from "@/utils/auth";

export function useStudySession() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("transcript");
  const [layoutMode, setLayoutMode] = useState("balanced");
  const [darkMode, setDarkMode] = useState(false);
  const [searchText, setSearchText] = useState("");

  // The open lecture: { videoId, title, notes, keywords, transcript, demo }
  const [lecture, setLecture] = useState(null);
  const [library, setLibrary] = useState({ saved: [], opened: [], watched: {} });
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [showUrlInput, setShowUrlInput] = useState(true);

  const [videoSrc, setVideoSrc] = useState("");
  const [youtubeVideoId, setYoutubeVideoId] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isMiniplayer, setIsMiniplayer] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [chatMessages, setChatMessages] = useState([]);
  const [messageInput, setMessageInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [screenshots, setScreenshots] = useState([]);
  const [capturing, setCapturing] = useState(false);
  // The moment shown under the player: { time, screenshot? }
  const [moment, setMoment] = useState(null);

  const [timerActive, setTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [watchedSeconds, setWatchedSeconds] = useState(0);
  const [notes, setNotes] = useState([
    "Take notes on key concepts",
    "Remember to review the transcript",
  ]);
  const [newNote, setNewNote] = useState("");

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const youtubeHostRef = useRef(null);
  const youtubePlayerRef = useRef(null);
  const watchedRef = useRef(new Set());

  const keywords = lecture?.keywords || [];
  const transcript = lecture?.transcript || [];
  const visibleTranscript = transcript.filter((piece) =>
    piece.text.toLowerCase().includes(searchText.trim().toLowerCase())
  );
  const spokenAt = (time) =>
    [...transcript].reverse().find((piece) => time >= piece.start)?.text;

  const needLecture = (description) =>
    toast("Load a lecture first", { description, type: "info" });

  /* ---------- Opening a lecture ---------- */

  // Put a video in the player and clear what belonged to the last one
  const showVideo = (videoId, fileUrl = "") => {
    const isYoutube = !fileUrl && videoId !== SAMPLE_ID;
    const src = isYoutube ? "" : fileUrl || sampleVideoSrc();
    setVideoSrc(src);
    setYoutubeVideoId(isYoutube ? videoId : "");
    setLoadError("");
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    // Opening the lecture that is already in the player does not create a new one, so start it over
    if (src && src === videoSrc) {
      videoRef.current?.load();
    } else if (isYoutube && videoId === youtubeVideoId) {
      const player = youtubePlayerRef.current;
      player?.pauseVideo?.();
      player?.seekTo?.(0, true);
      player?.setPlaybackRate?.(1);
      setDuration(player?.getDuration?.() || 0);
    }
    setPlaybackRate(1);
    setChatMessages([]);
    setScreenshots([]);
    setMoment(null);
    setSearchText("");
    watchedRef.current = new Set();
    setWatchedSeconds(0);
  };

  const openLecture = async (videoId) => {
    showVideo(videoId);
    setLecture(null);
    setLoading(true);
    try {
      const data = await ml(
        "/all",
        videoId === SAMPLE_ID
          ? { video_id: SAMPLE_ID }
          : { youtube_url: `https://www.youtube.com/watch?v=${videoId}` }
      );
      const opened = {
        videoId,
        title: data.title,
        notes: data.notes,
        keywords: data.keywords
          .split(",")
          .map((keyword) => keyword.trim().replace(/\.$/, ""))
          .filter(Boolean),
        transcript: data.transcript_with_timestamps,
        demo: data.demo,
      };
      setLecture(opened);
      saveLecture(opened);
      setLibrary(addLecture("opened", opened));
      setShowUrlInput(false);
      if (data.warning) {
        toast("Lecture loaded, with a problem", { description: data.warning, type: "error" });
      } else {
        toast("Lecture loaded", { description: "Notes, quiz and viva are ready." });
      }
    } catch (error) {
      setLoadError(error.message);
      setShowUrlInput(true);
    } finally {
      setLoading(false);
    }
  };

  const openSample = () => openLecture(SAMPLE_ID);

  const submitYoutubeUrl = (e) => {
    e.preventDefault();
    const videoId = extractYoutubeId(youtubeUrl);
    if (videoId) openLecture(videoId);
    else setLoadError("That does not look like a YouTube video link.");
  };

  // Uploaded videos stay in the browser. They have no captions, so only the player tools work.
  const openFile = (file) => {
    if (!file?.type.startsWith("video/")) return;
    showVideo("upload", URL.createObjectURL(file));
    setLecture(null);
    saveLecture(null);
  };

  const handleFileChange = (e) => openFile(e.target.files?.[0]);
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    openFile(e.dataTransfer.files?.[0]);
  };

  // Open the lecture named in the address, or the one that was open before
  useEffect(() => {
    setUser(currentUser());
    setLibrary(loadLibrary());
    const params = new URLSearchParams(window.location.search);
    const saved = loadLecture();
    const wanted = params.get("sample") ? SAMPLE_ID : params.get("v");
    if (saved && (!wanted || wanted === saved.videoId)) {
      showVideo(saved.videoId);
      setLecture(saved);
      setShowUrlInput(false);
    } else if (wanted) {
      openLecture(wanted);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- Player ---------- */

  // Create the YouTube player when a YouTube video is opened
  useEffect(() => {
    if (!youtubeVideoId) return;
    let cancelled = false;

    const createPlayer = () => {
      if (cancelled || !youtubeHostRef.current) return;
      // YouTube replaces this element with an iframe, so it is kept outside React's control
      const target = document.createElement("div");
      youtubeHostRef.current.replaceChildren(target);
      youtubePlayerRef.current = new window.YT.Player(target, {
        videoId: youtubeVideoId,
        width: "100%",
        height: "100%",
        playerVars: { autoplay: 0, controls: 1, rel: 0, fs: 1, modestbranding: 1 },
        events: {
          onReady: (event) => setDuration(event.target.getDuration()),
          onStateChange: (event) => setIsPlaying(event.data === window.YT.PlayerState.PLAYING),
          onError: () =>
            setLoadError("YouTube cannot play this video here. Its owner may not allow it on other sites."),
        },
      });
    };

    if (window.YT?.Player) {
      createPlayer();
    } else {
      window.onYouTubeIframeAPIReady = createPlayer;
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.onerror = () => {
        script.remove();
        setLoadError((previous) => previous || "Could not reach YouTube, so the video cannot play here.");
      };
      document.head.appendChild(script);
    }

    const interval = setInterval(() => {
      const time = youtubePlayerRef.current?.getCurrentTime?.();
      if (time !== undefined) setCurrentTime(time);
    }, 1000);

    return () => {
      cancelled = true;
      clearInterval(interval);
      youtubePlayerRef.current?.destroy?.();
      youtubePlayerRef.current = null;
      window.onYouTubeIframeAPIReady = null;
    };
  }, [youtubeVideoId]);

  // Handlers for the <video> element, used by the sample lecture and uploads
  const videoEvents = {
    onTimeUpdate: (e) => setCurrentTime(e.currentTarget.currentTime),
    onLoadedMetadata: (e) => {
      e.currentTarget.volume = volume;
      setDuration(e.currentTarget.duration);
    },
    onPlay: () => setIsPlaying(true),
    onPause: () => setIsPlaying(false),
  };

  const play = () => {
    if (youtubeVideoId) youtubePlayerRef.current?.playVideo?.();
    else videoRef.current?.play().catch(() => {});
  };
  const pause = () => {
    if (youtubeVideoId) youtubePlayerRef.current?.pauseVideo?.();
    else videoRef.current?.pause();
  };
  const togglePlay = () => (isPlaying ? pause() : play());

  const toggleMute = () => {
    if (youtubeVideoId) youtubePlayerRef.current?.[isMuted ? "unMute" : "mute"]?.();
    else if (videoRef.current) videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = ([value]) => {
    if (youtubeVideoId) youtubePlayerRef.current?.setVolume?.(value * 100);
    else if (videoRef.current) videoRef.current.volume = value;
    setVolume(value);
  };

  const seekTo = (seconds) => {
    if (youtubeVideoId) youtubePlayerRef.current?.seekTo?.(seconds, true);
    else if (videoRef.current) videoRef.current.currentTime = seconds;
    setCurrentTime(seconds);
  };
  const handleSeek = ([value]) => seekTo(value);

  const setPlaybackSpeed = (speed) => {
    if (youtubeVideoId) youtubePlayerRef.current?.setPlaybackRate?.(speed);
    else if (videoRef.current) videoRef.current.playbackRate = speed;
    setPlaybackRate(speed);
  };

  const toggleMiniplayer = () => setIsMiniplayer(!isMiniplayer);

  const handleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (youtubeVideoId) youtubeHostRef.current?.querySelector("iframe")?.requestFullscreen();
    else videoRef.current?.requestFullscreen();
  };

  // Go to a moment, play it, and show what is said there
  const jumpToTimestamp = (seconds) => {
    seekTo(seconds);
    play();
    setMoment({ time: seconds });
  };

  /* ---------- Explain this moment ---------- */

  const takeScreenshot = async () => {
    if (capturing) return;
    setCapturing(true);
    try {
      pause();
      const time = youtubeVideoId
        ? youtubePlayerRef.current?.getCurrentTime?.() || 0
        : videoRef.current.currentTime;
      const details = {
        videoId: lecture?.videoId || youtubeVideoId,
        timestamp: time,
        transcriptText: spokenAt(time),
      };

      let dataUrl, result;
      if (youtubeVideoId) {
        // The browser may not read YouTube's frames, so the server opens the video and captures one
        result = await api("/api/screenshots/youtube", details);
        dataUrl = result.image;
      } else {
        // Draw the current video frame, no larger than 1280 pixels wide
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const scale = Math.min(1, 1280 / video.videoWidth);
        canvas.width = Math.round(video.videoWidth * scale);
        canvas.height = Math.round(video.videoHeight * scale);
        canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
        dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        result = await api("/api/screenshots/explain", { ...details, image: dataUrl });
      }

      const screenshot = {
        time,
        dataUrl,
        description: result.description,
        error: result.descriptionError,
        demo: result.demo,
      };
      setScreenshots((previous) => [...previous, screenshot]);
      setMoment({ time, screenshot });
    } catch (error) {
      toast("Could not explain this moment", { description: error.message, type: "error" });
    } finally {
      setCapturing(false);
    }
  };

  /* ---------- Ask the video ---------- */

  const sendMessage = async () => {
    const query = messageInput.trim();
    if (!query || isLoading) return;
    if (!lecture) return needLecture("Answers come from the lecture's transcript.");

    setChatMessages((messages) => [...messages, { sender: "user", message: query }]);
    setMessageInput("");
    setIsLoading(true);
    try {
      const data = await ml("/query", { query, ...lectureContext(lecture) });
      setChatMessages((messages) => [
        ...messages,
        { sender: "ai", message: data.response, sources: data.sources, demo: data.demo },
      ]);
    } catch (error) {
      setChatMessages((messages) => [...messages, { sender: "ai", message: error.message, failed: true }]);
    } finally {
      setIsLoading(false);
    }
  };

  /* ---------- Search, share, viva, notes, timer ---------- */

  const searchTranscript = (text) => {
    setSearchText(text);
    setActiveTab("topics");
  };

  const saveToLibrary = () => {
    if (!lecture) return needLecture();
    setLibrary(addLecture("saved", lecture));
    toast("Saved to your Library");
  };

  const notAvailable = (name) => toast(`${name} is not available yet`, { type: "info" });

  const shareLecture = async () => {
    if (!lecture) return needLecture();
    const query = lecture.videoId === SAMPLE_ID ? "sample=1" : `v=${lecture.videoId}`;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/test?${query}`);
      toast("Link copied", { description: "It opens this lecture in Vision." });
    } catch {
      toast("Could not copy the link", { type: "error" });
    }
  };

  const openViva = () => {
    if (!keywords.length) return needLecture("Its key concepts become the viva topics.");
    router.push(`/test/viva?keywords=${encodeURIComponent(keywords.join(","))}`);
  };

  const downloadPdf = async () => {
    if (!lecture) return needLecture();
    try {
      await downloadNotesPdf(lecture.notes, "transcript.pdf");
    } catch {
      toast("Could not create the PDF", { type: "error" });
    }
  };

  const addNote = () => {
    if (newNote.trim() !== "") {
      setNotes([...notes, newNote]);
      setNewNote("");
    }
  };
  const deleteNote = (index) => setNotes(notes.filter((_, i) => i !== index));

  const toggleTimer = () => setTimerActive(!timerActive);
  const resetTimer = () => {
    setTimerSeconds(0);
    setTimerActive(false);
  };

  useEffect(() => {
    if (!timerActive) return;
    const interval = setInterval(() => setTimerSeconds((prev) => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [timerActive]);

  // Which seconds of the lecture have been played
  useEffect(() => {
    if (!isPlaying) return;
    const second = Math.floor(currentTime);
    if (watchedRef.current.has(second)) return;
    watchedRef.current.add(second);
    setWatchedSeconds(watchedRef.current.size);
    setLibrary(addWatchedSecond());
  }, [currentTime, isPlaying]);

  const analytics = {
    completionRate: duration ? Math.min(100, Math.round((watchedSeconds / duration) * 100)) : 0,
    hoursThisMonth: hoursThisMonth(library).toFixed(1),
    coursesInProgress: library.opened.length,
  };

  /* ---------- Account and theme ---------- */

  const handleLogout = () => {
    if (user) logout();
    router.push(user ? "/" : "/login");
  };

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    return () => document.documentElement.classList.remove("dark");
  }, [darkMode]);

  return {
    user, handleLogout, darkMode, setDarkMode, activeTab, setActiveTab, layoutMode, setLayoutMode,
    searchText, searchTranscript, visibleTranscript, transcript, spokenAt,
    lecture, keywords, isSample: lecture?.videoId === SAMPLE_ID, loading, loadError,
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
  };
}
