"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import type { MusicTrack } from "@/types/database";
import { formatDuration } from "@/lib/utils";

interface MusicContextValue {
  tryStartAfterInteraction: () => void;
  isPlaying: boolean;
  togglePlay: () => void;
  hasTracks: boolean;
}

const MusicContext = createContext<MusicContextValue>({
  tryStartAfterInteraction: () => {},
  isPlaying: false,
  togglePlay: () => {},
  hasTracks: false,
});

export function useMusicPlayer() {
  return useContext(MusicContext);
}

export function MusicPlayerProvider({
  tracks,
  autoplayAfterInteraction,
  children,
}: {
  tracks: MusicTrack[];
  autoplayAfterInteraction: boolean;
  children: ReactNode;
}) {
  const playableTracks = tracks.filter((t) => Boolean(t.signed_url));
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.55);
  const [isMuted, setIsMuted] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const currentTrack = playableTracks[currentIndex] ?? null;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  }, [currentTrack, isPlaying]);

  const tryStartAfterInteraction = useCallback(() => {
    if (!autoplayAfterInteraction || isPlaying || !currentTrack) return;
    const audio = audioRef.current;
    if (!audio) return;
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => {
        // Browser blocked autoplay; remain optional
      });
  }, [autoplayAfterInteraction, currentTrack, isPlaying]);

  const handleTrackChange = useCallback(
    (nextIdx: number) => {
      if (playableTracks.length === 0) return;
      const wrapped =
        ((nextIdx % playableTracks.length) + playableTracks.length) %
        playableTracks.length;
      setCurrentIndex(wrapped);
      setCurrentTime(0);
      setTimeout(() => {
        const audio = audioRef.current;
        if (audio && isPlaying) {
          audio.play().catch(() => {});
        }
      }, 60);
    },
    [playableTracks.length, isPlaying]
  );

  const handleSeek = (value: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrentTime(value);
  };

  return (
    <MusicContext.Provider
      value={{
        tryStartAfterInteraction,
        isPlaying,
        togglePlay,
        hasTracks: playableTracks.length > 0,
      }}
    >
      {children}

      {currentTrack && (
        <>
          <audio
            ref={audioRef}
            src={currentTrack.signed_url ?? undefined}
            preload="metadata"
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
            onEnded={() => {
              if (playableTracks.length > 1) {
                handleTrackChange(currentIndex + 1);
              } else {
                const audio = audioRef.current;
                if (audio) {
                  audio.currentTime = 0;
                  audio.play().catch(() => setIsPlaying(false));
                }
              }
            }}
          />

          <div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
            <motion.div
              layout
              className="overflow-hidden rounded-2xl border border-[#F8F5F0]/18 bg-[#2E151B]/92 text-[#F8F5F0] shadow-[0_14px_42px_rgba(16,6,9,0.45)] backdrop-blur-md"
            >
              <div className="flex items-center gap-3 px-3.5 py-2.5">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F8F5F0] text-[#542E36] transition hover:bg-[#E9E0D5]"
                  aria-label={isPlaying ? "Pause music" : "Play music"}
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="ml-0.5 h-4 w-4" />
                  )}
                </button>

                <div className="min-w-0 max-w-[140px] sm:max-w-[180px]">
                  <p className="truncate text-xs font-medium text-[#F8F5F0]">
                    {currentTrack.title}
                  </p>
                  <p className="flex items-center gap-1 truncate text-[11px] text-[#E9E0D5]/75">
                    <Music2 className="h-3 w-3 text-[#DFB7B7]" />
                    <span>
                      {currentTrack.artist || (isPlaying ? "Now Playing" : "Soundtrack")}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  className="rounded-full p-1.5 text-[#E9E0D5]/75 transition hover:bg-white/10 hover:text-[#F8F5F0]"
                  aria-label={expanded ? "Collapse player" : "Expand player"}
                >
                  {expanded ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronUp className="h-4 w-4" />
                  )}
                </button>
              </div>

              <AnimatePresence initial={false}>
                {expanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="border-t border-[#F8F5F0]/12 px-4 pt-3 pb-3.5"
                  >
                    {/* Progress scrubber */}
                    <div className="flex items-center gap-2">
                      <span className="w-8 text-[10px] text-[#E9E0D5]/75 tabular-nums">
                        {formatDuration(currentTime)}
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={duration || 100}
                        step={0.5}
                        value={currentTime}
                        onChange={(e) => handleSeek(Number(e.target.value))}
                        className="h-1 flex-1 cursor-pointer accent-[#DFB7B7]"
                        aria-label="Track progress"
                      />
                      <span className="w-8 text-right text-[10px] text-[#E9E0D5]/75 tabular-nums">
                        {formatDuration(duration)}
                      </span>
                    </div>

                    {/* Controls & volume */}
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1">
                        {playableTracks.length > 1 && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleTrackChange(currentIndex - 1)}
                              className="rounded-full p-1.5 text-[#F8F5F0] hover:bg-white/10"
                              aria-label="Previous track"
                            >
                              <SkipBack className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTrackChange(currentIndex + 1)}
                              className="rounded-full p-1.5 text-[#F8F5F0] hover:bg-white/10"
                              aria-label="Next track"
                            >
                              <SkipForward className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setIsMuted((m) => !m)}
                          className="text-[#E9E0D5]/75 hover:text-[#F8F5F0]"
                          aria-label={isMuted ? "Unmute" : "Mute"}
                        >
                          {isMuted || volume === 0 ? (
                            <VolumeX className="h-3.5 w-3.5" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={isMuted ? 0 : volume}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setVolume(val);
                            if (val > 0 && isMuted) setIsMuted(false);
                          }}
                          className="h-1 w-20 cursor-pointer accent-[#DFB7B7]"
                          aria-label="Volume"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </>
      )}
    </MusicContext.Provider>
  );
}
