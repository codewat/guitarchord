import React from 'react';
import { CheckCircle2, Eraser, Plus, RefreshCw, AlertCircle, X } from 'lucide-react';
import {
  ChordDefinition,
  FretArray,
  ROLE_COLORS,
  analyzeShape,
} from '../music/theory';
import { ChordDiagram } from './ChordDiagram';

export interface ShapeInspectorProps {
  chord: ChordDefinition;
  selectedFrets: FretArray;
  shapeLabel: string;
  displayMode: 'notes' | 'intervals';
  activeSongTitle: string;
  swappingItemLabel: string | null;
  onChangeShapeLabel: (val: string) => void;
  onClearShape: () => void;
  onSaveToSong: () => void;
  onCancelSwap: () => void;
}

export const ShapeInspector: React.FC<ShapeInspectorProps> = ({
  chord,
  selectedFrets,
  shapeLabel,
  displayMode,
  activeSongTitle,
  swappingItemLabel,
  onChangeShapeLabel,
  onClearShape,
  onSaveToSong,
  onCancelSwap,
}) => {
  const analysis = analyzeShape(selectedFrets, chord);
  const canSave = analysis.activeStrings >= 2;
  const tabString = selectedFrets.map((f) => (f === null ? 'x' : f)).join(' ');

  return (
    <div className="flex flex-col rounded-2xl border border-slate-800 bg-[#141720] p-4 sm:p-5 shadow-lg">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-white">Selected Shape</h2>
          <p className="text-xs text-slate-400">
            Click notes on the fretboard to craft or edit a shape
          </p>
        </div>
        <button
          type="button"
          onClick={onClearShape}
          title="Clear all strings to build a shape from scratch"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0d0f14] px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:border-slate-500 hover:text-white transition cursor-pointer"
        >
          <Eraser className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      {/* Swap banner if replacing an existing chord in the Song Board */}
      {swappingItemLabel && (
        <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          <span>
            Swapping <strong>{swappingItemLabel}</strong> in song
          </span>
          <button
            type="button"
            onClick={onCancelSwap}
            className="rounded p-0.5 text-amber-300 hover:bg-amber-500/20 cursor-pointer"
            title="Cancel swap"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Diagram + Quick Stats */}
      <div className="flex flex-col items-center rounded-xl border border-slate-800/90 bg-[#0d0f14] py-4 px-3">
        <div className="mb-1 text-lg font-extrabold text-white">{chord.symbol}</div>
        <ChordDiagram
          frets={selectedFrets}
          chord={chord}
          displayMode={displayMode}
          size="md"
          showStringNames
        />
        <div className="mt-2 rounded-md bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-400">
          Frets: <span className="text-slate-200">{tabString}</span>
        </div>
      </div>

      {/* Tone checklist & playability info */}
      <div className="mt-3 space-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {chord.tones.map((tone) => {
            const isPresent = analysis.presentTones.some((t) => t.pc === tone.pc);
            const color = ROLE_COLORS[tone.role];
            return (
              <span
                key={`chk-${tone.pc}-${tone.intervalLabel}`}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition ${
                  isPresent
                    ? `${color.border}/60 ${color.bgSoft} text-white`
                    : 'border-slate-800 bg-slate-900/60 text-slate-500'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${isPresent ? color.bg : 'bg-slate-700'}`}
                />
                {tone.noteName}
                {isPresent ? ' ✓' : ''}
              </span>
            );
          })}
        </div>

        {/* Status feedback line */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#0d0f14] px-3 py-2 text-xs">
          {analysis.activeStrings === 0 ? (
            <span className="text-slate-500">No notes selected yet — click the fretboard!</span>
          ) : analysis.isComplete ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Complete {chord.symbol} · {analysis.inversionLabel}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-medium text-amber-300">
              <AlertCircle className="h-3.5 w-3.5" />
              {analysis.missingTones.length > 0
                ? `Missing: ${analysis.missingTones.map((t) => t.noteName).join(', ')}`
                : analysis.nonChordNotes.length > 0
                  ? `Extra note: ${analysis.nonChordNotes.map((n) => n.noteName).join(', ')}`
                  : 'Select at least 2 notes'}
            </span>
          )}
          {analysis.frettedNotes.length > 0 && (
            <span className="font-mono text-[11px] text-slate-400">
              Span: {analysis.fretSpan === 0 ? '1 fret' : `${analysis.fretSpan + 1} frets`}
            </span>
          )}
        </div>
      </div>

      {/* Custom Shape Label + Save Button */}
      <div className="mt-4 space-y-2.5">
        <div>
          <label
            htmlFor="shape-label-input"
            className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
          >
            Shape Label (optional)
          </label>
          <input
            id="shape-label-input"
            type="text"
            value={shapeLabel}
            onChange={(e) => onChangeShapeLabel(e.target.value)}
            placeholder={`e.g., High Triad, Barre fr ${analysis.minFret || 3}...`}
            className="w-full rounded-lg border border-slate-700 bg-[#0d0f14] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <button
          type="button"
          disabled={!canSave}
          onClick={onSaveToSong}
          className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
            !canSave
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
              : swappingItemLabel
                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-lg shadow-amber-500/20 cursor-pointer'
                : 'bg-blue-500 text-white hover:bg-blue-400 shadow-lg shadow-blue-500/20 cursor-pointer'
          }`}
        >
          {swappingItemLabel ? (
            <>
              <RefreshCw className="h-4 w-4" />
              Update Shape in &ldquo;{activeSongTitle}&rdquo;
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Add to &ldquo;{activeSongTitle}&rdquo;
            </>
          )}
        </button>
      </div>
    </div>
  );
};
