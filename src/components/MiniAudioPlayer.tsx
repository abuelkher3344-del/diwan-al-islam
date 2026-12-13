import React, { useState } from 'react';
import {
  Headphones,
  Mic,
  Moon,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import type { AudioTrack } from '../types';
import type { ArabicVoiceOption } from '../utils/arabicNarration';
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
  voiceOptions: ArabicVoiceOption[];
  selectedVoiceId: string;
  onSelectVoice: (id: string) => void;
  voiceNotice: string | null;
  onTogglePlay: () => void;
  onRestart: () => void;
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
  voiceOptions,
  selectedVoiceId,
  onSelectVoice,
  voiceNotice,
  onTogglePlay,
  onRestart,
  onNext,
  onPrev,
  onClose,
}) => {
  const [showSleepMenu, setShowSleepMenu] = useState(false);
  const [showVoiceMenu, setShowVoiceMenu] = useState(false);

  if (!track) return null;

  const totalItems = track.paragraphs?.length || 1;
  const currentNum = Math.min(totalItems, (track.currentIndex || 0) + 1);
  const progressPct = Math.round((currentNum / totalItems) * 100);
  const currentVoice = voiceOptions.find((v) => v.id === selectedVoiceId) || voiceOptions[0];

  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(rate);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    setRate(next);
  };

  return (
    <div className="relative z-30 w-full border-t card-surface" style={{ borderTopColor: 'var(--gold)' }}>
      {/* Progress Bar */}
      <div className="w-full h-1" style={{ backgroundColor: 'var(--bg-elevated)' }}>
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${progressPct}%`, backgroundColor: 'var(--accent)' }}
        />
      </div>

      {voiceNotice && (
        <div
          className="px-3 py-1 text-[11px] font-bold text-center"
          style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--gold)' }}
        >
          {voiceNotice}
        </div>
      )}

      <div className="px-3 py-2 flex items-center justify-between gap-2 flex-wrap">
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
                {track.mode === 'human' ? 'صوت بشري' : currentVoice?.label || 'قارئ عربي'}
              </span>
            </div>
            <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
              {track.subtitle} • {currentNum} / {totalItems} ({progressPct}%)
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

          <button
            type="button"
            onClick={onRestart}
            title="إعادة من البداية"
            aria-label="إعادة من البداية"
            className="p-2 rounded-lg elevated-surface cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Arabic Voice / Narrator Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowVoiceMenu((v) => !v);
                setShowSleepMenu(false);
              }}
              title="اختيار صوت الراوي العربي"
              className="px-2 py-1.5 rounded-lg text-xs font-bold elevated-surface flex items-center gap-1 cursor-pointer"
              style={{ color: 'var(--gold)' }}
            >
              <Mic className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{currentVoice?.label || 'الصوت'}</span>
            </button>

            {showVoiceMenu && (
              <div className="absolute bottom-11 left-0 w-60 max-h-64 overflow-y-auto rounded-xl p-1.5 card-surface shadow-lg z-50 space-y-1">
                <p className="text-[11px] font-bold px-2 py-1" style={{ color: 'var(--accent)' }}>
                  اختر صوت القارئ العربي
                </p>
                {voiceOptions.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      onSelectVoice(v.id);
                      setShowVoiceMenu(false);
                    }}
                    className="w-full text-right px-2.5 py-1.5 rounded-lg text-xs cursor-pointer"
                    style={{
                      backgroundColor: selectedVoiceId === v.id ? 'var(--accent-soft)' : 'transparent',
                      color: selectedVoiceId === v.id ? 'var(--accent)' : 'var(--text-main)',
                    }}
                  >
                    <div className="font-bold">{v.label}</div>
                    <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      {v.description}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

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
              onClick={() => {
                setShowSleepMenu((v) => !v);
                setShowVoiceMenu(false);
              }}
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
                    className="w-full text-right px-2.5 py-1.5 rounded-lg text-xs cursor-pointer"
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
            className="p-2 rounded-lg elevated-surface cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
