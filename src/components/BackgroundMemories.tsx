import React, { useEffect, useState } from 'react';
import { MemoryItem } from '../data/memories';

interface BackgroundMemoriesProps {
  memories: MemoryItem[];
  hasUserPhotos: boolean;
  celebrating: boolean;
  galleryOpen: boolean;
  onCloseGallery: () => void;
  onUploadPhotos: (files: FileList) => void;
}

export const BackgroundMemories: React.FC<BackgroundMemoriesProps> = ({
  memories,
  celebrating,
}) => {
  const [cycleOffset, setCycleOffset] = useState(0);

  useEffect(() => {
    if (memories.length <= 1) return;
    const id = window.setInterval(() => {
      setCycleOffset((prev) => (prev + 1) % memories.length);
    }, 6200);
    return () => clearInterval(id);
  }, [memories.length]);

  const activeHero = memories[cycleOffset % memories.length];

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#080B14]">
      {/* Deep Midnight & Winter Sky Atmospheric Gradient */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{
          background: celebrating
            ? 'radial-gradient(ellipse at 50% 42%, rgba(56, 30, 62, 0.72) 0%, rgba(15, 22, 41, 0.92) 55%, #070A12 100%)'
            : 'radial-gradient(ellipse at 50% 42%, rgba(23, 30, 54, 0.72) 0%, rgba(11, 15, 28, 0.95) 58%, #070A12 100%)',
        }}
      />

      {/* Soft-Focus Cross-Fading Atmospheric Photo Backdrop */}
      {activeHero && (
        <div
          key={activeHero.id}
          className="absolute inset-0 opacity-[0.17] transition-all duration-[2200ms] scale-110 blur-[14px]"
          style={{
            backgroundImage: `url("${activeHero.src}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
      )}

      {/* Warm Vignette Mask keeping 3D Cake & 3D Memory Arc crystal clear */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(8, 11, 20, 0.25) 0%, rgba(8, 11, 20, 0.65) 62%, rgba(6, 8, 14, 0.94) 100%)',
        }}
      />
    </div>
  );
};
