import React, { useState } from 'react';
import { X, Star, Send } from 'lucide-react';

interface WishSkyModalProps {
  open: boolean;
  savedWishes: string[];
  onLaunchWish: (wishText: string) => void;
  onClose: () => void;
}

export const WishSkyModal: React.FC<WishSkyModalProps> = ({
  open,
  savedWishes,
  onLaunchWish,
  onClose,
}) => {
  const [text, setText] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onLaunchWish(trimmed);
    setText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060810]/80 backdrop-blur-xl p-4">
      <div className="relative w-full max-w-md glass-luxury rounded-3xl p-6 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#E8C476]/15 border border-[#E8C476]/35 flex items-center justify-center text-[#E8C476]">
              <Star className="w-4 h-4 fill-current" />
            </div>
            <div>
              <h2 className="font-serif-display text-2xl font-semibold text-[#FAF5EE]">
                Launch a 23rd Wish Star
              </h2>
              <p className="text-xs text-[#E5D2B8]/70">
                Add a glowing star to your December 26 night sky
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl border border-[#E8C476]/25 text-[#E5D2B8] hover:text-[#FAF5EE] cursor-pointer"
            aria-label="Close Wish Sky Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a birthday dream for year 23 or graduation..."
            className="w-full rounded-2xl bg-[#090D18]/80 border border-[#E8C476]/30 px-4 py-3 text-sm text-[#FAF5EE] placeholder:text-[#E5D2B8]/40 focus:outline-none focus:border-[#E8C476]"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-[#E8C476] to-[#C99E4C] text-[#090C14] font-semibold text-sm hover:brightness-110 transition cursor-pointer disabled:opacity-45"
          >
            <Send className="w-4 h-4" />
            <span>Send Wish Into the Night Sky</span>
          </button>
        </form>

        {savedWishes.length > 0 && (
          <div className="pt-3 border-t border-[#E8C476]/15 space-y-2 max-h-40 overflow-y-auto custom-scroll">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#E8C476]/80">
              Shining in Your Sky ({savedWishes.length})
            </p>
            {savedWishes.map((w, i) => (
              <div
                key={i}
                className="flex items-start gap-2 text-xs text-[#FAF5EE]/90 bg-[#FAF5EE]/[0.04] rounded-xl px-3 py-2 border border-[#E8C476]/15"
              >
                <Star className="w-3.5 h-3.5 text-[#E8C476] shrink-0 mt-0.5 fill-current" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
