import { useCallback, useEffect, useRef, useState } from 'react';
import type { AudioTrack } from '../types';

export function useAudioEngine(initialRate = 1) {
  const [track, setTrack] = useState<AudioTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [rate, setRate] = useState(initialRate);
  const [sleepMinutes, setSleepMinutes] = useState<number | null>(null);
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [activeItemId, setActiveItemId] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackRef = useRef<AudioTrack | null>(null);
  const rateRef = useRef(rate);
  const isPlayingRef = useRef(false);

  useEffect(() => {
    trackRef.current = track;
  }, [track]);

  useEffect(() => {
    rateRef.current = rate;
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, [rate]);

  const stopAll = useCallback(() => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    setActiveItemId(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const pickArabicVoice = useCallback((): SpeechSynthesisVoice | null => {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    return (
      voices.find((v) => v.lang.toLowerCase().startsWith('ar-sa')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ar')) ||
      null
    );
  }, []);

  const playAtIndex = useCallback(
    (targetTrack: AudioTrack, index: number) => {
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

      const item = items[index];
      const updatedTrack: AudioTrack = { ...targetTrack, currentIndex: index };
      trackRef.current = updatedTrack;
      setTrack(updatedTrack);
      setActiveItemId(item.id);
      isPlayingRef.current = true;
      setIsPlaying(true);

      // Scroll smoothly to active paragraph/ayah
      const el = document.getElementById(`readable-${item.id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      // If this item has a direct human MP3 URL (e.g. Quran ayah or Tajweed example)
      if (item.audioUrl) {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        if (!audioRef.current) audioRef.current = new Audio();
        const audio = audioRef.current;
        audio.src = item.audioUrl;
        audio.playbackRate = rateRef.current;
        audio.ontimeupdate = () => {
          setCurrentTime(audio.currentTime || 0);
          setDuration(audio.duration || 0);
        };
        audio.onended = () => {
          if (isPlayingRef.current && trackRef.current) {
            playAtIndex(trackRef.current, index + 1);
          }
        };
        audio.onerror = () => {
          // Graceful fallback to TTS if audio stream unavailable
          if (isPlayingRef.current && trackRef.current) {
            playTtsItem(updatedTrack, index);
          }
        };
        audio.play().catch(() => {
          playTtsItem(updatedTrack, index);
        });
      } else {
        playTtsItem(updatedTrack, index);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stopAll]
  );

  const playTtsItem = useCallback(
    (targetTrack: AudioTrack, index: number) => {
      if (!('speechSynthesis' in window)) return;
      const items = targetTrack.paragraphs || [];
      const item = items[index];
      if (!item) {
        stopAll();
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(item.text);
      utterance.lang = 'ar-SA';
      const voice = pickArabicVoice();
      if (voice) utterance.voice = voice;
      utterance.rate = Math.min(2, Math.max(0.75, rateRef.current));
      utterance.pitch = 0.96; // Calm, pleasant tone

      utterance.onend = () => {
        if (isPlayingRef.current && trackRef.current) {
          playAtIndex(trackRef.current, index + 1);
        }
      };
      utterance.onerror = () => {
        isPlayingRef.current = false;
        setIsPlaying(false);
      };

      setCurrentTime(index + 1);
      setDuration(items.length);
      window.speechSynthesis.speak(utterance);
    },
    [pickArabicVoice, playAtIndex, stopAll]
  );

  const startTrack = useCallback(
    (newTrack: AudioTrack) => {
      stopAll();
      setTrack(newTrack);
      trackRef.current = newTrack;
      playAtIndex(newTrack, newTrack.currentIndex || 0);
    },
    [playAtIndex, stopAll]
  );

  const togglePlayPause = useCallback(() => {
    if (!trackRef.current) return;
    if (isPlayingRef.current) {
      isPlayingRef.current = false;
      setIsPlaying(false);
      if (audioRef.current) audioRef.current.pause();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } else {
      playAtIndex(trackRef.current, trackRef.current.currentIndex || 0);
    }
  }, [playAtIndex]);

  const nextItem = useCallback(() => {
    if (!trackRef.current) return;
    playAtIndex(trackRef.current, (trackRef.current.currentIndex || 0) + 1);
  }, [playAtIndex]);

  const prevItem = useCallback(() => {
    if (!trackRef.current) return;
    playAtIndex(trackRef.current, Math.max(0, (trackRef.current.currentIndex || 0) - 1));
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

  // Sleep Timer countdown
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

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) audioRef.current.pause();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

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
    startTrack,
    togglePlayPause,
    nextItem,
    prevItem,
    closePlayer,
  };
}
