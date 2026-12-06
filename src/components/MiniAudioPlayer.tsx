import React, { useState } from 'react';
import {
  Headphones,
  Moon,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import type { AudioTrack } from '../types';
import { formatTime } from '../utils/arabic';

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const SLEEP_OPTIONS = [
  { label: 'إيقاف المؤقت', value: null },
  { label: '15 دقيقة', value: 15 },
  { label: '30 دقيقة', value: 30 },
  { label: '60 دقيقة', value: 60 },
];

interface MiniAudioPlayerProps {
  track: AudioTrack | null;
  isPlaying: boolean;
  rate: number;
  setRate: (r: number) => void;
  sleepMinutes: number | null;
  sleepRemainingSec: number;
  setSleepTimer: (m: number | null) => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
}

export const MiniAudioPlayer: React.FC<MiniAudioPlayerProps> = ({
  track,
  isPlaying,
  rate,
  setRate,
  sleepMinutes,
  sleepRemainingSec,
  setSleepTimer,
  onTogglePlay,
  onNext,
  onPrev,
  onClose,
}) => {
  const [showSleepMenu, setShowSleepMenu] = useState(false);

  if (!track) return null;

  const totalItems = track.paragraphs?.length || 1;
  const currentNum = Math.min(totalItems, (track.currentIndex || 0) + 1);

  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(rate);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    setRate(next);
  };

  return (
    <div
      className="relative z-30 w-full px-3 py-2 border-t flex items-center justify-between gap-2 card-surface"
      style={{ borderTopColor: 'var(--gold)' }}
    >
      {/* Track Info */}
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: 'var(--accent)', color: '#FAF6EE' }}
        >
          {track.mode === 'human' ? <Headphones className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="text-xs md:text-sm font-bold truncate" style={{ color: 'var(--text-main)' }}>
              {track.title}
            </p>
            <span
              className="hidden sm:inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded-md shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              {track.mode === 'human' ? 'صوت بشري' : 'قارئ صوتي'}
            </span>
          </div>
          <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
            {track.subtitle} • {currentNum} / {totalItems}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onPrev}
          aria-label="السابق"
          className="p-2 rounded-lg elevated-surface cursor-pointer"
        >
          <SkipForward className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
          className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: '#FAF6EE' }}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 mr-0.5" />}
        </button>

        <button
          type="button"
          onClick={onNext}
          aria-label="التالي"
          className="p-2 rounded-lg elevated-surface cursor-pointer"
        >
          <SkipBack className="w-4 h-4" />
        </button>

        {/* Speed */}
        <button
          type="button"
          onClick={cycleSpeed}
          title="سرعة القراءة"
          className="px-2 py-1.5 rounded-lg text-xs font-bold elevated-surface cursor-pointer min-w-[44px]"
          style={{ color: 'var(--accent)' }}
        >
          {rate}x
        </button>

        {/* Sleep Timer */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowSleepMenu((v) => !v)}
            title="مؤقت النوم"
            className="px-2 py-1.5 rounded-lg text-xs font-semibold elevated-surface flex items-center gap-1 cursor-pointer"
            style={{ color: sleepMinutes ? 'var(--gold)' : 'var(--text-muted)' }}
          >
            <Moon className="w-3.5 h-3.5" />
            {sleepMinutes ? <span className="hidden sm:inline">{formatTime(sleepRemainingSec)}</span> : null}
          </button>

          {showSleepMenu && (
            <div className="absolute bottom-11 left-0 w-36 rounded-xl p-1.5 card-surface shadow-lg z-50">
              <p className="text-[11px] font-bold px-2 py-1" style={{ color: 'var(--text-muted)' }}>
                مؤقت النوم
              </p>
              {SLEEP_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => {
                    setSleepTimer(opt.value);
                    setShowSleepMenu(false);
                  }}
                  className="w-full text-right text-xs px-2.5 py-1.5 rounded-lg cursor-pointer"
                  style={{
                    backgroundColor: sleepMinutes === opt.value ? 'var(--accent-soft)' : 'transparent',
                    color: sleepMinutes === opt.value ? 'var(--accent)' : 'var(--text-main)',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق المشغل"
          className="p-1.5 rounded-lg cursor-pointer"
          style={{ color: 'var(--text-muted)' }}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
