import React from 'react';
import {
  CHORD_QUALITIES,
  ChordDefinition,
  ChordQualityId,
  ROLE_COLORS,
  ROOT_OPTIONS,
} from '../music/theory';

export interface ChordSelectorProps {
  rootPc: number;
  qualityId: ChordQualityId;
  chord: ChordDefinition;
  displayMode: 'notes' | 'intervals';
  allowAllNotes: boolean;
  onSelectRoot: (pc: number) => void;
  onSelectQuality: (q: ChordQualityId) => void;
  onChangeDisplayMode: (mode: 'notes' | 'intervals') => void;
  onToggleAllowAllNotes: () => void;
}

export const ChordSelector: React.FC<ChordSelectorProps> = ({
  rootPc,
  qualityId,
  chord,
  displayMode,
  allowAllNotes,
  onSelectRoot,
  onSelectQuality,
  onChangeDisplayMode,
  onToggleAllowAllNotes,
}) => {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#141720] p-4 sm:p-5 shadow-lg">
      {/* Top row: Selected Chord Headline + Color Legend + View toggles */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-baseline gap-2.5">
            <span className="text-3xl font-extrabold tracking-tight text-white">
              {chord.symbol}
            </span>
            <span className="text-sm font-medium text-slate-400">{chord.fullName}</span>
          </div>

          <div className="h-5 w-px bg-slate-800 hidden sm:block" />

          {/* Color-Coded Note Legend */}
          <div className="flex flex-wrap items-center gap-2">
            {chord.tones.map((tone) => {
              const color = ROLE_COLORS[tone.role];
              return (
                <div
                  key={`${tone.pc}-${tone.intervalLabel}`}
                  className={`flex items-center gap-2 rounded-full border ${color.border}/50 ${color.bgSoft} px-3 py-1`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full ${color.bg} shadow-sm`} />
                  <span className="text-sm font-bold text-white">{tone.noteName}</span>
                  <span className={`text-xs font-medium ${color.text}`}>
                    {tone.degreeName} ({tone.intervalLabel})
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Display toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-800 bg-[#0d0f14] p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => onChangeDisplayMode('notes')}
              className={`rounded-md px-2.5 py-1.5 transition cursor-pointer ${
                displayMode === 'notes'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Notes ({chord.tones.map((t) => t.noteName).join(', ')})
            </button>
            <button
              type="button"
              onClick={() => onChangeDisplayMode('intervals')}
              className={`rounded-md px-2.5 py-1.5 transition cursor-pointer ${
                displayMode === 'intervals'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Intervals ({chord.tones.map((t) => t.intervalLabel).join(', ')})
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleAllowAllNotes}
            title="Allow clicking frets outside the chord tones to add color notes or passing bass notes"
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              allowAllNotes
                ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-300'
                : 'border-slate-800 bg-[#0d0f14] text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            {allowAllNotes ? 'Free Fret Click: ON' : 'Chord Notes Only'}
          </button>
        </div>
      </div>

      {/* Divider */}
      <div className="my-4 h-px bg-slate-800/80" />

      {/* Root & Quality Pickers */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        {/* Root Note Picker */}
        <div className="lg:col-span-6">
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Root Note
          </div>
          <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
            {ROOT_OPTIONS.map((r) => {
              const active = r.pc === rootPc;
              return (
                <button
                  key={r.name}
                  type="button"
                  onClick={() => onSelectRoot(r.pc)}
                  className={`h-9 rounded-lg text-sm font-bold transition cursor-pointer ${
                    active
                      ? 'bg-blue-500 text-white shadow-md shadow-blue-500/25 ring-1 ring-blue-300'
                      : 'border border-slate-800 bg-[#0d0f14] text-slate-300 hover:border-slate-600 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  {r.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Chord Quality Picker */}
        <div className="lg:col-span-6">
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Chord Type
          </div>
          <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
            {CHORD_QUALITIES.map((q) => {
              const active = q.id === qualityId;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => onSelectQuality(q.id)}
                  className={`h-9 rounded-lg px-1 text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/25 ring-1 ring-emerald-300'
                      : 'border border-slate-800 bg-[#0d0f14] text-slate-300 hover:border-slate-600 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  {q.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
