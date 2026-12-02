import { useCallback, useEffect, useRef, useState } from "react";

const TARGET_VOLUME = 0.22;
const FADE_IN_MS = 1200;
const FADE_OUT_MS = 700;
const PAUSE_FADE_MS = 240;
const STORAGE_KEY = "anna-birthday-muted";

function readMutedPreference() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function NoteIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 5.5v13l10-6.5z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 5v14M16 5v14" />
    </svg>
  );
}

function SoundIcon({ muted }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M11 5 6.5 9H3v6h3.5L11 19z" />
      {muted ? (
        <path d="m16 9 5 6m0-6-5 6" />
      ) : (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18 6a8.5 8.5 0 0 1 0 12" />
        </>
      )}
    </svg>
  );
}

export default function MusicPlayer({ phase }) {
  const introRef = useRef(null);
  const mainRef = useRef(null);
  const fadesRef = useRef(new Map());
  const activeRef = useRef("intro");
  const mutedRef = useRef(readMutedPreference());
  const mountedRef = useRef(true);
  const playTokenRef = useRef(0);
  const unlockCleanupRef = useRef(() => {});
  const autoplayMutedRef = useRef(false);
  const phaseRef = useRef(phase);

  const [muted, setMuted] = useState(mutedRef.current);
  const [paused, setPaused] = useState(true);

  const getAudio = useCallback(
    (track) => (track === "main" ? mainRef.current : introRef.current),
    []
  );

  const clearTrackFade = useCallback((track) => {
    const state = fadesRef.current.get(track);
    if (!state) return;
    cancelAnimationFrame(state.raf);
    window.clearTimeout(state.timer);
    fadesRef.current.delete(track);
  }, []);

  const fadeVolume = useCallback(
    (track, target, duration) => {
      const audio = getAudio(track);
      if (!audio) return null;

      clearTrackFade(track);

      if (duration <= 0) {
        audio.volume = target;
        return null;
      }

      const state = { raf: 0, timer: 0 };
      const startVolume = audio.volume;
      const startTime = performance.now();
      fadesRef.current.set(track, state);

      const step = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        audio.volume = Math.min(
          1,
          Math.max(0, startVolume + (target - startVolume) * eased)
        );
        if (progress < 1) state.raf = requestAnimationFrame(step);
      };

      state.raf = requestAnimationFrame(step);
      return state;
    },
    [clearTrackFade, getAudio]
  );

  const stopTrack = useCallback(
    (track, duration) => {
      const audio = getAudio(track);
      if (!audio) return;

      playTokenRef.current += 1;

      if (duration <= 0) {
        clearTrackFade(track);
        audio.volume = 0;
        audio.pause();
        audio.currentTime = 0;
        if (activeRef.current === track) setPaused(true);
        return;
      }

      const state = fadeVolume(track, 0, duration);
      if (!state) return;

      state.timer = window.setTimeout(() => {
        audio.pause();
        audio.currentTime = 0;
        audio.volume = 0;
        if (activeRef.current === track) setPaused(true);
      }, duration + 30);
    },
    [clearTrackFade, fadeVolume, getAudio]
  );

  const startTrack = useCallback(
    async (track, { restart = false, allowMutedFallback = false } = {}) => {
      const audio = getAudio(track);
      if (!audio) return false;

      const token = ++playTokenRef.current;
      clearTrackFade(track);

      if (restart) {
        try {
          audio.currentTime = 0;
        } catch {
          // Metadata may not be ready yet.
        }
      }

      audio.loop = true;
      audio.volume = 0;
      audio.muted = mutedRef.current;
      activeRef.current = track;

      const beginPlayback = async (removeUnlockListeners) => {
        await audio.play();
        if (!mountedRef.current || token !== playTokenRef.current) return false;
        setPaused(false);
        fadeVolume(track, TARGET_VOLUME, FADE_IN_MS);
        if (removeUnlockListeners) unlockCleanupRef.current();
        return true;
      };

      try {
        if (await beginPlayback(true)) {
          autoplayMutedRef.current = false;
          return true;
        }
        return false;
      } catch {
        if (!mountedRef.current || token !== playTokenRef.current) return false;
        if (!allowMutedFallback || mutedRef.current) {
          audio.volume = 0;
          setPaused(true);
          return false;
        }
      }

      audio.muted = true;

      try {
        if (!(await beginPlayback(false))) return false;
        autoplayMutedRef.current = true;
        mutedRef.current = true;
        setMuted(true);

        window.setTimeout(() => {
          if (
            !mountedRef.current ||
            token !== playTokenRef.current ||
            !autoplayMutedRef.current
          ) {
            return;
          }

          const currentAudio = getAudio(track);
          if (!currentAudio || currentAudio.paused) return;
          currentAudio.muted = false;

          window.setTimeout(() => {
            if (
              !mountedRef.current ||
              token !== playTokenRef.current ||
              !autoplayMutedRef.current
            ) {
              return;
            }

            const finalAudio = getAudio(track);
            if (!finalAudio || finalAudio.paused || finalAudio.muted) return;

            autoplayMutedRef.current = false;
            mutedRef.current = false;
            setMuted(false);
            unlockCleanupRef.current();
          }, 260);
        }, 420);

        return true;
      } catch {
        if (!mountedRef.current || token !== playTokenRef.current) return false;
        audio.muted = mutedRef.current;
        audio.volume = 0;
        setPaused(true);
        return false;
      }
    },
    [clearTrackFade, fadeVolume, getAudio]
  );

  const togglePlayback = useCallback(async () => {
    if (phase === "opening") return;

    const track = activeRef.current;
    const audio = getAudio(track);
    if (!audio) return;

    if (!audio.paused) {
      setPaused(true);
      const state = fadeVolume(track, 0, PAUSE_FADE_MS);
      if (state) {
        state.timer = window.setTimeout(
          () => audio.pause(),
          PAUSE_FADE_MS + 20
        );
      }
      return;
    }

    await startTrack(track);
  }, [fadeVolume, getAudio, phase, startTrack]);

  const toggleMuted = useCallback(() => {
    autoplayMutedRef.current = false;
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);

    [introRef.current, mainRef.current].forEach((audio) => {
      if (audio) audio.muted = next;
    });

    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // Storage may be unavailable in private browsing.
    }
  }, []);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    mountedRef.current = true;
    startTrack("intro", { allowMutedFallback: true });

    const pauseAll = () => {
      [introRef.current, mainRef.current].forEach((audio) => {
        if (audio) {
          audio.pause();
          audio.volume = 0;
        }
      });
    };

    function removeUnlockListeners() {
      document.removeEventListener("pointerdown", unlock, true);
      document.removeEventListener("keydown", unlock, true);
    }

    function unlock(event) {
      if (event.target?.closest?.(".music-control")) return;

      const track = phaseRef.current === "open" ? "main" : "intro";
      const audio = getAudio(track);

      if (audio && !audio.paused) {
        if (autoplayMutedRef.current) {
          autoplayMutedRef.current = false;
          mutedRef.current = false;
          setMuted(false);
          audio.muted = false;
        }
        removeUnlockListeners();
        return;
      }

      if (!audio) {
        removeUnlockListeners();
        return;
      }

      startTrack(track).then((started) => {
        if (started) removeUnlockListeners();
      });
    }

    unlockCleanupRef.current = removeUnlockListeners;
    document.addEventListener("pointerdown", unlock, true);
    document.addEventListener("keydown", unlock, true);
    window.addEventListener("pagehide", pauseAll);

    return () => {
      mountedRef.current = false;
      playTokenRef.current += 1;
      removeUnlockListeners();
      window.removeEventListener("pagehide", pauseAll);
      fadesRef.current.forEach((state) => {
        cancelAnimationFrame(state.raf);
        window.clearTimeout(state.timer);
      });
      fadesRef.current.clear();
      [introRef.current, mainRef.current].forEach((audio) => {
        if (audio) {
          audio.pause();
          audio.currentTime = 0;
          audio.volume = 0;
        }
      });
    };
  }, [getAudio, startTrack]);

  useEffect(() => {
    if (phase === "opening") {
      stopTrack("intro", FADE_OUT_MS);
    }

    if (phase === "open") {
      stopTrack("intro", 0);
      startTrack("main", { restart: true, allowMutedFallback: true });
    }
  }, [phase, startTrack, stopTrack]);

  const isPlaying = !paused;
  const primaryLabel = isPlaying ? "Pause music" : "Play music";

  return (
    <>
      <audio
        ref={introRef}
        src="audio/Intro.mp3"
        preload="auto"
        loop
        playsInline
      />
      <audio
        ref={mainRef}
        src="audio/main_song.mp3"
        preload="auto"
        loop
        playsInline
      />

      <div className="music-control" role="group" aria-label="Music controls">
        <span className="music-control__mark" aria-hidden="true">
          <NoteIcon />
        </span>
        <button
          type="button"
          className="music-control__button"
          onClick={togglePlayback}
          aria-label={primaryLabel}
          title={primaryLabel}
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>
        <button
          type="button"
          className="music-control__button"
          onClick={toggleMuted}
          aria-label={muted ? "Unmute music" : "Mute music"}
          aria-pressed={muted}
          title={muted ? "Unmute music" : "Mute music"}
        >
          <SoundIcon muted={muted} />
        </button>
      </div>
    </>
  );
}
