import React from 'react';
import {
  Music,
  Volume2,
  VolumeX,
  Slice,
  Flame,
  Star,
  Gift,
  Stethoscope,
  Heart,
  Sparkles,
  Camera,
} from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../data/birthdayConfig';
import { CameraPreset } from '../scene/BirthdayStage';
import { KeepsakeTab } from './KeepsakeDrawerModal';

interface LyricCelebrationBannerProps {
  lyricIndex: number;
  isPlaying: boolean;
  isMuted: boolean;
  sliceCut: boolean;
  cameraPreset: CameraPreset;
  onCameraPreset: (p: CameraPreset) => void;
  onToggleSong: () => void;
  onToggleMute: () => void;
  onCutSlice: () => void;
  onRelight: () => void;
  onOpenWishModal: () => void;
  onOpenKeepsake: (tab: KeepsakeTab) => void;
  onTriggerFireworks: () => void;
}

export const LyricCelebrationBanner: React.FC<LyricCelebrationBannerProps> = ({
  lyricIndex,
  isPlaying,
  isMuted,
  sliceCut,
  cameraPreset,
  onCameraPreset,
  onToggleSong,
  onToggleMute,
  onCutSlice,
  onRelight,
  onOpenWishModal,
  onOpenKeepsake,
  onTriggerFireworks,
}) => {
  const currentLine =
    BIRTHDAY_CONFIG.songLyrics[lyricIndex]?.line ??
    'Happy 23rd Birthday, Divya Diya ✨';

  return (
    <div className="pointer-events-none fixed bottom-3 inset-x-0 z-30 flex flex-col items-center gap-2.5 px-3 sm:px-4">
      {/* Camera angle pills */}
      <div className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-full glass-pill">
        <span className="pl-2 pr-1 text-[#E8C476]/80 hidden sm:inline-flex items-center text-[11px]">
          <Camera className="w-3 h-3" />
        </span>
        {(
          [
            { id: 'hero', label: 'Full Stage' },
            { id: 'slice', label: 'Cake Slice' },
            { id: 'keepsakes', label: 'Gift & Stethoscope' },
            { id: 'candles', label: 'Top Crown' },
          ] as Array<{ id: CameraPreset; label: string }>
        ).map((cam) => (
          <button
            key={cam.id}
            type="button"
            onClick={() => onCameraPreset(cam.id)}
            className={`px-3 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
              cameraPreset === cam.id
                ? 'bg-[#E8C476] text-[#080B14]'
                : 'text-[#E5D2B8]/80 hover:text-[#FAF5EE]'
            }`}
          >
            {cam.label}
          </button>
        ))}
      </div>

      {/* Main Celebration Bar */}
      <div className="pointer-events-auto w-full max-w-3xl glass-luxury rounded-3xl px-4 sm:px-6 py-3.5 flex flex-col gap-3">
        {/* Live Song Lyrics Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8C476]/15 pb-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onToggleSong}
              className="shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-[#E8C476] to-[#C99E4C] text-[#080B14] flex items-center justify-center shadow-[0_0_20px_rgba(232,196,118,0.45)] hover:brightness-110 transition cursor-pointer"
              title={isPlaying ? 'Pause Birthday Song' : 'Play Birthday Song'}
            >
              <Music className={`w-4 h-4 ${isPlaying ? 'animate-bounce' : ''}`} />
            </button>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#E8C476]/80">
                {isPlaying ? 'Now Playing • Happy Birthday Divya Diya' : 'Celebration Paused'}
              </p>
              <p className="font-serif-display text-lg sm:text-2xl font-semibold text-[#FAF5EE] truncate">
                {currentLine}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTriggerFireworks}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E8C476]/30 bg-[#E8C476]/10 text-[#E8C476] text-xs font-medium hover:bg-[#E8C476]/20 transition cursor-pointer"
              title="Launch celebration fireworks & Santa flyby"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Fireworks</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              className="p-2 rounded-xl border border-[#E8C476]/25 bg-[#FAF5EE]/5 text-[#E5D2B8] hover:text-[#FAF5EE] transition cursor-pointer"
              title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Interactive Celebration Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onCutSlice}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                sliceCut
                  ? 'bg-[#9E243B] text-[#FAF5EE] border border-[#E6B8B8]/40'
                  : 'bg-gradient-to-r from-[#E8C476] to-[#C99E4C] text-[#090C14] hover:brightness-110'
              }`}
            >
              <Slice className="w-3.5 h-3.5" />
              <span>{sliceCut ? 'Put Slice Back' : 'Cut a Cake Slice'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenWishModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E8C476]/30 bg-[#FAF5EE]/5 text-[#FAF5EE] text-xs font-medium hover:bg-[#FAF5EE]/12 transition cursor-pointer"
            >
              <Star className="w-3.5 h-3.5 text-[#E8C476]" />
              <span>Send Wish Star</span>
            </button>

            <button
              type="button"
              onClick={onRelight}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E8C476]/20 bg-[#FAF5EE]/5 text-[#E5D2B8] text-xs hover:text-[#FAF5EE] transition cursor-pointer"
              title="Relight candles and blow again"
            >
              <Flame className="w-3.5 h-3.5 text-[#E8C476]" />
              <span>Relight</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onOpenKeepsake('letter')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E8C476]/25 bg-[#E8C476]/10 text-[#FAF5EE] text-xs font-medium hover:bg-[#E8C476]/20 transition cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 text-[#E8C476]" />
              <span>Brother’s Note</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenKeepsake('rx')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#2E7A6A]/50 bg-[#1E4D45]/40 text-[#C6F2E7] text-xs font-medium hover:bg-[#1E4D45]/60 transition cursor-pointer"
            >
              <Stethoscope className="w-3.5 h-3.5" />
              <span>Dr. Divya Rx</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenKeepsake('santa')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#C4344B]/45 bg-[#9E243B]/30 text-[#FFD9DF] text-xs font-medium hover:bg-[#9E243B]/50 transition cursor-pointer"
            >
              <Gift className="w-3.5 h-3.5" />
              <span>Santa’s Gift</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
