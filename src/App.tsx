import { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Flame,
  GraduationCap,
  Heart,
  MapPin,
  Mic,
  MicOff,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import { GlbCakeHero } from './scene/GlbCakeHero';
import { ClayGlassBackdrop } from './components/ClayGlassBackdrop';
import { GlobalSnowAndSantaOverlay } from './components/GlobalSnowAndSantaOverlay';
import { BIRTHDAY_CONFIG, type WishItem } from './data/birthdayConfig';
import { getBundledMemories } from './data/memories';
import { birthdayAudio, type SongTrackProgress } from './audio/birthdayEngine';

function fireRoyalConfetti() {
  confetti({
    particleCount: 90,
    spread: 82,
    origin: { y: 0.55 },
    colors: ['#112250', '#3C507D', '#E0C58F', '#F5F0E9', '#D9CBC2'],
    scalar: 0.94,
    gravity: 0.72,
  });
}

export function App() {
  const [{ memories }] = useState(() => getBundledMemories());

  // Candles & blow detection
  const [candlesLit, setCandlesLit] = useState(true);
  const [unlockedStep, setUnlockedStep] = useState(0);
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [blowUi, setBlowUi] = useState(0);
  const [isHoldingBlow, setIsHoldingBlow] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Song progress
  const [song, setSong] = useState<SongTrackProgress>({
    isPlaying: false,
    elapsed: 0,
    duration: 15.7,
    lyricIndex: 0,
  });

  // Memories Spotlight & Layout state
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [autoPlaySlides, setAutoPlaySlides] = useState(true);
  const [galleryStyle, setGalleryStyle] = useState<'magazine' | 'polaroid'>('magazine');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Realistic Gift box reveal
  const [giftOpened, setGiftOpened] = useState(false);

  // Wishes
  const [wishFilter, setWishFilter] = useState<'All' | WishItem['category']>('All');
  const [openedWishes, setOpenedWishes] = useState<Set<number>>(
    () => new Set([1, 2, 4, 8])
  );
  const [personalWish, setPersonalWish] = useState('');
  const [savedWishes, setSavedWishes] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem('divya23_saved_wishes');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const blowIntensityRef = useRef(0);
  const blowAccRef = useRef(0);
  const holdRef = useRef(false);
  holdRef.current = isHoldingBlow;
  const litRef = useRef(candlesLit);
  litRef.current = candlesLit;

  useEffect(() => {
    try {
      window.localStorage.setItem('divya23_saved_wishes', JSON.stringify(savedWishes));
    } catch {
      // ignore storage quota errors
    }
  }, [savedWishes]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [lightboxIdx]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 56);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const userPausedRef = useRef(false);
  const isSongPlayingRef = useRef(false);

  useEffect(() => {
    const unsub = birthdayAudio.subscribeProgress((p) => {
      isSongPlayingRef.current = p.isPlaying;
      setSong(p);
    });

    // Attempt immediate autoplay on load
    void birthdayAudio.startBirthdaySong(true).catch(() => {});

    // If browser blocks autoplay until first gesture, start on the very first interaction
    const startOnFirstGesture = () => {
      if (userPausedRef.current || isSongPlayingRef.current) return;
      void birthdayAudio.startBirthdaySong(true).catch(() => {});
    };
    window.addEventListener('pointerdown', startOnFirstGesture, { passive: true });
    window.addEventListener('touchstart', startOnFirstGesture, { passive: true });
    window.addEventListener('keydown', startOnFirstGesture, { passive: true });

    return () => {
      unsub();
      window.removeEventListener('pointerdown', startOnFirstGesture);
      window.removeEventListener('touchstart', startOnFirstGesture);
      window.removeEventListener('keydown', startOnFirstGesture);
      birthdayAudio.stopMicrophone();
      birthdayAudio.stopBirthdaySong();
    };
  }, []);

  useEffect(() => {
    if (!autoPlaySlides || memories.length <= 1) return;
    const id = window.setInterval(() => {
      setSpotlightIdx((prev) => (prev + 1) % memories.length);
    }, 4500);
    return () => clearInterval(id);
  }, [autoPlaySlides, memories.length]);

  const extinguishAndPlaySong = useCallback(async () => {
    if (!litRef.current) return;
    litRef.current = false;
    setCandlesLit(false);
    setUnlockedStep((prev) => Math.max(prev, 1));
    setIsHoldingBlow(false);
    blowIntensityRef.current = 0;
    blowAccRef.current = 1;
    setBlowUi(1);

    fireRoyalConfetti();
    await birthdayAudio.playBlowExtinguishFx();
    window.setTimeout(() => {
      void birthdayAudio.startBirthdaySong(true);
    }, 520);
  }, []);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;

      if (!litRef.current) {
        blowIntensityRef.current *= 0.9;
        return;
      }

      const micVal = micActive ? birthdayAudio.sampleBlowEnergy() : 0;
      const holdVal = holdRef.current ? 0.95 : 0;
      const energy = Math.max(micVal, holdVal);

      blowIntensityRef.current +=
        (energy - blowIntensityRef.current) * Math.min(1, dt * 10);

      if (energy > 0.24) {
        blowAccRef.current = Math.min(1, blowAccRef.current + energy * dt * 1.05);
      } else {
        blowAccRef.current = Math.max(0, blowAccRef.current - dt * 0.35);
      }

      frame++;
      if (frame % 3 === 0) setBlowUi(blowAccRef.current);

      if (blowAccRef.current >= 0.995) {
        void extinguishAndPlaySong();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [micActive, extinguishAndPlaySong]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (lightboxIdx !== null) {
        if (e.key === 'Escape') setLightboxIdx(null);
        else if (e.key === 'ArrowRight')
          setLightboxIdx((i) => (i === null ? 0 : (i + 1) % memories.length));
        else if (e.key === 'ArrowLeft')
          setLightboxIdx((i) => (i === null ? 0 : (i - 1 + memories.length) % memories.length));
        return;
      }
      if (
        e.code === 'Space' &&
        litRef.current &&
        window.scrollY < window.innerHeight * 0.5 &&
        !(e.target instanceof HTMLTextAreaElement) &&
        !(e.target instanceof HTMLInputElement)
      ) {
        e.preventDefault();
        void birthdayAudio.ensureUnlocked();
        setIsHoldingBlow(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setIsHoldingBlow(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [lightboxIdx, memories.length]);

  const toggleMic = async () => {
    if (micActive) {
      birthdayAudio.stopMicrophone();
      setMicActive(false);
      setMicError(null);
    } else {
      await birthdayAudio.ensureUnlocked();
      const res = await birthdayAudio.startMicrophone();
      if (res.ok) {
        setMicActive(true);
        setMicError(null);
      } else {
        setMicError('Mic unavailable — press & hold the button or Spacebar');
      }
    }
  };

  const toggleSong = async () => {
    if (song.isPlaying) {
      userPausedRef.current = true;
      birthdayAudio.pauseBirthdaySong();
    } else {
      userPausedRef.current = false;
      await birthdayAudio.startBirthdaySong(true);
    }
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    birthdayAudio.setMuted(next);
  };

  const unlockAndScroll = (step: number, targetId: string) => {
    setUnlockedStep((prev) => Math.max(prev, step));
    window.setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const relight = () => {
    blowAccRef.current = 0;
    blowIntensityRef.current = 0;
    setBlowUi(0);
    setCandlesLit(true);
    setUnlockedStep(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentSpot = memories[spotlightIdx % memories.length];
  const filteredWishes =
    wishFilter === 'All'
      ? BIRTHDAY_CONFIG.wishes23
      : BIRTHDAY_CONFIG.wishes23.filter((w) => w.category === wishFilter);

  const toggleWish = (id: number) => {
    setOpenedWishes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const currentLyric =
    BIRTHDAY_CONFIG.songLyrics[song.lyricIndex]?.line ??
    BIRTHDAY_CONFIG.songLyrics[0].line;

  const openGift = () => {
    setGiftOpened(true);
    fireRoyalConfetti();
    void birthdayAudio.ensureUnlocked();
  };

  return (
    <div className="relative min-h-screen w-full bg-[#F5F0E9] text-[#112250] overflow-x-hidden">
      <GlobalSnowAndSantaOverlay unlockedStep={unlockedStep} />
      {/* Fixed Navigation — Adapts over Royal Blue Hero -> Swan Wing on Scroll */}
      <header
        className={`fixed top-0 inset-x-0 z-40 flex items-center justify-between px-5 sm:px-10 py-3.5 transition-all duration-300 ${
          scrolled
            ? 'bg-[#F5F0E9]/92 backdrop-blur-md border-b border-[#E0C58F]/70 shadow-[0_6px_24px_rgba(17,34,80,0.08)]'
            : 'bg-transparent'
        }`}
      >
        <a
          href="#cake"
          className={`font-cinzel text-lg sm:text-xl font-semibold tracking-[0.14em] transition ${
            scrolled
              ? 'text-[#112250] hover:text-[#3C507D]'
              : 'text-[#F5F0E9] hover:text-[#E0C58F]'
          }`}
        >
          DIVYA{' '}
          <span
            className={`font-script-flow text-3xl tracking-normal ml-0.5 ${
              scrolled ? 'text-[#3C507D]' : 'text-[#E0C58F]'
            }`}
          >
            23
          </span>
        </a>

        <nav
          className={`hidden md:flex items-center gap-7 font-cinzel text-[11px] font-medium uppercase tracking-[0.2em] ${
            scrolled ? 'text-[#3C507D]' : 'text-[#E0C58F]/90'
          }`}
        >
          {unlockedStep >= 1 && (
            <a
              href="#memories"
              className={scrolled ? 'hover:text-[#112250] transition' : 'hover:text-[#F5F0E9] transition'}
            >
              Memories
            </a>
          )}
          {unlockedStep >= 2 && (
            <a
              href="#letter"
              className={scrolled ? 'hover:text-[#112250] transition' : 'hover:text-[#F5F0E9] transition'}
            >
              Letter
            </a>
          )}
          {unlockedStep >= 3 && (
            <a
              href="#doctor"
              className={scrolled ? 'hover:text-[#112250] transition' : 'hover:text-[#F5F0E9] transition'}
            >
              Class of ’26
            </a>
          )}
          {unlockedStep >= 4 && (
            <a
              href="#gift"
              className={scrolled ? 'hover:text-[#112250] transition' : 'hover:text-[#F5F0E9] transition'}
            >
              Gift
            </a>
          )}
          {unlockedStep >= 5 && (
            <a
              href="#wishes"
              className={scrolled ? 'hover:text-[#112250] transition' : 'hover:text-[#F5F0E9] transition'}
            >
              Wishes
            </a>
          )}
          {unlockedStep >= 6 && (
            <a
              href="#campus"
              className={scrolled ? 'hover:text-[#112250] transition' : 'hover:text-[#F5F0E9] transition'}
            >
              Campus
            </a>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void toggleSong()}
            className="inline-flex items-center gap-2 rounded-full border border-[#3C507D]/30 bg-white/85 backdrop-blur-md px-4 py-1.5 font-cinzel text-[11px] font-semibold uppercase tracking-[0.14em] text-[#112250] hover:border-[#112250] shadow-sm transition cursor-pointer"
          >
            {song.isPlaying ? (
              <Pause className="w-3.5 h-3.5 text-[#3C507D]" />
            ) : (
              <Play className="w-3.5 h-3.5 text-[#3C507D]" />
            )}
            <span className="hidden sm:inline">
              {song.isPlaying ? 'Pause' : 'Play Song'}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="rounded-full border border-[#3C507D]/30 bg-white/85 backdrop-blur-md p-2 text-[#112250] hover:border-[#112250] shadow-sm transition cursor-pointer"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {/* ================================================================
          CHAPTER 0: GLB 3D CAKE HERO (Sapphire -> Royal Blue Studio)
      ================================================================ */}
      <section
        id="cake"
        className="relative h-[100dvh] min-h-[620px] w-full flex flex-col items-center justify-between overflow-hidden"
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, #2B3F70 0%, #1B2E5E 56%, #112250 100%)',
        }}
      >
        <ClayGlassBackdrop variant="royal" />

        {/* Top Zone: Sculptural 3D + Flowing Script Hero Typography */}
        <div className="shrink-0 relative z-10 pt-16 sm:pt-20 pb-1 text-center px-4 max-w-full">
          <p className="font-cinzel text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] sm:tracking-[0.34em] text-[#E0C58F]">
            {BIRTHDAY_CONFIG.dateLabel} • Twenty-Third Milestone
          </p>
          <h1 className="mt-1.5 sm:mt-2 flex flex-col items-center justify-center">
            <span className="font-cinzel text-[22px] sm:text-4xl md:text-5xl font-bold tracking-[0.06em] text-3d-quicksand leading-tight">
              HAPPY BIRTHDAY
            </span>
            <span className="font-script-flow text-[42px] sm:text-6xl md:text-[74px] font-normal text-3d-script-gold leading-[1.2] mt-0.5 sm:mt-1 px-2">
              Divya Dii
            </span>
          </h1>
        </div>

        {/* Middle Zone: Dedicated 3D Cake Canvas (cannot overlap title or bottom card) */}
        <div className="relative z-0 flex-1 min-h-[260px] w-full">
          <GlbCakeHero candlesLit={candlesLit} blowIntensityRef={blowIntensityRef} />
        </div>

        {/* Bottom Zone: Calm Blow Control Card */}
        <div className="shrink-0 relative z-10 w-full max-w-md px-4 sm:px-5 pb-5 sm:pb-8 pt-1 text-center">
          {candlesLit ? (
            <div className="card-royal-glass rounded-3xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#112250] text-left">
                  Make a wish &amp; blow out the candles
                </span>
                <span className="font-mono-rx font-semibold text-[#3C507D] shrink-0">
                  {Math.round(blowUi * 100)}%
                </span>
              </div>

              <div className="h-1.5 w-full rounded-full bg-[#D9CBC2]/60 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#3C507D] via-[#112250] to-[#E0C58F] transition-[width] duration-75"
                  style={{ width: `${Math.min(100, blowUi * 100)}%` }}
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onPointerDown={() => {
                    void birthdayAudio.ensureUnlocked();
                    setIsHoldingBlow(true);
                  }}
                  onPointerUp={() => setIsHoldingBlow(false)}
                  onPointerLeave={() => setIsHoldingBlow(false)}
                  onPointerCancel={() => setIsHoldingBlow(false)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#112250] to-[#3C507D] px-4 sm:px-5 py-2.5 font-cinzel text-[11px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[#F5F0E9] shadow-[0_8px_22px_rgba(17,34,80,0.28)] hover:brightness-110 transition cursor-pointer select-none touch-none"
                >
                  <Wind className="w-3.5 h-3.5 text-[#E0C58F] shrink-0" />
                  <span>{isHoldingBlow ? 'Blowing Wish…' : 'Hold to Blow (Space)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void toggleMic()}
                  aria-label={micActive ? 'Turn off microphone' : 'Use microphone to blow'}
                  title={micActive ? 'Mic listening for breath' : 'Use microphone to blow'}
                  className={`rounded-full border p-2.5 transition cursor-pointer shrink-0 ${
                    micActive
                      ? 'border-[#112250] bg-[#112250] text-[#E0C58F]'
                      : 'border-[#3C507D]/35 bg-white text-[#3C507D] hover:border-[#112250]'
                  }`}
                >
                  {micActive ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                </button>
              </div>
              {micError && <p className="text-[11px] text-[#3C507D]">{micError}</p>}
            </div>
          ) : (
            <div className="space-y-3.5">
              <div className="card-royal-glass rounded-2xl px-5 py-3.5">
                <p className="font-cinzel text-[10px] font-semibold uppercase tracking-[0.26em] text-[#3C507D]">
                  {song.isPlaying ? 'Now Playing • Acoustic Piano & Strings' : 'Wish Made'}
                </p>
                <p className="font-script-flow text-3xl sm:text-4xl text-[#112250] mt-0.5 leading-tight">
                  {currentLyric}
                </p>
              </div>

              <div className="flex items-center justify-center gap-3">
                <a
                  href="#memories"
                  className="inline-flex items-center gap-2 rounded-full bg-[#112250] px-6 py-2.5 font-cinzel text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E0C58F] hover:bg-[#3C507D] shadow-md transition"
                >
                  <span>Explore Memories</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={relight}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#3C507D]/35 bg-white/90 px-4 py-2.5 font-cinzel text-[11px] font-medium uppercase tracking-[0.14em] text-[#112250] hover:border-[#112250] transition cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5 text-[#E0C58F]" />
                  <span>Relight</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ================================================================
          CHAPTER 1: MEMORY ARCHIVE (Swan Wing & Shellstone Editorial)
      ================================================================ */}
      {unlockedStep >= 1 && (
      <section
        id="memories"
        className="relative overflow-hidden bg-gradient-to-b from-[#F5F0E9] via-[#EFE8DF] to-[#F5F0E9] py-24 sm:py-32 px-5 sm:px-10 lg:px-16"
      >
        <ClayGlassBackdrop variant="swan" />
        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="font-cinzel text-[11px] font-semibold uppercase tracking-[0.3em] text-[#3C507D]">
                Chapter I • Visual Archive
              </p>
              <h2 className="mt-2 leading-tight">
                <span className="font-cinzel text-3xl sm:text-5xl font-bold tracking-[0.04em] text-3d-royal">
                  {memories.length} MOMENTS
                </span>{' '}
                <span className="font-script-flow text-4xl sm:text-7xl text-3d-script-rose leading-[1.2] inline-block">
                  Beautifully Kept
                </span>
              </h2>
              <p className="text-sm sm:text-base text-[#3C507D]/90 mt-3 leading-relaxed">
                A curated showcase rotating smoothly through your favorite milestones—click any frame to view it full screen.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAutoPlaySlides((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#3C507D]/30 bg-white px-4 py-2 font-cinzel text-[11px] font-semibold uppercase tracking-[0.12em] text-[#112250] hover:border-[#112250] shadow-sm transition cursor-pointer"
              >
                {autoPlaySlides ? (
                  <Pause className="w-3.5 h-3.5 text-[#3C507D]" />
                ) : (
                  <Play className="w-3.5 h-3.5 text-[#3C507D]" />
                )}
                <span>{autoPlaySlides ? 'Auto-Play On' : 'Paused'}</span>
              </button>

              <div className="inline-flex rounded-full border border-[#3C507D]/25 bg-white p-1 shadow-sm">
                <button
                  type="button"
                  onClick={() => setGalleryStyle('magazine')}
                  className={`rounded-full px-4 py-1 font-cinzel text-[11px] font-semibold uppercase tracking-[0.1em] transition cursor-pointer ${
                    galleryStyle === 'magazine'
                      ? 'bg-[#112250] text-[#E0C58F]'
                      : 'text-[#3C507D] hover:text-[#112250]'
                  }`}
                >
                  Magazine
                </button>
                <button
                  type="button"
                  onClick={() => setGalleryStyle('polaroid')}
                  className={`rounded-full px-4 py-1 font-cinzel text-[11px] font-semibold uppercase tracking-[0.1em] transition cursor-pointer ${
                    galleryStyle === 'polaroid'
                      ? 'bg-[#112250] text-[#E0C58F]'
                      : 'text-[#3C507D] hover:text-[#112250]'
                  }`}
                >
                  Polaroids
                </button>
              </div>
            </div>
          </div>

          {/* AUTO-ROTATING SPOTLIGHT STAGE */}
          {currentSpot && (
            <div className="mb-14 sm:mb-16 rounded-3xl bg-white border border-[#E0C58F]/70 shadow-[0_24px_60px_rgba(17,34,80,0.1)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="relative lg:col-span-7 aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[430px] bg-[#D9CBC2]/35 overflow-hidden">
                <img
                  key={currentSpot.id}
                  src={currentSpot.src}
                  alt={currentSpot.caption}
                  className="w-full h-full object-contain p-3 animate-kenburns cursor-pointer"
                  onClick={() => setLightboxIdx(spotlightIdx)}
                />
                <div className="absolute bottom-4 right-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSpotlightIdx((i) => (i - 1 + memories.length) % memories.length)
                    }
                    className="rounded-full bg-[#112250]/90 p-2.5 text-[#E0C58F] shadow-md hover:bg-[#112250] cursor-pointer"
                    aria-label="Previous featured photo"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpotlightIdx((i) => (i + 1) % memories.length)}
                    className="rounded-full bg-[#112250]/90 p-2.5 text-[#E0C58F] shadow-md hover:bg-[#112250] cursor-pointer"
                    aria-label="Next featured photo"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 p-6 sm:p-11 flex flex-col justify-between bg-[#112250] text-[#F5F0E9]">
                <div>
                  <span className="inline-block font-mono-rx text-[11px] font-medium uppercase tracking-[0.24em] text-[#E0C58F]">
                    Spotlight • {String(spotlightIdx + 1).padStart(2, '0')} / {memories.length}
                  </span>
                  <h3 className="font-serif-display text-2xl sm:text-4xl font-semibold text-[#F5F0E9] mt-3 leading-tight">
                    {currentSpot.caption}
                  </h3>
                  <p className="font-script-flow text-2xl sm:text-3xl text-[#E0C58F] mt-1">
                    {currentSpot.subtitle}
                  </p>
                  <p className="text-sm text-[#D9CBC2] leading-relaxed mt-5 sm:mt-6 pt-5 sm:pt-6 border-t border-[#E0C58F]/25">
                    From white-coat rounds and hospital corridors to festive laughter at home—every single frame celebrates the grace you bring into our lives.
                  </p>
                </div>

                <div className="mt-7 sm:mt-8">
                  <p className="font-cinzel text-[10px] uppercase tracking-[0.24em] text-[#E0C58F] mb-2.5">
                    Select Frame
                  </p>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {memories.map((m, i) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSpotlightIdx(i)}
                        aria-label={`View frame ${i + 1}: ${m.caption}`}
                        className={`shrink-0 w-12 h-14 rounded-lg overflow-hidden border-2 transition cursor-pointer ${
                          i === spotlightIdx
                            ? 'border-[#E0C58F] scale-105'
                            : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={m.src}
                          alt=""
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MAGAZINE / POLAROID GRID — Perfectly straight, uniform, aligned frames */}
          {galleryStyle === 'magazine' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {memories.map((mem, idx) => (
                <figure
                  key={mem.id}
                  className="group cursor-pointer bg-white rounded-2xl p-2.5 border border-[#D9CBC2] shadow-[0_12px_28px_rgba(17,34,80,0.06)] hover:border-[#E0C58F] hover:shadow-[0_18px_40px_rgba(17,34,80,0.14)] transition flex flex-col"
                  onClick={() => setLightboxIdx(idx)}
                >
                  <div className="aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#F5F0E9]">
                    <img
                      src={mem.src}
                      alt={mem.caption}
                      loading="lazy"
                      className="w-full h-full object-cover object-[50%_22%] photo-bright group-hover:scale-[1.04]"
                    />
                  </div>
                  <figcaption className="px-2 pt-3 pb-1 flex items-baseline justify-between gap-2">
                    <span className="font-serif-display text-lg font-semibold text-[#112250] truncate">
                      {mem.caption}
                    </span>
                    <span className="font-mono-rx text-[10px] font-medium text-[#3C507D] shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-7">
              {memories.map((mem, idx) => (
                <button
                  key={mem.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group text-left bg-white p-2.5 sm:p-3 pb-5 sm:pb-6 rounded-sm border border-[#E0C58F]/50 shadow-[0_14px_34px_rgba(17,34,80,0.12)] hover:scale-[1.03] hover:z-10 transition-all duration-300 cursor-pointer flex flex-col"
                >
                  <div className="aspect-[4/5] w-full overflow-hidden bg-[#F5F0E9]">
                    <img
                      src={mem.src}
                      alt={mem.caption}
                      loading="lazy"
                      className="w-full h-full object-cover object-[50%_22%] photo-bright"
                    />
                  </div>
                  <p className="font-script-flow text-xl sm:text-3xl text-[#112250] text-center mt-2.5 leading-tight truncate px-1">
                    {mem.caption}
                  </p>
                </button>
              ))}
            </div>
          )}

          <div className="mt-14 flex justify-center">
            <button
              type="button"
              onClick={() => unlockAndScroll(2, 'letter')}
              className="inline-flex items-center gap-2 rounded-full bg-[#112250] px-7 py-3 font-cinzel text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E0C58F] hover:bg-[#3C507D] shadow-md transition cursor-pointer"
            >
              <span>Continue to Chapter II: Personal Letter</span>
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
      )}

      {/* ================================================================
          CHAPTER 2: BROTHER'S LETTER (Royal Blue Backdrop & Swan Wing Stationery)
      ================================================================ */}
      {unlockedStep >= 2 && (
      <section id="letter" className="relative overflow-hidden bg-[#112250] py-24 sm:py-32 px-5 sm:px-8">
        <ClayGlassBackdrop variant="royal" />
        <article className="relative z-10 max-w-2xl mx-auto clay-surface-swan rounded-3xl p-8 sm:p-14 border-2 border-[#E0C58F]/80">
          <div className="flex items-center justify-between gap-4 border-b border-[#3C507D]/25 pb-6 mb-8">
            <div>
              <p className="font-cinzel text-[11px] font-semibold uppercase tracking-[0.26em] text-[#3C507D]">
                Chapter II • Personal Note
              </p>
              <h2 className="font-script-flow text-5xl sm:text-6xl text-[#112250] mt-1 leading-none">
                {BIRTHDAY_CONFIG.brotherLetter.salutation}
              </h2>
            </div>
            <div className="shrink-0 w-16 h-16 rounded-full bg-gradient-to-br from-[#3C507D] to-[#112250] border-2 border-[#E0C58F] shadow-md flex flex-col items-center justify-center text-[#E0C58F]">
              <span className="font-cinzel text-lg font-bold leading-none">23</span>
              <span className="text-[8px] tracking-widest uppercase text-[#F5F0E9]">Dec 26</span>
            </div>
          </div>

          <div className="space-y-5 font-serif-display text-lg sm:text-[21px] leading-[1.72] text-[#112250]/92">
            {BIRTHDAY_CONFIG.brotherLetter.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <div className="mt-10 pt-6 border-t border-[#3C507D]/20 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm text-[#3C507D]">{BIRTHDAY_CONFIG.brotherLetter.closing}</p>
              <p className="font-script-flow text-4xl text-[#112250] mt-1">
                {BIRTHDAY_CONFIG.brotherSignature}
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E0C58F]/30 border border-[#E0C58F] px-3.5 py-1.5 text-xs font-medium text-[#112250]">
              <Heart className="w-3.5 h-3.5 fill-current text-[#3C507D]" />
              <span>For Divya Tiwari</span>
            </div>
          </div>

          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => unlockAndScroll(3, 'doctor')}
              className="inline-flex items-center gap-2 rounded-full bg-[#112250] px-7 py-3 font-cinzel text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E0C58F] hover:bg-[#3C507D] shadow-md transition cursor-pointer"
            >
              <span>Continue to Chapter III: Class of ’26</span>
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </article>
      </section>
      )}

      {/* ================================================================
          CHAPTER 3: FUTURE DR. DIVYA TIWARI (Shellstone & Sapphire)
      ================================================================ */}
      {unlockedStep >= 3 && (
      <section id="doctor" className="relative overflow-hidden bg-[#D9CBC2]/45 text-[#112250] py-24 sm:py-32 px-5 sm:px-10">
        <ClayGlassBackdrop variant="swan" />
        <div className="relative z-10 max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#112250] px-4 py-1.5 font-cinzel text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E0C58F]">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>{BIRTHDAY_CONFIG.graduationTribute.badge}</span>
            </div>
            <h2 className="font-cinzel text-3xl sm:text-5xl font-bold mt-4 tracking-[0.04em] text-3d-royal">
              {BIRTHDAY_CONFIG.graduationTribute.headline}
            </h2>
            <p className="text-sm sm:text-base text-[#3C507D] mt-3 leading-relaxed">
              {BIRTHDAY_CONFIG.graduationTribute.summary}
            </p>
          </div>

          <div className="max-w-lg mx-auto mb-12">
            <svg viewBox="0 0 360 40" className="w-full h-10">
              <path
                d="M 0 22 L 82 22 L 94 14 L 104 26 L 116 4 L 128 36 L 140 18 L 152 22 L 228 22 L 240 14 L 250 26 L 262 4 L 274 36 L 286 18 L 298 22 L 360 22"
                fill="none"
                stroke="#3C507D"
                strokeWidth="2"
                className="animate-ecg-trace"
              />
            </svg>
          </div>

          <div className="rounded-3xl bg-[#F5F0E9] p-7 sm:p-12 border border-[#E0C58F] shadow-[0_22px_54px_rgba(17,34,80,0.1)]">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#3C507D]/20 pb-6 mb-8">
              <div>
                <p className="font-mono-rx text-[11px] uppercase tracking-[0.2em] text-[#3C507D]">
                  {BIRTHDAY_CONFIG.rxPrescription.rxNumber} • {BIRTHDAY_CONFIG.rxPrescription.clinicName}
                </p>
                <h3 className="font-serif-display text-3xl font-semibold mt-1 text-[#112250]">
                  {BIRTHDAY_CONFIG.rxPrescription.patientName}
                </h3>
              </div>
              <span className="font-mono-rx text-xs text-[#3C507D]">
                {BIRTHDAY_CONFIG.rxPrescription.dateIssued}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {BIRTHDAY_CONFIG.rxPrescription.items.map((item) => (
                <div key={item.code} className="border-l-2 border-[#E0C58F] pl-5 space-y-1">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono-rx text-xs font-bold text-[#3C507D]">
                      {item.code}
                    </span>
                    <span className="font-mono-rx text-[10px] px-2.5 py-0.5 rounded-full bg-[#112250] text-[#E0C58F]">
                      {item.dosage}
                    </span>
                  </div>
                  <h4 className="font-serif-display text-2xl font-semibold text-[#112250]">
                    {item.title}
                  </h4>
                  <p className="text-sm text-[#3C507D]/90 leading-relaxed">{item.directions}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={() => unlockAndScroll(4, 'gift')}
              className="inline-flex items-center gap-2 rounded-full bg-[#112250] px-7 py-3 font-cinzel text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E0C58F] hover:bg-[#3C507D] shadow-md transition cursor-pointer"
            >
              <span>Continue to Chapter IV: Keepsake Box</span>
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
      )}

      {/* ================================================================
          CHAPTER 4: REALISTIC ROYAL BLUE & QUICKSAND GIFT BOX (Sapphire Mist)
      ================================================================ */}
      {unlockedStep >= 4 && (
      <section
        id="gift"
        className="relative overflow-hidden bg-gradient-to-b from-[#3C507D] to-[#112250] text-[#F5F0E9] py-28 sm:py-36 px-6 text-center"
      >
        <ClayGlassBackdrop variant="sapphire" />
        <div className="relative z-10 max-w-3xl mx-auto">
          <p className="font-cinzel text-[11px] font-semibold uppercase tracking-[0.3em] text-[#E0C58F]">
            {BIRTHDAY_CONFIG.santaNote.tag}
          </p>
          <h2 className="mt-2">
            <span className="font-cinzel text-3xl sm:text-5xl font-bold tracking-[0.06em] text-3d-quicksand">
              A ROYAL
            </span>{' '}
            <span className="font-script-flow text-5xl sm:text-7xl text-3d-script-gold">
              Keepsake Box
            </span>
          </h2>
          <p className="text-sm sm:text-base text-[#D9CBC2] mt-3">
            {giftOpened
              ? 'Unwrapped with warmth from Santa & your proud little brother.'
              : 'Tap the satin-ribbon gift box below to untie and reveal your surprise.'}
          </p>

          <div className="mt-10 sm:mt-12 flex flex-col items-center">
            {/* Keepsake card in normal flow above the box — 0px overlap with lid/bow */}
            <div
              className={`w-full max-w-[290px] sm:max-w-xs overflow-hidden transition-all duration-700 ${
                giftOpened ? 'max-h-40 opacity-100 mb-10 sm:mb-12' : 'max-h-0 opacity-0 mb-0'
              }`}
            >
              <div className="rounded-2xl bg-[#F5F0E9] border-2 border-[#E0C58F] p-4 shadow-2xl">
                <p className="font-mono-rx text-[9px] uppercase tracking-[0.22em] text-[#3C507D]">
                  Unlocked ’26 Keepsake
                </p>
                <p className="font-serif-display text-lg sm:text-xl font-bold text-[#112250] mt-1">
                  Golden Stethoscope &amp; Graduation Tassel
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => (giftOpened ? setGiftOpened(false) : openGift())}
              className="group relative w-60 sm:w-64 h-52 focus:outline-none cursor-pointer"
              aria-label={giftOpened ? 'Close gift box' : 'Open gift box'}
            >
              {/* Soft ground shadow */}
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-52 sm:w-56 h-8 rounded-full bg-black/45 blur-xl" />

              {/* Box Body: Swan Wing Linen with Metallic Quicksand Satin Ribbon */}
              <div
                className="z-10 absolute bottom-0 left-1/2 -translate-x-1/2 w-52 sm:w-56 h-36 rounded-b-xl overflow-hidden shadow-[0_24px_44px_rgba(0,0,0,0.45)]"
                style={{
                  background:
                    'linear-gradient(135deg, #FFFFFF 0%, #F5F0E9 55%, #D9CBC2 100%)',
                }}
              >
                <div
                  className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 shadow-[inset_2px_0_4px_rgba(255,255,255,0.55),inset_-2px_0_4px_rgba(110,80,20,0.3)]"
                  style={{
                    background:
                      'linear-gradient(90deg, #B5924C 0%, #F7E3B1 38%, #E0C58F 65%, #9B7834 100%)',
                  }}
                />
                <div className="absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-[#112250]/20 to-transparent" />
              </div>

              {/* Lid & Sculpted Gold Bow */}
              <div
                className={`z-10 absolute left-1/2 -translate-x-1/2 w-56 sm:w-60 h-11 rounded-md shadow-[0_12px_24px_rgba(0,0,0,0.38)] transition-all duration-700 origin-bottom-left ${
                  giftOpened
                    ? 'top-[42px] -translate-x-4 -rotate-[18deg] opacity-95'
                    : 'top-[46px] rotate-0 group-hover:-translate-y-1.5'
                }`}
                style={{
                  background:
                    'linear-gradient(135deg, #FFFFFF 0%, #F5F0E9 52%, #D9CBC2 100%)',
                }}
              >
                <div
                  className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-8"
                  style={{
                    background:
                      'linear-gradient(90deg, #B5924C 0%, #F7E3B1 38%, #E0C58F 65%, #9B7834 100%)',
                  }}
                />
                <svg
                  viewBox="0 0 140 58"
                  className="absolute -top-11 left-1/2 -translate-x-1/2 w-32 h-14 drop-shadow-md"
                >
                  <defs>
                    <linearGradient id="satinQuick" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FAF0D2" />
                      <stop offset="50%" stopColor="#E0C58F" />
                      <stop offset="100%" stopColor="#9B7834" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M70 46 C44 10, 8 10, 14 34 C19 52, 48 50, 70 46 Z"
                    fill="url(#satinQuick)"
                  />
                  <path
                    d="M70 46 C96 10, 132 10, 126 34 C121 52, 92 50, 70 46 Z"
                    fill="url(#satinQuick)"
                  />
                  <path
                    d="M66 44 C48 24, 28 24, 26 35"
                    stroke="#7D5C1F"
                    strokeWidth="2.5"
                    fill="none"
                    opacity="0.45"
                  />
                  <path
                    d="M74 44 C92 24, 112 24, 114 35"
                    stroke="#7D5C1F"
                    strokeWidth="2.5"
                    fill="none"
                    opacity="0.45"
                  />
                  <rect x="59" y="34" width="22" height="18" rx="6" fill="url(#satinQuick)" />
                </svg>
              </div>
            </button>

            {giftOpened && (
              <div className="mt-10 max-w-xl rounded-3xl bg-[#F5F0E9] text-[#112250] border-2 border-[#E0C58F] p-6 sm:p-8 shadow-2xl">
                <h3 className="font-cinzel text-xl sm:text-3xl font-bold text-[#112250]">
                  {BIRTHDAY_CONFIG.santaNote.title}
                </h3>
                <p className="text-sm sm:text-base text-[#3C507D] leading-relaxed mt-3">
                  {BIRTHDAY_CONFIG.santaNote.message}
                </p>
                <p className="font-script-flow text-3xl sm:text-4xl text-[#112250] mt-5">
                  — Santa &amp; {BIRTHDAY_CONFIG.brotherSignature}
                </p>
              </div>
            )}
            <div className="mt-12 flex justify-center">
              <button
                type="button"
                onClick={() => unlockAndScroll(5, 'wishes')}
                className="inline-flex items-center gap-2 rounded-full bg-[#E0C58F] px-7 py-3 font-cinzel text-[11px] font-semibold uppercase tracking-[0.16em] text-[#112250] hover:bg-[#F5F0E9] shadow-lg transition cursor-pointer"
              >
                <span>Continue to Chapter V: Birthday Wishes</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* ================================================================
          CHAPTER 5: 23 WISHES & CLOSING WISH INPUT (Swan Wing)
      ================================================================ */}
      {unlockedStep >= 5 && (
      <section id="wishes" className="relative overflow-hidden bg-[#F5F0E9] py-20 sm:py-32 px-5 sm:px-10">
        <ClayGlassBackdrop variant="swan" />
        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="font-cinzel text-[11px] font-semibold uppercase tracking-[0.28em] text-[#3C507D]">
                Chapter V • Blessings
              </p>
              <h2 className="mt-2">
                <span className="font-cinzel text-3xl sm:text-5xl font-bold text-3d-royal">
                  BIRTHDAY
                </span>{' '}
                <span className="font-script-flow text-4xl sm:text-7xl text-3d-script-rose leading-[1.2] inline-block">
                  Wishes
                </span>
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(['All', 'Sisterhood', 'Future Doctor', 'Winter Magic', 'Dreams'] as const).map(
                (c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setWishFilter(c)}
                    className={`rounded-full px-4 py-1.5 font-cinzel text-[11px] font-semibold uppercase tracking-[0.1em] transition cursor-pointer ${
                      wishFilter === c
                        ? 'bg-[#112250] text-[#E0C58F]'
                        : 'border border-[#3C507D]/30 bg-white text-[#3C507D] hover:border-[#112250]'
                    }`}
                  >
                    {c}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredWishes.map((w) => {
              const open = openedWishes.has(w.id);
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => toggleWish(w.id)}
                  className={`text-left rounded-2xl border p-6 transition-all cursor-pointer ${
                    open
                      ? 'border-[#E0C58F] bg-white shadow-[0_14px_34px_rgba(17,34,80,0.08)]'
                      : 'border-[#D9CBC2] bg-[#EFE9DF]/75 hover:border-[#3C507D]/50 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] mb-3">
                    <span className="font-mono-rx font-semibold text-[#112250]">
                      {String(w.id).padStart(2, '0')}
                    </span>
                    <span className="font-cinzel uppercase tracking-[0.12em] text-[#3C507D]">
                      {w.category}
                    </span>
                  </div>
                  {open ? (
                    <>
                      <h3 className="font-serif-display text-xl sm:text-2xl font-semibold text-[#112250]">
                        {w.title}
                      </h3>
                      <p className="text-sm text-[#3C507D] mt-2 leading-relaxed">{w.message}</p>
                    </>
                  ) : (
                    <p className="text-sm text-[#3C507D]/70 italic py-2">
                      Tap to open wish {w.id}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          {/* Closing Wish Box */}
          <div className="mt-16 sm:mt-20 max-w-xl mx-auto text-center border-t border-[#D9CBC2] pt-12 sm:pt-14">
            <Sparkles className="w-5 h-5 text-[#E0C58F] mx-auto mb-3" />
            <h3 className="font-cinzel text-2xl sm:text-3xl font-bold text-[#112250]">
              Leave a Wish for Year 23
            </h3>
            <form
              className="mt-6 flex flex-col sm:flex-row gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                const t = personalWish.trim();
                if (!t) return;
                setSavedWishes((prev) => [...prev, t]);
                setPersonalWish('');
                fireRoyalConfetti();
              }}
            >
              <input
                type="text"
                value={personalWish}
                onChange={(e) => setPersonalWish(e.target.value)}
                placeholder="Write a dream for 2027..."
                className="flex-1 rounded-full border border-[#3C507D]/30 bg-white px-5 py-3 text-base sm:text-sm text-[#112250] placeholder:text-[#3C507D]/55 focus:border-[#112250] focus:outline-none shadow-sm"
              />
              <button
                type="submit"
                className="rounded-full bg-[#112250] px-6 py-3 font-cinzel text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E0C58F] hover:bg-[#3C507D] transition cursor-pointer"
              >
                Save Wish
              </button>
            </form>

            {savedWishes.length > 0 && (
              <div className="mt-6 space-y-2">
                {savedWishes.map((sw, i) => (
                  <p key={i} className="font-script-flow text-3xl text-[#3C507D]">
                    “{sw}”
                  </p>
                ))}
              </div>
            )}

            <div className="mt-12 flex justify-center">
              <button
                type="button"
                onClick={() => unlockAndScroll(6, 'campus')}
                className="inline-flex items-center gap-2 rounded-full bg-[#112250] px-7 py-3 font-cinzel text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E0C58F] hover:bg-[#3C507D] shadow-md transition cursor-pointer"
              >
                <span>Continue to Chapter VI: Alma Mater</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* ================================================================
          CHAPTER 6: MEDICAL COLLEGE ALMA MATER (UPUMS Saifai • End Pin)
      ================================================================ */}
      {unlockedStep >= 6 && (
      <section
        id="campus"
        className="relative overflow-hidden bg-gradient-to-b from-[#EFE8DF] to-[#D9CBC2]/60 py-20 sm:py-28 px-5 sm:px-10 border-t border-[#E0C58F]/50"
      >
        <ClayGlassBackdrop variant="swan" />
        <div className="relative z-10 max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#112250] px-4 py-1.5 font-cinzel text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E0C58F]">
              <MapPin className="w-3.5 h-3.5" />
              <span>{BIRTHDAY_CONFIG.medicalCollege.badge}</span>
            </div>
            <h2 className="mt-4">
              <span className="font-cinzel text-2xl sm:text-4xl font-bold tracking-[0.04em] text-3d-royal block">
                {BIRTHDAY_CONFIG.medicalCollege.name}
              </span>
              <span className="font-script-flow text-4xl sm:text-6xl text-3d-script-rose leading-[1.2] inline-block mt-1">
                {BIRTHDAY_CONFIG.medicalCollege.shortName}
              </span>
            </h2>
            <p className="text-sm sm:text-base text-[#3C507D] mt-3 leading-relaxed">
              {BIRTHDAY_CONFIG.medicalCollege.summary}
            </p>
          </div>

          <div className="rounded-3xl bg-[#F5F0E9] border border-[#E0C58F] shadow-[0_22px_54px_rgba(17,34,80,0.1)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div>
                  <p className="font-mono-rx text-[10px] uppercase tracking-[0.2em] text-[#3C507D]">
                    {BIRTHDAY_CONFIG.medicalCollege.established}
                  </p>
                  <p className="text-xs sm:text-sm text-[#3C507D]/90 mt-1">
                    {BIRTHDAY_CONFIG.medicalCollege.formerName}
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-[#D9CBC2] p-4 space-y-2">
                  <p className="font-cinzel text-[10px] font-semibold uppercase tracking-[0.2em] text-[#3C507D]">
                    Location &amp; Coordinates
                  </p>
                  <p className="text-sm font-medium text-[#112250]">
                    {BIRTHDAY_CONFIG.medicalCollege.location}
                  </p>
                  <p className="font-mono-rx text-xs text-[#3C507D]">
                    {BIRTHDAY_CONFIG.medicalCollege.coordinatesDecimal} ({BIRTHDAY_CONFIG.medicalCollege.coordinatesDms})
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {BIRTHDAY_CONFIG.medicalCollege.highlights.map((h) => (
                    <div
                      key={h.label}
                      className="rounded-xl bg-white/80 border border-[#E0C58F]/50 px-3.5 py-2.5"
                    >
                      <p className="font-cinzel text-[9px] uppercase tracking-[0.18em] text-[#3C507D]">
                        {h.label}
                      </p>
                      <p className="font-mono-rx text-xs font-semibold text-[#112250] mt-0.5 break-all">
                        {h.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <a
                href={`https://www.google.com/maps?q=${BIRTHDAY_CONFIG.medicalCollege.lat},${BIRTHDAY_CONFIG.medicalCollege.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#112250] px-6 py-3 font-cinzel text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E0C58F] hover:bg-[#3C507D] shadow-md transition w-full sm:w-auto"
              >
                <MapPin className="w-4 h-4" />
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="lg:col-span-6 min-h-[260px] sm:min-h-[320px] bg-[#D9CBC2]/40">
              <iframe
                title="UPUMS Saifai Campus Map"
                src={`https://maps.google.com/maps?q=${BIRTHDAY_CONFIG.medicalCollege.lat},${BIRTHDAY_CONFIG.medicalCollege.lng}&z=15&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full min-h-[260px] sm:min-h-[320px] border-0"
              />
            </div>
          </div>

          <p className="mt-14 text-center font-cinzel text-[10px] uppercase tracking-[0.26em] text-[#3C507D]">
            December 26, 2026 • Made With Love for Divya Tiwari
          </p>
        </div>
      </section>
      )}

      {/* Lightbox */}
      {lightboxIdx !== null && memories[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#112250]/95 backdrop-blur-md p-4 pb-20 sm:p-8"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close photo"
            className="z-10 absolute top-4 right-4 sm:top-5 sm:right-5 rounded-full border border-[#E0C58F]/50 bg-[#112250] p-2.5 text-[#F5F0E9] hover:border-[#E0C58F] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((lightboxIdx - 1 + memories.length) % memories.length);
            }}
            aria-label="Previous photo"
            className="z-10 absolute bottom-5 left-6 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:left-8 rounded-full border border-[#E0C58F]/50 bg-[#112250] p-3 sm:p-2.5 text-[#F5F0E9] hover:border-[#E0C58F] cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div
            className="max-w-4xl max-h-[82vh] sm:max-h-[86vh] flex flex-col items-center text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={memories[lightboxIdx].src}
              alt={memories[lightboxIdx].caption}
              className="max-h-[64vh] sm:max-h-[76vh] max-w-full w-auto object-contain rounded-xl border-2 border-[#E0C58F]/60 shadow-2xl photo-bright"
            />
            <p className="font-serif-display text-xl sm:text-2xl font-semibold text-[#F5F0E9] mt-3 sm:mt-4">
              {memories[lightboxIdx].caption}
            </p>
            <p className="font-mono-rx text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#E0C58F] mt-1">
              {memories[lightboxIdx].subtitle} • {lightboxIdx + 1} / {memories.length}
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((lightboxIdx + 1) % memories.length);
            }}
            aria-label="Next photo"
            className="z-10 absolute bottom-5 right-6 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:right-8 rounded-full border border-[#E0C58F]/50 bg-[#112250] p-3 sm:p-2.5 text-[#F5F0E9] hover:border-[#E0C58F] cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
