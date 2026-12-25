import React from 'react';
import { Mic, Sparkles, Volume2, HeartHandshake } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../data/birthdayConfig';

interface EntryCurtainProps {
  onEnter: (withMic: boolean) => void;
  isBusy?: boolean;
}

export const EntryCurtain: React.FC<EntryCurtainProps> = ({ onEnter, isBusy }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080B14] px-4 py-6 overflow-y-auto">
      {/* Subtle midnight radial ambient glow */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 36%, rgba(232, 196, 118, 0.14) 0%, rgba(158, 36, 59, 0.08) 38%, rgba(8, 11, 20, 0.96) 76%)',
        }}
      />

      <div className="relative w-full max-w-xl glass-luxury rounded-3xl p-7 sm:p-10 text-center animate-fade-in">
        {/* Top Tag */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#E8C476]/30 bg-[#E8C476]/10 text-[#E8C476] text-[11px] font-medium tracking-[0.22em] uppercase mb-5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{BIRTHDAY_CONFIG.dateLabel} • 23rd Milestone</span>
        </div>

        {/* Animated Medical ECG -> Birthday Crown Motif */}
        <div className="mx-auto w-64 h-12 mb-4 flex items-center justify-center">
          <svg viewBox="0 0 280 54" className="w-full h-full overflow-visible">
            <path
              d="M 10 30 L 72 30 L 84 22 L 94 34 L 106 8 L 118 46 L 128 24 L 138 30 L 270 30"
              fill="none"
              stroke="url(#ecgGold)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-ecg"
            />
            <defs>
              <linearGradient id="ecgGold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#E8C476" stopOpacity="0.1" />
                <stop offset="45%" stopColor="#FFF0CB" stopOpacity="1" />
                <stop offset="100%" stopColor="#9E243B" stopOpacity="0.85" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <p className="text-xs uppercase tracking-[0.26em] text-[#E5D2B8]/70 mb-2">
          A Midnight Surprise Crafted With Love
        </p>

        <h1 className="font-serif-display text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-gold-gradient leading-[1.08] mb-3">
          Happy 23rd Birthday,
          <br />
          {BIRTHDAY_CONFIG.recipientNickName}
        </h1>

        <p className="font-handwriting text-2xl sm:text-3xl text-[#E6B8B8] mb-4">
          {BIRTHDAY_CONFIG.doctorTitle} • Class of {BIRTHDAY_CONFIG.graduationYear}
        </p>

        <p className="text-sm sm:text-[15px] text-[#E5D2B8]/80 max-w-md mx-auto leading-relaxed mb-7">
          Your cake candles and golden sparklers are burning bright. Step inside,
          make a wish, and <span className="text-[#FAF5EE] font-medium">blow gently into your microphone</span> to
          light up the celebration.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onEnter(true)}
            className="group relative inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#E8C476] via-[#DFB763] to-[#C99E4C] text-[#0B0E17] font-semibold text-sm shadow-[0_12px_32px_rgba(232,196,118,0.32)] hover:brightness-110 active:scale-[0.99] transition cursor-pointer disabled:opacity-60"
          >
            <Mic className="w-4 h-4 transition-transform group-hover:scale-110" />
            <span>Enter & Enable Mic to Blow</span>
          </button>

          <button
            type="button"
            disabled={isBusy}
            onClick={() => onEnter(false)}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl border border-[#E8C476]/30 bg-[#FAF5EE]/[0.05] text-[#FAF5EE] text-sm font-medium hover:bg-[#FAF5EE]/10 active:scale-[0.99] transition cursor-pointer disabled:opacity-60"
          >
            <Volume2 className="w-4 h-4 text-[#E8C476]" />
            <span>Enter (Tap to Blow)</span>
          </button>
        </div>

        <div className="mt-6 pt-5 border-t border-[#E8C476]/15 flex items-center justify-center gap-2 text-xs text-[#E5D2B8]/65">
          <HeartHandshake className="w-3.5 h-3.5 text-[#E8C476]/80" />
          <span>Made especially for Divya Tiwari by {BIRTHDAY_CONFIG.brotherSignature}</span>
        </div>
      </div>
    </div>
  );
};
