import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Upload,
  Play,
  Pause,
  Images,
} from 'lucide-react';
import type { MemoryItem } from '../data/memories';

interface MemoryShowcaseModalProps {
  isOpen: boolean;
  memories: MemoryItem[];
  hasUserFiles: boolean;
  onAddUploadedPhotos: (files: FileList) => void;
  onClose: () => void;
}

export const MemoryShowcaseModal: React.FC<MemoryShowcaseModalProps> = ({
  isOpen,
  memories,
  hasUserFiles,
  onAddUploadedPhotos,
  onClose,
}) => {
  const [index, setIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (index >= memories.length) setIndex(0);
  }, [memories.length, index]);

  useEffect(() => {
    if (!isOpen || !autoPlay || memories.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % memories.length);
    }, 4200);
    return () => clearInterval(id);
  }, [isOpen, autoPlay, memories.length]);

  if (!isOpen || memories.length === 0) return null;

  const current = memories[index % memories.length];

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onAddUploadedPhotos(e.dataTransfer.files);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 backdrop-blur-lg p-4 sm:p-6"
      onClick={onClose}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <div
        className="relative w-full max-w-4xl glass-luxury rounded-3xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8C476]/20 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#E8C476]/15 p-2 text-[#E8C476] border border-[#E8C476]/30">
              <Images className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif-display text-2xl font-semibold text-[#FAF5EE]">
                Memory Lane Background Gallery
              </h2>
              <p className="text-xs text-[#E5D2B8]/70">
                {memories.length} frames floating across the 3D winter backdrop
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  onAddUploadedPhotos(e.target.files);
                  e.target.value = '';
                }
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E8C476] to-[#C99E4C] px-4 py-2 text-xs font-semibold text-[#181207] hover:brightness-105 transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Add Photos</span>
            </button>

            <button
              type="button"
              onClick={() => setAutoPlay((p) => !p)}
              aria-label={autoPlay ? 'Pause slideshow' : 'Play slideshow'}
              className="rounded-full border border-[#E8C476]/25 bg-white/5 p-2 text-[#E8C476] hover:bg-white/10 transition cursor-pointer"
            >
              {autoPlay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close gallery"
              className="rounded-full p-2 text-[#E5D2B8]/70 hover:text-[#FAF5EE] hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Showcase Stage */}
        <div className="relative flex-1 min-h-[340px] flex items-center justify-center bg-[#060911]/70 p-6">
          <button
            type="button"
            onClick={() => setIndex((i) => (i - 1 + memories.length) % memories.length)}
            aria-label="Previous memory"
            className="absolute left-3 sm:left-5 z-10 rounded-full glass-pill p-2.5 text-[#FAF5EE] hover:border-[#E8C476]/60 transition cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex flex-col items-center max-w-lg w-full">
            <div className="relative rounded-2xl border border-[#E8C476]/40 bg-[#0D1323] p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
              <img
                src={current.src}
                alt={current.caption}
                className="max-h-[46vh] w-auto rounded-xl object-contain mx-auto"
              />
            </div>
            <div className="mt-4 text-center">
              <h3 className="font-serif-display text-2xl font-semibold text-[#FAF5EE]">
                {current.caption}
              </h3>
              <p className="text-xs uppercase tracking-[0.2em] text-[#E8C476]/85 mt-1">
                {current.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIndex((i) => (i + 1) % memories.length)}
            aria-label="Next memory"
            className="absolute right-3 sm:right-5 z-10 rounded-full glass-pill p-2.5 text-[#FAF5EE] hover:border-[#E8C476]/60 transition cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Bottom Thumbnails + Permanent Storage Tip */}
        <div className="border-t border-[#E8C476]/15 px-6 py-3.5 bg-[#080B14]/70">
          <div className="flex items-center gap-2.5 overflow-x-auto custom-scroll pb-1">
            {memories.map((mem, i) => (
              <button
                key={mem.id}
                type="button"
                onClick={() => setIndex(i)}
                className={`relative h-14 w-12 shrink-0 overflow-hidden rounded-lg border transition cursor-pointer ${
                  i === index
                    ? 'border-[#E8C476] scale-105 shadow-[0_0_12px_rgba(232,196,118,0.45)]'
                    : 'border-white/15 opacity-60 hover:opacity-100'
                }`}
              >
                <img
                  src={mem.src}
                  alt={mem.caption}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
          {!hasUserFiles && (
            <p className="mt-2 text-[11px] text-[#E5D2B8]/60 text-center">
              Tip: Click <span className="text-[#E8C476]">Add Photos</span> or drag & drop images anytime — they will immediately drift across the 3D background!
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
