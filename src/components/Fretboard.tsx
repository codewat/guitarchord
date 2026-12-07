import React from 'react';
import {
  ChordDefinition,
  FretArray,
  MAX_FRET,
  ROLE_COLORS,
  STRING_NAMES,
  findToneInChord,
  getNoteAtPosition,
  getNoteNameGeneric,
} from '../music/theory';

export interface FretboardProps {
  chord: ChordDefinition;
  selectedFrets: FretArray;
  onTogglePosition: (stringIndex: number, fret: number) => void;
  onMuteString: (stringIndex: number) => void;
  displayMode: 'notes' | 'intervals';
  allowAllNotes: boolean;
}

const SINGLE_INLAYS = new Set([3, 5, 7, 9, 15]);
const DOUBLE_INLAYS = new Set([12]);

// Visual order top-to-bottom: High e (5) -> Low E (0)
const VISUAL_STRINGS = [5, 4, 3, 2, 1, 0];

// Realistic subtle horizontal fret spacing ratios (slightly wider near nut)
const FRET_WEIGHTS = [
  1.15, 1.12, 1.09, 1.06, 1.03, 1.0, 0.97, 0.95, 0.92, 0.9, 0.88, 0.86, 0.84, 0.82, 0.8,
];

export const Fretboard: React.FC<FretboardProps> = ({
  chord,
  selectedFrets,
  onTogglePosition,
  onMuteString,
  displayMode,
  allowAllNotes,
}) => {
  // Compute active hand-position span to subtly highlight on fretboard
  const nonZeroSelected = selectedFrets.filter((f): f is number => f !== null && f > 0);
  const minSel = nonZeroSelected.length > 0 ? Math.min(...nonZeroSelected) : null;
  const maxSel = nonZeroSelected.length > 0 ? Math.max(...nonZeroSelected) : null;

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="min-w-[880px] select-none">
        {/* Main fretboard frame */}
        <div className="flex items-stretch rounded-xl border border-slate-800 bg-[#151822] p-3 shadow-2xl">
          {/* Left control column: String label + Mute toggle + Open (Fret 0) */}
          <div className="flex flex-col justify-between pr-2">
            {VISUAL_STRINGS.map((s) => {
              const selectedFret = selectedFrets[s];
              const isMuted = selectedFret === null;
              const openPc = getNoteAtPosition(s, 0);
              const openTone = findToneInChord(chord, openPc);
              const isOpenSelected = selectedFret === 0;
              const canClickOpen = Boolean(openTone) || allowAllNotes || isOpenSelected;
              const openLabel =
                displayMode === 'intervals' && openTone
                  ? openTone.intervalLabel
                  : openTone
                    ? openTone.noteName
                    : getNoteNameGeneric(openPc, chord.root.preferFlats);

              const roleColor = openTone ? ROLE_COLORS[openTone.role] : null;

              return (
                <div key={`ctrl-${s}`} className="flex h-11 items-center gap-1.5">
                  {/* String name & quick mute button */}
                  <button
                    type="button"
                    onClick={() => onMuteString(s)}
                    title={isMuted ? `${STRING_NAMES[s]} string muted` : `Mute ${STRING_NAMES[s]} string`}
                    className={`flex h-7 w-10 items-center justify-center gap-1 rounded-md border text-xs font-mono font-bold transition ${
                      isMuted
                        ? 'border-slate-700/80 bg-slate-900 text-slate-500 hover:border-slate-600'
                        : 'border-slate-600 bg-slate-800 text-slate-200 hover:border-red-400/60 hover:text-red-300'
                    }`}
                  >
                    <span>{STRING_NAMES[s]}</span>
                    {isMuted && <span className="text-[10px] text-slate-500">×</span>}
                  </button>

                  {/* Fret 0 (Open String) clickable pill */}
                  <button
                    type="button"
                    disabled={!canClickOpen}
                    onClick={() => canClickOpen && onTogglePosition(s, 0)}
                    title={`Open ${STRING_NAMES[s]} (${openLabel})`}
                    className={`relative flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all ${
                      isOpenSelected
                        ? roleColor
                          ? `${roleColor.bg} text-white ring-2 ring-white shadow-lg scale-105`
                          : 'bg-slate-500 text-white ring-2 ring-white shadow-lg scale-105'
                        : openTone && roleColor
                          ? `${roleColor.bgSoft} ${roleColor.text} border ${roleColor.border} hover:scale-110 hover:brightness-125 cursor-pointer`
                          : allowAllNotes
                            ? 'border border-dashed border-slate-700 text-slate-500 hover:border-slate-400 hover:text-slate-200 cursor-pointer'
                            : 'text-slate-700 cursor-default'
                    }`}
                  >
                    {openTone || isOpenSelected || allowAllNotes ? openLabel : '·'}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Nut */}
          <div className="w-2 shrink-0 rounded-sm bg-gradient-to-b from-[#f1e7d5] via-[#dfd2bc] to-[#c9b89c] shadow-md" />

          {/* Frets 1..15 */}
          <div className="fretboard-wood relative flex flex-1 overflow-hidden rounded-r-lg border-y border-r border-[#433024]">
            {Array.from({ length: MAX_FRET }).map((_, idx) => {
              const fret = idx + 1;
              const isInActiveSpan =
                minSel !== null && maxSel !== null && fret >= minSel && fret <= maxSel;

              return (
                <div
                  key={`fret-col-${fret}`}
                  style={{ flex: FRET_WEIGHTS[idx] ?? 1 }}
                  className={`relative flex flex-col justify-between border-r-2 border-[#7b756f]/70 transition-colors ${
                    isInActiveSpan ? 'bg-blue-400/[0.07]' : ''
                  }`}
                >
                  {/* Fretboard pearloid inlay dots */}
                  {SINGLE_INLAYS.has(fret) && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div className="h-3.5 w-3.5 rounded-full bg-[#e6dccb]/25 shadow-inner" />
                    </div>
                  )}
                  {DOUBLE_INLAYS.has(fret) && (
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-around py-6">
                      <div className="h-3.5 w-3.5 rounded-full bg-[#e6dccb]/30 shadow-inner" />
                      <div className="h-3.5 w-3.5 rounded-full bg-[#e6dccb]/30 shadow-inner" />
                    </div>
                  )}

                  {/* 6 string slots inside this fret */}
                  {VISUAL_STRINGS.map((s) => {
                    const pc = getNoteAtPosition(s, fret);
                    const tone = findToneInChord(chord, pc);
                    const isSelected = selectedFrets[s] === fret;
                    const isStringMuted = selectedFrets[s] === null;
                    const canClick = Boolean(tone) || allowAllNotes || isSelected;
                    const roleColor = tone ? ROLE_COLORS[tone.role] : null;
                    const noteLabel =
                      displayMode === 'intervals' && tone
                        ? tone.intervalLabel
                        : tone
                          ? tone.noteName
                          : getNoteNameGeneric(pc, chord.root.preferFlats);

                    // Progressive string thickness (low E = 3px, high e = 1px)
                    const stringHeightPx = 1 + (5 - s) * 0.4;

                    return (
                      <div
                        key={`cell-${s}-${fret}`}
                        className="relative flex h-11 items-center justify-center"
                      >
                        {/* Horizontal guitar string line */}
                        <div
                          style={{ height: `${stringHeightPx}px` }}
                          className={`pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 ${
                            isStringMuted
                              ? 'bg-gradient-to-b from-slate-500/35 to-slate-700/35'
                              : 'bg-gradient-to-b from-[#d6cfc4]/80 to-[#8d8478]/80'
                          }`}
                        />

                        {/* Interactive note button */}
                        <button
                          type="button"
                          disabled={!canClick}
                          onClick={() => canClick && onTogglePosition(s, fret)}
                          title={`${STRING_NAMES[s]} string, fret ${fret} — ${noteLabel}${
                            tone ? ` (${tone.degreeName})` : ''
                          }`}
                          className={`group relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all duration-150 ${
                            isSelected
                              ? roleColor
                                ? `${roleColor.bg} text-white ring-2 ring-white shadow-[0_0_16px_rgba(255,255,255,0.35)] scale-110 cursor-pointer`
                                : 'bg-slate-500 text-white ring-2 ring-white shadow-lg scale-110 cursor-pointer'
                              : tone && roleColor
                                ? `${roleColor.bgSoft} ${roleColor.text} border-[1.5px] ${roleColor.border} backdrop-blur-[2px] hover:scale-110 hover:bg-opacity-90 hover:brightness-125 cursor-pointer`
                                : allowAllNotes
                                  ? 'text-transparent hover:bg-slate-700/80 hover:text-slate-200 hover:border hover:border-slate-500 cursor-pointer'
                                  : 'pointer-events-none opacity-0'
                          }`}
                        >
                          <span className="leading-none">{noteLabel}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Fret numbers row */}
        <div className="mt-1.5 flex items-center px-3">
          {/* Spacer matching left control column + nut */}
          <div className="flex w-[86px] shrink-0 items-center justify-end pr-2 text-[11px] font-mono text-slate-500">
            Open
          </div>
          <div className="flex flex-1">
            {Array.from({ length: MAX_FRET }).map((_, idx) => {
              const fret = idx + 1;
              const isMarked = SINGLE_INLAYS.has(fret) || DOUBLE_INLAYS.has(fret);
              return (
                <div
                  key={`fnum-${fret}`}
                  style={{ flex: FRET_WEIGHTS[idx] ?? 1 }}
                  className={`text-center font-mono text-[11px] ${
                    isMarked ? 'font-bold text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {fret}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
