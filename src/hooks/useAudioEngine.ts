import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AudioTrack } from '../types';
import {
  ArabicVoiceOption,
  buildVoiceOptions,
  chunkArabicText,
  getStrictArabicBrowserVoices,
  loadSavedVoiceId,
  resolveBrowserArabicVoice,
  saveVoiceId,
} from '../utils/arabicNarration';

export function useAudioEngine(initialRate = 1) {
  const [track, setTrack] = useState<AudioTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [rate, setRate] = useState(initialRate);
  const [sleepMinutes, setSleepMinutes] = useState<number | null>(null);
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [selectedVoiceId, setSelectedVoiceIdState] = useState<string>(() => loadSavedVoiceId());
  const [systemVoices, setSystemVoices] = useState<{ name: string; lang: string }[]>([]);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackRef = useRef<AudioTrack | null>(null);
  const rateRef = useRef(rate);
  const isPlayingRef = useRef(false);
  const generationRef = useRef(0);
  const chunkIndexRef = useRef(0);
  const chunksRef = useRef<string[]>([]);
  const speakDelayTimerRef = useRef<number | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const watchdogTimerRef = useRef<number | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const voiceOptions: ArabicVoiceOption[] = useMemo(
    () => buildVoiceOptions(systemVoices),
    [systemVoices]
  );

  const selectedVoice: ArabicVoiceOption = useMemo(
    () => voiceOptions.find((v) => v.id === selectedVoiceId) || voiceOptions[0],
    [voiceOptions, selectedVoiceId]
  );

  const selectedVoiceRef = useRef<ArabicVoiceOption>(selectedVoice);
  selectedVoiceRef.current = selectedVoice;

  const clearTimers = useCallback(() => {
    if (speakDelayTimerRef.current !== null) {
      window.clearTimeout(speakDelayTimerRef.current);
      speakDelayTimerRef.current = null;
    }
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    if (watchdogTimerRef.current !== null) {
      window.clearTimeout(watchdogTimerRef.current);
      watchdogTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    trackRef.current = track;
  }, [track]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const updateVoices = () => {
      const arVoices = getStrictArabicBrowserVoices();
      setSystemVoices(arVoices.map((v) => ({ name: v.name, lang: v.lang })));
    };
    updateVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', updateVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', updateVoices);
    };
  }, []);

  const stopAll = useCallback(() => {
    generationRef.current += 1;
    isPlayingRef.current = false;
    clearTimers();
    activeUtteranceRef.current = null;
    setIsPlaying(false);
    setActiveItemId(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }, [clearTimers]);

  const playAtIndexRef = useRef<(targetTrack: AudioTrack, index: number, chunkIdx?: number) => void>(
    () => {}
  );

  const playTtsChunk = useCallback(
    (targetTrack: AudioTrack, index: number, chunkIdx: number, gen: number) => {
      const items = targetTrack.paragraphs || [];
      const item = items[index];
      if (!item) {
        stopAll();
        return;
      }

      if (chunkIdx === 0 || chunksRef.current.length === 0) {
        const chunks = chunkArabicText(item.text);
        chunksRef.current = chunks.length > 0 ? chunks : [item.text];
      }

      const safeChunkIdx = Math.min(chunkIdx, chunksRef.current.length - 1);
      chunkIndexRef.current = safeChunkIdx;
      const chunkText = chunksRef.current[safeChunkIdx];
      if (!chunkText) {
        if (index + 1 < items.length) {
          playAtIndexRef.current(targetTrack, index + 1, 0);
        } else {
          stopAll();
        }
        return;
      }

      setCurrentTime(index + 1);
      setDuration(items.length);

      const voiceOpt = selectedVoiceRef.current;
      const effectiveRate = Math.max(0.6, Math.min(1.9, rateRef.current * voiceOpt.rateFactor));

      const advance = () => {
        if (!isPlayingRef.current || generationRef.current !== gen) return;
        clearTimers();
        if (safeChunkIdx + 1 < chunksRef.current.length) {
          playTtsChunk(targetTrack, index, safeChunkIdx + 1, gen);
        } else if (trackRef.current && index + 1 < items.length) {
          playAtIndexRef.current(trackRef.current, index + 1, 0);
        } else {
          stopAll();
        }
      };

      const runVisualCadence = () => {
        if (!isPlayingRef.current || generationRef.current !== gen) return;
        const words = Math.max(5, chunkText.split(/\s+/).length);
        const ms = Math.max(2400, Math.round((words * 410) / effectiveRate));
        fallbackTimerRef.current = window.setTimeout(advance, ms);
      };

      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setVoiceNotice('تعمل المتابعة المرئية التلقائية للنص العربي لعدم توفر محرك نطق في المتصفح.');
        runVisualCadence();
        return;
      }

      const allVoices = window.speechSynthesis.getVoices();
      const arVoices = getStrictArabicBrowserVoices();

      // Strict No-English Guard
      if (allVoices.length > 0 && arVoices.length === 0) {
        setVoiceNotice(
          'تم حظر الصوت الإنجليزي تلقائياً لعدم توفر صوت عربي (ar-SA) على هذا الجهاز — تعمل المتابعة المرئية التلقائية.'
        );
        runVisualCadence();
        return;
      }

      setVoiceNotice(null);
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }

      speakDelayTimerRef.current = window.setTimeout(() => {
        if (!isPlayingRef.current || generationRef.current !== gen) return;

        const utterance = new SpeechSynthesisUtterance(chunkText);
        utterance.lang = 'ar-SA';
        utterance.rate = effectiveRate;
        utterance.pitch = voiceOpt.pitch;

        const chosenVoice = resolveBrowserArabicVoice(voiceOpt, arVoices);
        if (chosenVoice) {
          utterance.voice = chosenVoice;
          utterance.lang = chosenVoice.lang || 'ar-SA';
        }

        activeUtteranceRef.current = utterance;

        const words = Math.max(5, chunkText.split(/\s+/).length);
        const watchdogMs = Math.max(9000, Math.round((words * 850) / effectiveRate) + 4500);
        watchdogTimerRef.current = window.setTimeout(() => {
          if (!isPlayingRef.current || generationRef.current !== gen) return;
          activeUtteranceRef.current = null;
          advance();
        }, watchdogMs);

        utterance.onend = () => {
          if (!isPlayingRef.current || generationRef.current !== gen) return;
          activeUtteranceRef.current = null;
          advance();
        };

        utterance.onerror = (ev) => {
          if (!isPlayingRef.current || generationRef.current !== gen) return;
          if (ev.error === 'canceled' || ev.error === 'interrupted') return;
          activeUtteranceRef.current = null;
          clearTimers();
          runVisualCadence();
        };

        try {
          window.speechSynthesis.speak(utterance);
        } catch {
          activeUtteranceRef.current = null;
          runVisualCadence();
        }
      }, 65);
    },
    [clearTimers, stopAll]
  );

  const playAtIndex = useCallback(
    (targetTrack: AudioTrack, index: number, chunkIdx = 0) => {
      const items = targetTrack.paragraphs || [];
      if (targetTrack.mode === 'human' && targetTrack.audioUrl && items.length === 0) {
        if (!audioRef.current) {
          audioRef.current = new Audio();
        }
        const audio = audioRef.current;
        audio.src = targetTrack.audioUrl;
        audio.playbackRate = rateRef.current;
        audio.onended = () => {
          isPlayingRef.current = false;
          setIsPlaying(false);
        };
        audio.ontimeupdate = () => {
          setCurrentTime(audio.currentTime || 0);
          setDuration(audio.duration || 0);
        };
        audio.play().catch(() => {});
        isPlayingRef.current = true;
        setIsPlaying(true);
        return;
      }

      if (index < 0 || index >= items.length) {
        stopAll();
        return;
      }

      const gen = generationRef.current + 1;
      generationRef.current = gen;
      clearTimers();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }

      const item = items[index];
      chunksRef.current = chunkArabicText(item.text);
      chunkIndexRef.current = chunkIdx;

      const updatedTrack: AudioTrack = { ...targetTrack, currentIndex: index };
      trackRef.current = updatedTrack;
      setTrack(updatedTrack);
      setActiveItemId(item.id);
      isPlayingRef.current = true;
      setIsPlaying(true);

      const el = document.getElementById(`readable-${item.id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      if (item.audioUrl) {
        if (!audioRef.current) audioRef.current = new Audio();
        const audio = audioRef.current;
        audio.src = item.audioUrl;
        audio.playbackRate = rateRef.current;
        audio.ontimeupdate = () => {
          setCurrentTime(audio.currentTime || 0);
          setDuration(audio.duration || 0);
        };
        audio.onended = () => {
          if (isPlayingRef.current && generationRef.current === gen && trackRef.current) {
            playAtIndexRef.current(trackRef.current, index + 1, 0);
          }
        };
        audio.onerror = () => {
          if (isPlayingRef.current && generationRef.current === gen && trackRef.current) {
            playTtsChunk(updatedTrack, index, 0, gen);
          }
        };
        audio.play().catch(() => {
          if (isPlayingRef.current && generationRef.current === gen) {
            playTtsChunk(updatedTrack, index, 0, gen);
          }
        });
      } else {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        playTtsChunk(updatedTrack, index, chunkIdx, gen);
      }
    },
    [clearTimers, playTtsChunk, stopAll]
  );

  playAtIndexRef.current = playAtIndex;

  useEffect(() => {
    const changed = rateRef.current !== rate;
    rateRef.current = rate;
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
    if (changed && isPlayingRef.current && trackRef.current) {
      const idx = trackRef.current.currentIndex || 0;
      const item = trackRef.current.paragraphs?.[idx];
      if (item && !item.audioUrl) {
        playAtIndex(trackRef.current, idx, chunkIndexRef.current);
      }
    }
  }, [playAtIndex, rate]);

  const setSelectedVoiceId = useCallback(
    (voiceId: string) => {
      setSelectedVoiceIdState(voiceId);
      saveVoiceId(voiceId);
      const nextVoice = voiceOptions.find((v) => v.id === voiceId) || voiceOptions[0];
      selectedVoiceRef.current = nextVoice;
      if (isPlayingRef.current && trackRef.current) {
        const idx = trackRef.current.currentIndex || 0;
        const item = trackRef.current.paragraphs?.[idx];
        if (item && !item.audioUrl) {
          playAtIndex(trackRef.current, idx, chunkIndexRef.current);
        }
      }
    },
    [playAtIndex, voiceOptions]
  );

  const startTrack = useCallback(
    (newTrack: AudioTrack) => {
      stopAll();
      setTrack(newTrack);
      trackRef.current = newTrack;
      playAtIndex(newTrack, newTrack.currentIndex || 0, 0);
    },
    [playAtIndex, stopAll]
  );

  const togglePlayPause = useCallback(() => {
    if (!trackRef.current) return;
    if (isPlayingRef.current) {
      generationRef.current += 1;
      isPlayingRef.current = false;
      clearTimers();
      setIsPlaying(false);
      if (audioRef.current) audioRef.current.pause();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    } else {
      playAtIndex(trackRef.current, trackRef.current.currentIndex || 0, chunkIndexRef.current);
    }
  }, [clearTimers, playAtIndex]);

  const restartTrack = useCallback(() => {
    if (!trackRef.current) return;
    playAtIndex(trackRef.current, 0, 0);
  }, [playAtIndex]);

  const nextItem = useCallback(() => {
    if (!trackRef.current) return;
    playAtIndex(trackRef.current, (trackRef.current.currentIndex || 0) + 1, 0);
  }, [playAtIndex]);

  const prevItem = useCallback(() => {
    if (!trackRef.current) return;
    playAtIndex(trackRef.current, Math.max(0, (trackRef.current.currentIndex || 0) - 1), 0);
  }, [playAtIndex]);

  const closePlayer = useCallback(() => {
    stopAll();
    setTrack(null);
    trackRef.current = null;
  }, [stopAll]);

  const setSleepTimer = useCallback((minutes: number | null) => {
    setSleepMinutes(minutes);
    setSleepRemainingSec(minutes ? minutes * 60 : 0);
  }, []);

  useEffect(() => {
    if (!sleepMinutes || sleepRemainingSec <= 0) return;
    const timer = window.setInterval(() => {
      setSleepRemainingSec((prev) => {
        if (prev <= 1) {
          stopAll();
          setSleepMinutes(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sleepMinutes, sleepRemainingSec, stopAll]);

  useEffect(() => {
    return () => {
      generationRef.current += 1;
      clearTimers();
      if (audioRef.current) audioRef.current.pause();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [clearTimers]);

  return {
    track,
    isPlaying,
    rate,
    setRate,
    sleepMinutes,
    sleepRemainingSec,
    setSleepTimer,
    currentTime,
    duration,
    activeItemId,
    voiceOptions,
    selectedVoiceId,
    setSelectedVoiceId,
    voiceNotice,
    startTrack,
    togglePlayPause,
    restartTrack,
    nextItem,
    prevItem,
    closePlayer,
  };
}
