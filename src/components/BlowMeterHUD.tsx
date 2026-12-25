import React from 'react';
import { Wind, Mic, MicOff, Camera, Flame } from 'lucide-react';
import { CameraPreset } from '../scene/BirthdayStage';

interface BlowMeterHUDProps {
  micActive: boolean;
  blowProgress: number; // 0..1
  liveBreathLevel: number; // 0..1
  sensitivity: number;
  cameraPreset: CameraPreset;
  onCameraPreset: (p: CameraPreset) => void;
  onToggleMic: () => void;
  onAdjustSensitivity: (delta: number) => void;
  onManualBlowStart: () => void;
  onManualBlowEnd: () => void;
}

export const BlowMeterHUD: React.FC<BlowMeterHUDProps> = ({
  micActive,
  blowProgress,
  liveBreathLevel,
  sensitivity,
  cameraPreset,
  onCameraPreset,
  onToggleMic,
  onAdjustSensitivity,
  onManualBlowStart,
  onManualBlowEnd,
}) => {
  const pct = Math.min(100, Math.round(blowProgress * 100));

  return (
    <div className="pointer-events-none fixed bottom-4 inset-x-0 z-30 flex flex-col items-center gap-3 px-4">
      {/* Camera angle switcher */}
      <div className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-full glass-pill">
        <span className="pl-2.5 pr-1 text-[#E8C476]/80 hidden sm:inline-flex items-center gap-1 text-[11px]">
          <Camera className="w-3 h-3" />
        </span>
        {(
          [
            { id: 'hero', label: 'Full Cake' },
            { id: 'candles', label: '23 Candles' },
            { id: 'keepsakes', label: 'Gift & Stethoscope' },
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

      {/* Main Blow Control Card */}
      <div className="pointer-events-auto w-full max-w-md glass-luxury rounded-3xl px-4 py-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#E8C476]/15 border border-[#E8C476]/30 flex items-center justify-center text-[#E8C476]">
              <Flame className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[#FAF5EE]">
                Make a Wish & Blow Out the Candles
              </p>
              <p className="text-[11px] text-[#E5D2B8]/70">
                {micActive
                  ? 'Blow steadily toward your microphone — or hold the button below'
                  : 'Hold the button below (or Spacebar) until all flames blow out'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleMic}
            title={micActive ? 'Turn off microphone' : 'Enable microphone blow detection'}
            className={`shrink-0 p-2 rounded-xl border transition cursor-pointer ${
              micActive
                ? 'border-[#2E7A6A] bg-[#1E4D45]/50 text-[#A7E6D7]'
                : 'border-[#E8C476]/25 bg-[#FAF5EE]/5 text-[#E5D2B8]/75 hover:text-[#FAF5EE]'
            }`}
          >
            {micActive ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </button>
        </div>

        {/* Live Breath Progress Bar */}
        <div className="space-y-1.5">
          <div className="h-2.5 w-full rounded-full bg-[#FAF5EE]/10 overflow-hidden p-[2px]">
            <div
              className="h-full rounded-full transition-all duration-75"
              style={{
                width: `${Math.max(liveBreathLevel * 22, pct)}%`,
                background:
                  'linear-gradient(90deg, #E8C476 0%, #F7DFA0 55%, #C4344B 100%)',
                boxShadow: '0 0 12px rgba(232, 196, 118, 0.7)',
              }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-[#E5D2B8]/65">
            <span>
              {micActive ? 'Mic Airflow Pickup Active' : 'Touch / Spacebar Mode'}
            </span>
            <span className="font-mono-rx text-[#E8C476]">{pct}% Blow</span>
          </div>
        </div>

        {/* Actions row */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onPointerDown={onManualBlowStart}
            onPointerUp={onManualBlowEnd}
            onPointerLeave={onManualBlowEnd}
            onPointerCancel={onManualBlowEnd}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl bg-gradient-to-r from-[#E8C476] via-[#DFB763] to-[#C99E4C] text-[#090C14] font-semibold text-xs sm:text-sm shadow-[0_8px_24px_rgba(232,196,118,0.28)] hover:brightness-110 active:scale-[0.98] transition select-none cursor-pointer"
          >
            <Wind className="w-4 h-4" />
            <span>Hold to Blow Out Candles (or Space)</span>
          </button>

          {micActive && (
            <div className="inline-flex items-center gap-1 rounded-xl border border-[#E8C476]/25 bg-[#FAF5EE]/5 px-2 py-1.5 text-[11px] text-[#E5D2B8]">
              <button
                type="button"
                onClick={() => onAdjustSensitivity(-0.2)}
                className="w-5 h-5 rounded hover:bg-[#FAF5EE]/10 cursor-pointer"
                title="Decrease mic sensitivity"
              >
                -
              </button>
              <span className="font-mono-rx text-[10px] px-1">
                {sensitivity.toFixed(1)}x
              </span>
              <button
                type="button"
                onClick={() => onAdjustSensitivity(0.2)}
                className="w-5 h-5 rounded hover:bg-[#FAF5EE]/10 cursor-pointer"
                title="Increase mic sensitivity"
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
