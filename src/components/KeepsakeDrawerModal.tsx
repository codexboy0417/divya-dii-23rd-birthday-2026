import React, { useState } from 'react';
import {
  X,
  Mail,
  Stethoscope,
  Gift,
  Sparkles,
  GraduationCap,
  Award,
  Heart,
} from 'lucide-react';
import { BIRTHDAY_CONFIG, WishItem } from '../data/birthdayConfig';

export type KeepsakeTab = 'letter' | 'rx' | 'santa' | 'wishes';

interface KeepsakeDrawerModalProps {
  open: boolean;
  activeTab: KeepsakeTab;
  onTabChange: (tab: KeepsakeTab) => void;
  onClose: () => void;
  onTriggerSantaFlyby?: () => void;
}

export const KeepsakeDrawerModal: React.FC<KeepsakeDrawerModalProps> = ({
  open,
  activeTab,
  onTabChange,
  onClose,
  onTriggerSantaFlyby,
}) => {
  const [revealedWishes, setRevealedWishes] = useState<Set<number>>(new Set([1, 2, 23]));
  const [wishFilter, setWishFilter] = useState<'All' | WishItem['category']>('All');

  if (!open) return null;

  const toggleWish = (id: number) => {
    setRevealedWishes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const revealAllWishes = () => {
    setRevealedWishes(new Set(BIRTHDAY_CONFIG.wishes23.map((w) => w.id)));
  };

  const filteredWishes =
    wishFilter === 'All'
      ? BIRTHDAY_CONFIG.wishes23
      : BIRTHDAY_CONFIG.wishes23.filter((w) => w.category === wishFilter);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060810]/82 backdrop-blur-xl p-3 sm:p-6">
      <div className="relative w-full max-w-4xl max-h-[90vh] glass-luxury rounded-3xl flex flex-col overflow-hidden">
        {/* Top Modal Header + Tab Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-4 border-b border-[#E8C476]/20">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {(
              [
                { id: 'letter', label: 'Brother’s Note', icon: Mail },
                { id: 'rx', label: 'Dr. Divya Rx ’26', icon: Stethoscope },
                { id: 'santa', label: 'Santa’s Dec 26 Gift', icon: Gift },
                { id: 'wishes', label: '23 Wishes', icon: Sparkles },
              ] as Array<{
                id: KeepsakeTab;
                label: string;
                icon: React.ComponentType<{ className?: string }>;
              }>
            ).map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onTabChange(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#E8C476] to-[#C99E4C] text-[#080B14] font-semibold shadow-[0_6px_18px_rgba(232,196,118,0.28)]'
                      : 'border border-[#E8C476]/20 bg-[#FAF5EE]/5 text-[#E5D2B8]/80 hover:text-[#FAF5EE]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl border border-[#E8C476]/25 text-[#E5D2B8] hover:text-[#FAF5EE] hover:bg-[#FAF5EE]/10 transition cursor-pointer"
            aria-label="Close Keepsakes"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Tab Content */}
        <div className="flex-1 overflow-y-auto custom-scroll p-5 sm:p-8">
          {/* TAB 1: BROTHER'S HEARTFELT NOTE */}
          {activeTab === 'letter' && (
            <div className="relative mx-auto max-w-2xl rounded-3xl bg-gradient-to-b from-[#FAF5EE] to-[#F1E5D4] text-[#1D1714] p-7 sm:p-11 shadow-[0_24px_60px_rgba(0,0,0,0.45)] border border-[#E8C476]/60">
              {/* Wax Seal Emblem */}
              <div className="flex items-center justify-between border-b border-[#8F6A26]/20 pb-5 mb-6">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.26em] text-[#8F6A26] font-semibold">
                    Keepsake Letter • {BIRTHDAY_CONFIG.dateLabel}
                  </p>
                  <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#18120E] mt-1">
                    {BIRTHDAY_CONFIG.brotherLetter.salutation}
                  </h2>
                </div>
                <div className="shrink-0 w-14 h-14 rounded-full bg-gradient-to-br from-[#B52B44] to-[#781629] border-2 border-[#E8C476] shadow-lg flex flex-col items-center justify-center text-[#FAF5EE]">
                  <span className="font-serif-display text-lg font-bold leading-none">23</span>
                  <span className="text-[8px] tracking-widest uppercase">Dec 26</span>
                </div>
              </div>

              <div className="space-y-4 text-[15px] sm:text-base leading-[1.78] text-[#2B221D] font-normal">
                {BIRTHDAY_CONFIG.brotherLetter.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-[#8F6A26]/20 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-sm text-[#5E4A3A]">
                    {BIRTHDAY_CONFIG.brotherLetter.closing}
                  </p>
                  <p className="font-handwriting text-3xl text-[#8F1D32] font-semibold mt-1">
                    {BIRTHDAY_CONFIG.brotherSignature}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1E4D45]/10 border border-[#1E4D45]/25 text-[#1E4D45] text-xs font-medium">
                  <Heart className="w-3.5 h-3.5 fill-current" />
                  <span>For {BIRTHDAY_CONFIG.recipientFullName}</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MEDICAL GRADUATION TRIBUTE & RX PRESCRIPTION */}
          {activeTab === 'rx' && (
            <div className="space-y-6">
              {/* Graduation Hero Card */}
              <div className="rounded-3xl border border-[#2E7A6A]/45 bg-gradient-to-br from-[#102624] via-[#0E1A22] to-[#0B101D] p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2 max-w-xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2E7A6A]/25 border border-[#5EC7AF]/30 text-[#9BE8D4] text-[11px] font-semibold tracking-[0.18em] uppercase">
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>{BIRTHDAY_CONFIG.graduationTribute.badge}</span>
                    </div>
                    <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#FAF5EE]">
                      {BIRTHDAY_CONFIG.graduationTribute.headline}
                    </h2>
                    <p className="text-sm text-[#D6E8E3]/80 leading-relaxed">
                      {BIRTHDAY_CONFIG.graduationTribute.summary}
                    </p>
                  </div>

                  <div className="px-4 py-3 rounded-2xl border border-[#E8C476]/30 bg-[#E8C476]/10 text-right">
                    <p className="font-mono-rx text-[10px] text-[#E8C476] uppercase tracking-wider">
                      Prescription ID
                    </p>
                    <p className="font-mono-rx text-base font-semibold text-[#FAF5EE]">
                      {BIRTHDAY_CONFIG.rxPrescription.rxNumber}
                    </p>
                  </div>
                </div>

                {/* Live Gold ECG Bar */}
                <div className="my-5 h-10 w-full rounded-xl bg-[#071014]/70 border border-[#2E7A6A]/30 px-4 flex items-center justify-between gap-4 overflow-hidden">
                  <span className="font-mono-rx text-[11px] text-[#8CE2CC] shrink-0">
                    SINUS RHYTHM • PRIDE: 100%
                  </span>
                  <svg viewBox="0 0 360 40" className="h-7 flex-1 max-w-sm">
                    <path
                      d="M 0 22 L 75 22 L 88 15 L 98 25 L 110 4 L 122 36 L 134 18 L 145 22 L 245 22 L 258 15 L 268 25 L 280 4 L 292 36 L 304 18 L 315 22 L 360 22"
                      fill="none"
                      stroke="#E8C476"
                      strokeWidth="2"
                      className="animate-ecg"
                    />
                  </svg>
                </div>

                {/* Milestone Stat Pills */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {BIRTHDAY_CONFIG.graduationTribute.milestones.map((m) => (
                    <div
                      key={m.label}
                      className="rounded-2xl bg-[#FAF5EE]/[0.04] border border-[#E8C476]/20 p-3.5"
                    >
                      <p className="text-[10px] uppercase tracking-wider text-[#E8C476]/80">
                        {m.label}
                      </p>
                      <p className="text-sm font-semibold text-[#FAF5EE] mt-1">{m.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Official Birthday Rx Pad */}
              <div className="rounded-3xl bg-[#FAF5EE] text-[#1A1613] p-6 sm:p-8 border-2 border-[#C99E4C]/60 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-[#8F6A26]/25">
                  <div>
                    <p className="font-mono-rx text-[11px] uppercase tracking-widest text-[#1E4D45] font-semibold">
                      {BIRTHDAY_CONFIG.rxPrescription.clinicName}
                    </p>
                    <p className="font-serif-display text-2xl font-bold text-[#14100D]">
                      Patient: {BIRTHDAY_CONFIG.rxPrescription.patientName}
                    </p>
                  </div>
                  <div className="font-mono-rx text-xs text-[#6B543F]">
                    DATE: {BIRTHDAY_CONFIG.rxPrescription.dateIssued}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {BIRTHDAY_CONFIG.rxPrescription.items.map((item) => (
                    <div
                      key={item.code}
                      className="rounded-2xl bg-[#F3EADF] border border-[#C99E4C]/35 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-rx text-xs font-bold text-[#9E243B]">
                          {item.code}
                        </span>
                        <span className="font-mono-rx text-[10px] px-2 py-0.5 rounded-full bg-[#1E4D45]/12 text-[#1E4D45] font-medium">
                          {item.dosage}
                        </span>
                      </div>
                      <h3 className="font-serif-display text-xl font-bold text-[#181310]">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#4A3B30] leading-relaxed">
                        {item.directions}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SANTA'S DEC 26 SPECIAL DELIVERY */}
          {activeTab === 'santa' && (
            <div className="mx-auto max-w-2xl rounded-3xl border border-[#C4344B]/45 bg-gradient-to-br from-[#2B0E17] via-[#170C18] to-[#0B0F1E] p-7 sm:p-10 text-center space-y-5 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-[#C4344B] to-[#8A1B2E] border border-[#E8C476]/60 flex items-center justify-center text-[#FFF3D6] shadow-[0_0_28px_rgba(196,52,75,0.45)]">
                <Gift className="w-8 h-8" />
              </div>

              <p className="font-mono-rx text-[11px] uppercase tracking-[0.24em] text-[#E8C476]">
                {BIRTHDAY_CONFIG.santaNote.tag}
              </p>

              <h2 className="font-serif-display text-3xl sm:text-5xl font-semibold text-[#FAF5EE]">
                {BIRTHDAY_CONFIG.santaNote.title}
              </h2>

              <p className="text-sm sm:text-base text-[#F3E7D8]/85 leading-relaxed max-w-xl mx-auto">
                {BIRTHDAY_CONFIG.santaNote.message}
              </p>

              <div className="inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-[#E8C476]/15 border border-[#E8C476]/40 text-[#E8C476] text-xs sm:text-sm font-semibold">
                <Award className="w-4 h-4 shrink-0" />
                <span>{BIRTHDAY_CONFIG.santaNote.giftBadge}</span>
              </div>

              <p className="font-handwriting text-2xl text-[#E6B8B8] pt-2">
                — Signed with sleigh bells & stardust, Santa & Your Little Brother
              </p>

              {onTriggerSantaFlyby && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      onTriggerSantaFlyby();
                      onClose();
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#E8C476] to-[#C99E4C] text-[#090C14] text-xs font-semibold hover:brightness-110 transition cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Watch Santa’s Sleigh Fly Across the Sky</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: 23 BIRTHDAY WISHES INTERACTIVE GRID */}
          {activeTab === 'wishes' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#FAF5EE]">
                    23 Wishes for Your 23rd Year
                  </h2>
                  <p className="text-xs text-[#E5D2B8]/70">
                    Tap any golden capsule to unwrap a wish ({revealedWishes.size}/23 opened)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(
                    ['All', 'Sisterhood', 'Future Doctor', 'Winter Magic', 'Dreams'] as const
                  ).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setWishFilter(cat)}
                      className={`px-3 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
                        wishFilter === cat
                          ? 'bg-[#E8C476] text-[#080B14]'
                          : 'border border-[#E8C476]/20 text-[#E5D2B8]/75 hover:text-[#FAF5EE]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={revealAllWishes}
                    className="px-3 py-1 rounded-full border border-[#E8C476]/40 bg-[#E8C476]/15 text-[#E8C476] text-[11px] font-semibold hover:bg-[#E8C476]/25 transition cursor-pointer"
                  >
                    Reveal All
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredWishes.map((w) => {
                  const isOpen = revealedWishes.has(w.id);
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => toggleWish(w.id)}
                      className={`text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                        isOpen
                          ? 'border-[#E8C476]/45 bg-gradient-to-br from-[#171F37] to-[#0D1221]'
                          : 'border-[#E8C476]/20 bg-[#FAF5EE]/[0.03] hover:border-[#E8C476]/45 hover:bg-[#FAF5EE]/[0.06]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono-rx text-xs font-semibold text-[#E8C476]">
                          #{String(w.id).padStart(2, '0')}
                        </span>
                        <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FAF5EE]/10 text-[#E5D2B8]/80">
                          {w.category}
                        </span>
                      </div>

                      {isOpen ? (
                        <>
                          <h3 className="font-serif-display text-lg font-semibold text-[#FAF5EE] mb-1">
                            {w.title}
                          </h3>
                          <p className="text-xs text-[#E5D2B8]/80 leading-relaxed">
                            {w.message}
                          </p>
                        </>
                      ) : (
                        <div className="py-2 flex items-center gap-2 text-xs text-[#E5D2B8]/60">
                          <Sparkles className="w-3.5 h-3.5 text-[#E8C476]" />
                          <span>Tap to unwrap wish #{w.id}</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
