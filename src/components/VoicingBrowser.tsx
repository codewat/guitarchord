import React, { useState } from 'react';
import { Check, Plus, RefreshCw, Sparkles } from 'lucide-react';
import { ChordDefinition, FretArray } from '../music/theory';
import { ChordVoicing, VoicingCategory } from '../music/voicings';
import { ChordDiagram } from './ChordDiagram';

export interface VoicingBrowserProps {
  chord: ChordDefinition;
  voicings: ChordVoicing[];
  selectedFrets: FretArray;
  displayMode: 'notes' | 'intervals';
  isSwapping: boolean;
  onSelectVoicing: (voicing: ChordVoicing) => void;
  onAddVoicingToSong: (voicing: ChordVoicing) => void;
}

type FilterTab = 'all' | VoicingCategory;

function fretsEqual(a: FretArray, b: FretArray): boolean {
  return a.every((v, i) => v === b[i]);
}

export const VoicingBrowser: React.FC<VoicingBrowserProps> = ({
  chord,
  voicings,
  selectedFrets,
  displayMode,
  isSwapping,
  onSelectVoicing,
  onAddVoicingToSong,
}) => {
  const [filter, setFilter] = useState<FilterTab>('all');

  const counts = {
    all: voicings.length,
    open: voicings.filter((v) => v.category === 'open').length,
    caged: voicings.filter((v) => v.category === 'caged').length,
    triad: voicings.filter((v) => v.category === 'triad').length,
  };

  const filtered =
    filter === 'all' ? voicings : voicings.filter((v) => v.category === filter);

  const tabs: { id: FilterTab; label: string; count: number }[] = [
    { id: 'all', label: 'All Shapes', count: counts.all },
    { id: 'open', label: 'Open', count: counts.open },
    { id: 'caged', label: 'Barre / CAGED', count: counts.caged },
    {
      id: 'triad',
      label: chord.tones.length === 3 ? '3-Note Triads' : '4-String Shapes',
      count: counts.triad,
    },
  ];

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#141720] p-4 sm:p-5 shadow-lg">
      {/* Header + Filter Pills */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-amber-400" />
          <h2 className="text-base font-bold text-white">
            Suggested {chord.symbol} Shapes
          </h2>
          <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs font-semibold text-slate-400">
            {filtered.length}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => {
            const active = filter === tab.id;
            const disabled = tab.id !== 'all' && tab.count === 0;
            return (
              <button
                key={tab.id}
                type="button"
                disabled={disabled}
                onClick={() => setFilter(tab.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-blue-500 text-white shadow-sm'
                    : disabled
                      ? 'bg-slate-900/50 text-slate-600 cursor-not-allowed'
                      : 'border border-slate-800 bg-[#0d0f14] text-slate-400 hover:border-slate-700 hover:text-slate-200 cursor-pointer'
                }`}
              >
                {tab.label}{' '}
                <span className={active ? 'text-blue-100' : 'text-slate-500'}>
                  ({tab.count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Horizontal / Responsive Card Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 py-8 text-center text-sm text-slate-500">
          No suggested shapes in this category. Try &ldquo;All Shapes&rdquo; or click notes on the
          fretboard above to craft your own!
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {filtered.map((voicing) => {
            const isSelected = fretsEqual(voicing.frets, selectedFrets);
            return (
              <div
                key={voicing.id}
                onClick={() => onSelectVoicing(voicing)}
                className={`group relative flex flex-col items-center rounded-xl border p-3 transition cursor-pointer ${
                  isSelected
                    ? 'border-blue-400 bg-blue-500/10 ring-1 ring-blue-400/40 shadow-lg shadow-blue-950/40'
                    : 'border-slate-800 bg-[#0f1219] hover:border-slate-600 hover:bg-[#151a26]'
                }`}
              >
                {/* Selected badge */}
                {isSelected && (
                  <div className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-white">
                    <Check className="h-3 w-3" />
                  </div>
                )}

                {/* Title */}
                <div className="w-full text-center">
                  <div className="truncate text-xs font-bold text-white pr-4 pl-4">
                    {voicing.label}
                  </div>
                  <div className="truncate text-[11px] text-slate-400">{voicing.subtitle}</div>
                </div>

                {/* Mini Diagram */}
                <div className="my-2">
                  <ChordDiagram
                    frets={voicing.frets}
                    chord={chord}
                    displayMode={displayMode}
                    size="sm"
                    showStringNames={false}
                  />
                </div>

                {/* Quick Add / Replace button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddVoicingToSong(voicing);
                  }}
                  className={`mt-auto flex w-full items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer ${
                    isSwapping
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500 hover:text-slate-950'
                      : 'bg-slate-800/90 text-slate-200 hover:bg-blue-500 hover:text-white'
                  }`}
                >
                  {isSwapping ? (
                    <>
                      <RefreshCw className="h-3 w-3" />
                      Replace in Song
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" />
                      Add to Song
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
