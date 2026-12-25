import React from 'react';

interface ClayGlassBackdropProps {
  variant?: 'royal' | 'swan' | 'sapphire';
}

export const ClayGlassBackdrop: React.FC<ClayGlassBackdropProps> = ({
  variant = 'royal',
}) => {
  if (variant === 'swan') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        {/* Soft warm ambient glow */}
        <div className="absolute -top-28 -left-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#E0C58F]/25 blur-3xl" />
        <div className="absolute -bottom-32 -right-24 w-80 h-80 sm:w-[440px] sm:h-[440px] rounded-full bg-[#3C507D]/10 blur-3xl" />

        {/* Pillowy 3D Claymorphic Orbs */}
        <div className="absolute top-12 right-[6%] w-24 h-24 sm:w-36 sm:h-36 rounded-full clay-orb-swan opacity-85 animate-clay-float" />
        <div className="hidden sm:block absolute bottom-20 left-[5%] w-28 h-28 rounded-full clay-orb-gold opacity-55 animate-clay-float-slow" />
        <div className="absolute top-1/2 -left-10 w-24 h-24 sm:w-32 sm:h-32 rounded-full clay-orb-swan opacity-75 animate-clay-float" />

        {/* Frosted Glassmorphic Floating Panels */}
        <div className="hidden md:block absolute top-24 left-[10%] w-44 h-44 rounded-[2rem] border border-[#E0C58F]/40 bg-white/35 backdrop-blur-md shadow-[0_20px_44px_rgba(17,34,80,0.06)] rotate-12" />
        <div className="hidden md:block absolute bottom-24 right-[10%] w-52 h-32 rounded-[2rem] border border-white/60 bg-white/30 backdrop-blur-md shadow-[0_20px_44px_rgba(17,34,80,0.06)] -rotate-6" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Ambient Sapphire & Gold Glows */}
      <div
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] sm:w-[580px] sm:h-[580px] rounded-full blur-3xl ${
          variant === 'sapphire' ? 'bg-[#E0C58F]/14' : 'bg-[#4E69A8]/28'
        }`}
      />
      <div className="absolute -top-24 -left-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#3C507D]/35 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 w-72 h-72 sm:w-[420px] sm:h-[420px] rounded-full bg-[#E0C58F]/16 blur-3xl" />

      {/* 3D Claymorphic Orbs (Royal Blue & Quicksand Gold) */}
      <div className="absolute top-[10%] left-[4%] sm:left-[7%] w-24 h-24 sm:w-40 sm:h-40 rounded-full clay-orb-royal opacity-90 animate-clay-float" />
      <div className="absolute bottom-[16%] right-[4%] sm:right-[7%] w-20 h-20 sm:w-32 sm:h-32 rounded-full clay-orb-gold opacity-85 animate-clay-float-slow" />
      <div className="hidden sm:block absolute top-[20%] right-[12%] w-24 h-24 rounded-full clay-orb-royal opacity-85 animate-clay-float-slow" />
      <div className="hidden md:block absolute bottom-[22%] left-[12%] w-20 h-20 rounded-full clay-orb-royal opacity-80 animate-clay-float" />

      {/* Frosted Glassmorphic Discs & Stage Ring */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] sm:w-[460px] sm:h-[460px] rounded-full glass-panel-royal opacity-45" />
      <div className="hidden sm:block absolute top-[14%] right-[5%] w-40 h-40 rounded-[2.2rem] glass-panel-royal opacity-60 rotate-12 animate-clay-float" />
      <div className="hidden sm:block absolute bottom-[14%] left-[5%] w-48 h-28 rounded-[2rem] glass-panel-royal opacity-55 -rotate-6 animate-clay-float-slow" />
    </div>
  );
};
