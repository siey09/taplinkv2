import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check } from 'lucide-react';
import { PersonalCardTheme } from '../types';

export interface PersonalThemeDefinition {
  id: PersonalCardTheme;
  label: string;
  descriptor: string;
  surfaceBg: string;
  surfaceBorder: string;
  auraGradient: string;
  avatarBg: string;
  inkPrimary: string;
  inkMuted: string;
  ctaBg: string;
  tileBg: string;
  paletteDots: [string, string, string];
  isDark?: boolean;
}

export const PERSONAL_THEME_OPTIONS: PersonalThemeDefinition[] = [
  {
    id: 'minimal',
    label: 'Minimal',
    descriptor: 'Crisp studio light',
    surfaceBg: '#FFFFFF',
    surfaceBorder: 'rgba(17, 17, 17, 0.10)',
    auraGradient:
      'radial-gradient(90% 80% at 50% 0%, rgba(229,229,234,0.65) 0%, rgba(255,255,255,0) 100%)',
    avatarBg: '#111111',
    inkPrimary: '#111111',
    inkMuted: '#A1A1AA',
    ctaBg: '#111111',
    tileBg: '#F4F4F6',
    paletteDots: ['#FFFFFF', '#E4E4E7', '#111111']
  },
  {
    id: 'obsidian',
    label: 'Obsidian',
    descriptor: 'Deep matte carbon',
    surfaceBg: '#111114',
    surfaceBorder: 'rgba(255, 255, 255, 0.14)',
    auraGradient:
      'radial-gradient(90% 80% at 50% 0%, rgba(255,255,255,0.14) 0%, rgba(17,17,20,0) 100%)',
    avatarBg: '#FFFFFF',
    inkPrimary: '#FFFFFF',
    inkMuted: '#71717A',
    ctaBg: '#FFFFFF',
    tileBg: 'rgba(255, 255, 255, 0.10)',
    paletteDots: ['#111114', '#27272A', '#FFFFFF'],
    isDark: true
  },
  {
    id: 'warm',
    label: 'Warm',
    descriptor: 'Soft linen stone',
    surfaceBg: '#FAF6F0',
    surfaceBorder: 'rgba(28, 25, 23, 0.11)',
    auraGradient:
      'radial-gradient(90% 80% at 50% 0%, rgba(214,186,150,0.34) 0%, rgba(250,246,240,0) 100%)',
    avatarBg: '#292524',
    inkPrimary: '#1C1917',
    inkMuted: '#A8A29E',
    ctaBg: '#1C1917',
    tileBg: '#EFE7DC',
    paletteDots: ['#FAF6F0', '#E7DCD0', '#1C1917']
  },
  {
    id: 'sage',
    label: 'Sage',
    descriptor: 'Botanical mineral',
    surfaceBg: '#F2F6F3',
    surfaceBorder: 'rgba(18, 32, 25, 0.11)',
    auraGradient:
      'radial-gradient(90% 80% at 50% 0%, rgba(134,197,156,0.32) 0%, rgba(242,246,243,0) 100%)',
    avatarBg: '#122019',
    inkPrimary: '#122019',
    inkMuted: '#6D8576',
    ctaBg: '#122019',
    tileBg: '#E1ECE4',
    paletteDots: ['#F2F6F3', '#CBE0D2', '#122019']
  },
  {
    id: 'cobalt',
    label: 'Cobalt',
    descriptor: 'Editorial studio blue',
    surfaceBg: '#F2F6FC',
    surfaceBorder: 'rgba(29, 78, 216, 0.14)',
    auraGradient:
      'radial-gradient(90% 80% at 50% 0%, rgba(96,165,250,0.32) 0%, rgba(242,246,252,0) 100%)',
    avatarBg: '#1D4ED8',
    inkPrimary: '#0F172A',
    inkMuted: '#64748B',
    ctaBg: '#1D4ED8',
    tileBg: '#E1ECFA',
    paletteDots: ['#F2F6FC', '#BFDBFE', '#1D4ED8']
  }
];

const springIndicator = {
  type: 'spring' as const,
  stiffness: 430,
  damping: 34,
  mass: 0.78
};

const smoothEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Miniature architectural representation of the actual Personal Card finish */
const MiniCardFinish: React.FC<{
  theme: PersonalThemeDefinition;
  size?: 'sm' | 'md' | 'lg';
  selected?: boolean;
}> = ({ theme, size = 'md', selected = false }) => {
  if (size === 'sm') {
    return (
      <span
        className="relative w-7 h-5 rounded-[6px] overflow-hidden shrink-0 flex flex-col items-center justify-center gap-[2px] transition-transform duration-200"
        style={{
          backgroundColor: theme.surfaceBg,
          boxShadow: `inset 0 0 0 1px ${theme.surfaceBorder}`
        }}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: theme.auraGradient }}
        />
        <span
          className="relative z-10 w-2 h-2 rounded-full"
          style={{ backgroundColor: theme.avatarBg }}
        />
        <span
          className="relative z-10 w-3.5 h-[2.5px] rounded-full"
          style={{ backgroundColor: theme.ctaBg }}
        />
      </span>
    );
  }

  if (size === 'md') {
    return (
      <span
        className={`relative w-12 h-9 rounded-[11px] overflow-hidden shrink-0 flex flex-col items-center justify-center px-2 gap-[3px] transition-transform duration-200 ${
          selected ? 'scale-[1.03]' : 'group-hover:scale-[1.04]'
        }`}
        style={{
          backgroundColor: theme.surfaceBg,
          boxShadow: `inset 0 0 0 1px ${theme.surfaceBorder}, 0 4px 10px -6px rgba(0,0,0,0.22)`
        }}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: theme.auraGradient }}
        />
        <span
          className="relative z-10 w-2.5 h-2.5 rounded-full"
          style={{ backgroundColor: theme.avatarBg }}
        />
        <span
          className="relative z-10 w-6 h-[2.5px] rounded-full opacity-85"
          style={{ backgroundColor: theme.inkPrimary }}
        />
        <span className="relative z-10 flex items-center gap-[2px] w-full justify-center">
          <span
            className="w-4 h-[3px] rounded-full"
            style={{ backgroundColor: theme.ctaBg }}
          />
          <span
            className="w-2.5 h-[3px] rounded-full"
            style={{ backgroundColor: theme.tileBg }}
          />
        </span>
      </span>
    );
  }

  return (
    <div
      className="relative w-full aspect-[4/3] rounded-[14px] overflow-hidden p-2.5 flex flex-col items-center justify-between transition-transform duration-200 group-hover:-translate-y-0.5"
      style={{
        backgroundColor: theme.surfaceBg,
        boxShadow: `inset 0 0 0 1px ${theme.surfaceBorder}, 0 8px 18px -12px rgba(0,0,0,0.22)`
      }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{ background: theme.auraGradient }}
      />

      {/* Mini Portrait + Name + Subtitle */}
      <div className="relative z-10 flex flex-col items-center gap-1 pt-0.5 w-full">
        <span
          className="w-5 h-5 rounded-full"
          style={{ backgroundColor: theme.avatarBg }}
        />
        <span
          className="w-10 h-[3px] rounded-full opacity-90"
          style={{ backgroundColor: theme.inkPrimary }}
        />
        <span
          className="w-7 h-[2px] rounded-full opacity-55"
          style={{ backgroundColor: theme.inkMuted }}
        />
      </div>

      {/* Mini Primary CTA + Bento Pair */}
      <div className="relative z-10 w-full space-y-1">
        <div
          className="w-full h-2.5 rounded-full"
          style={{ backgroundColor: theme.ctaBg }}
        />
        <div className="grid grid-cols-2 gap-1">
          <div
            className="h-2.5 rounded-[5px]"
            style={{ backgroundColor: theme.tileBg }}
          />
          <div
            className="h-2.5 rounded-[5px]"
            style={{ backgroundColor: theme.tileBg }}
          />
        </div>
      </div>
    </div>
  );
};

interface PersonalStylePickerProps {
  value: PersonalCardTheme;
  onChange: (theme: PersonalCardTheme) => void;
  variant: 'dock' | 'rail' | 'bar' | 'grid';
  layoutGroupId: string;
  darkStage?: boolean;
}

export const PersonalStylePicker: React.FC<PersonalStylePickerProps> = ({
  value,
  onChange,
  variant,
  layoutGroupId,
  darkStage = false
}) => {
  const activeTheme =
    PERSONAL_THEME_OPTIONS.find((opt) => opt.id === value) || PERSONAL_THEME_OPTIONS[0];

  /* ── Variant 0: Full-Stage Floating Frosted Glass Studio Dock ── */
  if (variant === 'dock') {
    return (
      <div
        role="radiogroup"
        aria-label="Personal card style"
        className={`inline-flex items-center gap-1 p-1.5 rounded-full max-w-full overflow-x-auto no-scrollbar backdrop-blur-xl transition-all duration-300 ${
          darkStage
            ? 'bg-white/[0.08] ring-1 ring-white/[0.12] shadow-[0_14px_34px_-14px_rgba(0,0,0,0.65)]'
            : 'bg-white/75 ring-1 ring-black/[0.065] shadow-[0_10px_28px_-14px_rgba(0,0,0,0.12)]'
        }`}
      >
        {PERSONAL_THEME_OPTIONS.map((themeOpt) => {
          const selected = value === themeOpt.id;
          return (
            <motion.button
              key={themeOpt.id}
              type="button"
              role="radio"
              aria-checked={selected}
              whileTap={{ scale: 0.96 }}
              onClick={() => onChange(themeOpt.id)}
              className={`relative shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[12px] font-medium cursor-pointer min-h-[40px] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 ${
                darkStage
                  ? 'focus-visible:ring-white'
                  : 'focus-visible:ring-[#111111]'
              }`}
            >
              {selected && (
                <motion.span
                  layoutId={`${layoutGroupId}-dock-active`}
                  transition={springIndicator}
                  className={`absolute inset-0 rounded-full ${
                    darkStage
                      ? 'bg-white shadow-[0_6px_18px_-6px_rgba(255,255,255,0.35)]'
                      : 'bg-[#111111] shadow-[0_6px_18px_-6px_rgba(17,17,17,0.4)]'
                  }`}
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-2">
                <MiniCardFinish theme={themeOpt} size="sm" selected={selected} />
                <span
                  className={`tracking-[-0.01em] transition-colors duration-150 ${
                    selected
                      ? darkStage
                        ? 'text-[#111111] font-semibold'
                        : 'text-white font-semibold'
                      : darkStage
                        ? 'text-white/70 hover:text-white'
                        : 'text-neutral-600 hover:text-[#111111]'
                  }`}
                >
                  {themeOpt.label}
                </span>
              </span>
            </motion.button>
          );
        })}
      </div>
    );
  }

  /* ── Variant 1: Desktop Preview Studio Rail (Borderless Minimalist Rows) ── */
  if (variant === 'rail') {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="text-[12px] font-medium text-neutral-500">Card style</span>
          <div className="h-4 overflow-hidden flex items-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={activeTheme.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: smoothEase }}
                className="text-[12px] font-medium text-[#111111]"
              >
                {activeTheme.label}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        <div
          role="radiogroup"
          aria-label="Personal card style"
          className="space-y-0.5"
        >
          {PERSONAL_THEME_OPTIONS.map((themeOpt) => {
            const selected = value === themeOpt.id;
            return (
              <motion.button
                key={themeOpt.id}
                type="button"
                role="radio"
                aria-checked={selected}
                whileTap={{ scale: 0.985 }}
                onClick={() => onChange(themeOpt.id)}
                className="relative w-full flex items-center gap-3 px-2.5 py-2 rounded-2xl text-left cursor-pointer group min-h-[50px] hover:bg-black/[0.025] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
              >
                {selected && (
                  <motion.span
                    layoutId={`${layoutGroupId}-rail-active`}
                    transition={springIndicator}
                    className="absolute inset-0 bg-[#F3F3F5] rounded-2xl ring-1 ring-black/[0.055]"
                  />
                )}

                <div className="relative z-10 flex items-center gap-3 w-full min-w-0">
                  <MiniCardFinish theme={themeOpt} size="md" selected={selected} />

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-[12.5px] font-medium tracking-[-0.01em] truncate transition-colors duration-150 ${
                        selected
                          ? 'text-[#111111] font-semibold'
                          : 'text-neutral-600 group-hover:text-[#111111]'
                      }`}
                    >
                      {themeOpt.label}
                    </p>
                    <p className="text-[11px] text-neutral-400 truncate leading-snug">
                      {themeOpt.descriptor}
                    </p>
                  </div>

                  {/* Right Indicator: Color Triad when idle, Crisp Check when selected */}
                  <div className="shrink-0 flex items-center justify-end w-9">
                    <AnimatePresence mode="wait" initial={false}>
                      {selected ? (
                        <motion.span
                          key="selected-check"
                          initial={{ opacity: 0, scale: 0.65 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.65 }}
                          transition={{ duration: 0.16, ease: smoothEase }}
                          className="w-5 h-5 rounded-full bg-[#111111] text-white flex items-center justify-center"
                        >
                          <Check className="w-3 h-3" strokeWidth={2.5} />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="palette-triad"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.14 }}
                          className="flex items-center -space-x-1 opacity-75 group-hover:opacity-100 transition-opacity"
                        >
                          {themeOpt.paletteDots.map((hex, i) => (
                            <span
                              key={`${themeOpt.id}-dot-${i}`}
                              className="w-2.5 h-2.5 rounded-full ring-1 ring-black/15"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  /* ── Variant 2: Mobile Compact Horizontal Segmented Bar ── */
  if (variant === 'bar') {
    return (
      <div
        role="radiogroup"
        aria-label="Personal card style"
        className="flex items-center gap-1.5 overflow-x-auto p-1.5 bg-white/90 ring-1 ring-black/[0.06] rounded-[20px] shadow-[0_2px_10px_-6px_rgba(0,0,0,0.08)]"
      >
        {PERSONAL_THEME_OPTIONS.map((themeOpt) => {
          const selected = value === themeOpt.id;
          return (
            <motion.button
              key={themeOpt.id}
              type="button"
              role="radio"
              aria-checked={selected}
              whileTap={{ scale: 0.96 }}
              onClick={() => onChange(themeOpt.id)}
              className="relative shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-[14px] text-xs font-medium cursor-pointer min-h-[44px] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
            >
              {selected && (
                <motion.span
                  layoutId={`${layoutGroupId}-bar-active`}
                  transition={springIndicator}
                  className="absolute inset-0 bg-[#111111] rounded-[14px] shadow-[0_6px_16px_-8px_rgba(17,17,17,0.5)]"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-2">
                <MiniCardFinish theme={themeOpt} size="sm" selected={selected} />
                <span
                  className={`transition-colors duration-150 ${
                    selected ? 'text-white' : 'text-neutral-600'
                  }`}
                >
                  {themeOpt.label}
                </span>
              </span>
            </motion.button>
          );
        })}
      </div>
    );
  }

  /* ── Variant 3: Wide Profile Editor Miniature Card Gallery Grid ── */
  return (
    <div
      role="radiogroup"
      aria-label="Personal card style"
      className="grid grid-cols-2 sm:grid-cols-5 gap-2.5"
    >
      {PERSONAL_THEME_OPTIONS.map((themeOpt) => {
        const selected = value === themeOpt.id;
        return (
          <motion.button
            key={themeOpt.id}
            type="button"
            role="radio"
            aria-checked={selected}
            whileTap={{ scale: 0.97 }}
            onClick={() => onChange(themeOpt.id)}
            className="relative p-2 rounded-[20px] text-left cursor-pointer group transition-colors duration-150 bg-[#F7F7F9] hover:bg-[#F2F2F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
          >
            {selected && (
              <motion.span
                layoutId={`${layoutGroupId}-grid-active`}
                transition={springIndicator}
                className="absolute inset-0 rounded-[20px] bg-white ring-2 ring-[#111111] shadow-[0_10px_24px_-12px_rgba(0,0,0,0.18)]"
              />
            )}

            <div className="relative z-10 space-y-2">
              <MiniCardFinish theme={themeOpt} size="lg" selected={selected} />

              <div className="flex items-center justify-between gap-1 px-0.5">
                <span
                  className={`text-[11.5px] font-semibold tracking-[-0.01em] truncate transition-colors ${
                    selected ? 'text-[#111111]' : 'text-neutral-600 group-hover:text-[#111111]'
                  }`}
                >
                  {themeOpt.label}
                </span>

                <AnimatePresence mode="wait" initial={false}>
                  {selected ? (
                    <motion.span
                      key="grid-check"
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.6 }}
                      transition={{ duration: 0.15, ease: smoothEase }}
                      className="w-4 h-4 rounded-full bg-[#111111] text-white flex items-center justify-center shrink-0"
                    >
                      <Check className="w-2.5 h-2.5" strokeWidth={2.6} />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="grid-dots"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.14 }}
                      className="flex items-center -space-x-1 shrink-0"
                    >
                      {themeOpt.paletteDots.slice(0, 2).map((hex, i) => (
                        <span
                          key={`${themeOpt.id}-gdot-${i}`}
                          className="w-2.5 h-2.5 rounded-full ring-1 ring-black/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
};
