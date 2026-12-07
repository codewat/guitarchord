import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Edit3,
  FolderPlus,
  Maximize2,
  Minimize2,
  Music2,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { buildChord } from '../music/theory';
import { SavedChordItem, Song } from '../types/song';
import { ChordDiagram } from './ChordDiagram';

export interface SongBoardProps {
  songs: Song[];
  activeSong: Song;
  swappingItemId: string | null;
  displayMode: 'notes' | 'intervals';
  isPlayMode: boolean;
  onSelectSong: (songId: string) => void;
  onCreateSong: (title: string) => void;
  onRenameSong: (songId: string, newTitle: string) => void;
  onDeleteSong: (songId: string) => void;
  onDuplicateChord: (itemId: string) => void;
  onRemoveChord: (itemId: string) => void;
  onMoveChord: (itemId: string, direction: -1 | 1) => void;
  onSwapChord: (item: SavedChordItem) => void;
  onTogglePlayMode: () => void;
}

export const SongBoard: React.FC<SongBoardProps> = ({
  songs,
  activeSong,
  swappingItemId,
  displayMode,
  isPlayMode,
  onSelectSong,
  onCreateSong,
  onRenameSong,
  onDeleteSong,
  onDuplicateChord,
  onRemoveChord,
  onMoveChord,
  onSwapChord,
  onTogglePlayMode,
}) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(activeSong.title);
  const [isCreatingSong, setIsCreatingSong] = useState(false);
  const [newSongTitle, setNewSongTitle] = useState('');

  const startRename = () => {
    setTitleDraft(activeSong.title);
    setIsEditingTitle(true);
  };

  const commitRename = () => {
    const trimmed = titleDraft.trim();
    if (trimmed) {
      onRenameSong(activeSong.id, trimmed);
    }
    setIsEditingTitle(false);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSongTitle.trim();
    if (!trimmed) return;
    onCreateSong(trimmed);
    setNewSongTitle('');
    setIsCreatingSong(false);
  };

  return (
    <section
      className={`rounded-2xl border border-slate-800 bg-[#141720] shadow-xl transition-all ${
        isPlayMode ? 'p-6 sm:p-8' : 'p-4 sm:p-5'
      }`}
    >
      {/* Song Library Tabs Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 mr-1">
            <Music2 className="h-4 w-4 text-blue-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              My Songs
            </span>
          </div>

          {songs.map((song) => {
            const active = song.id === activeSong.id;
            return (
              <button
                key={song.id}
                type="button"
                onClick={() => {
                  onSelectSong(song.id);
                  setIsEditingTitle(false);
                }}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-blue-500 text-white shadow-md shadow-blue-500/20'
                    : 'border border-slate-800 bg-[#0d0f14] text-slate-300 hover:border-slate-600 hover:text-white'
                }`}
              >
                <span className="max-w-[180px] truncate">{song.title}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                    active ? 'bg-blue-600 text-blue-100' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {song.chords.length}
                </span>
              </button>
            );
          })}

          {!isCreatingSong ? (
            <button
              type="button"
              onClick={() => setIsCreatingSong(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-slate-700 bg-transparent px-3 py-1.5 text-xs font-semibold text-slate-400 hover:border-blue-400 hover:text-blue-300 transition cursor-pointer"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              New Song
            </button>
          ) : (
            <form onSubmit={handleCreateSubmit} className="flex items-center gap-1.5">
              <input
                type="text"
                autoFocus
                value={newSongTitle}
                onChange={(e) => setNewSongTitle(e.target.value)}
                placeholder="Song title..."
                className="h-8 w-44 rounded-lg border border-blue-500 bg-[#0d0f14] px-2.5 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
              <button
                type="submit"
                className="h-8 rounded-lg bg-blue-500 px-2.5 text-xs font-bold text-white hover:bg-blue-400 cursor-pointer"
              >
                Create
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCreatingSong(false);
                  setNewSongTitle('');
                }}
                className="h-8 rounded-lg border border-slate-700 px-2 text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            </form>
          )}
        </div>

        {/* Play Mode Toggle */}
        <button
          type="button"
          onClick={onTogglePlayMode}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
            isPlayMode
              ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20'
              : 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500 hover:text-slate-950'
          }`}
        >
          {isPlayMode ? (
            <>
              <Minimize2 className="h-3.5 w-3.5" />
              Exit Play View
            </>
          ) : (
            <>
              <Maximize2 className="h-3.5 w-3.5" />
              Play View (Side-by-Side)
            </>
          )}
        </button>
      </div>

      {/* Active Song Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {isEditingTitle ? (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                autoFocus
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitRename();
                  if (e.key === 'Escape') setIsEditingTitle(false);
                }}
                className="rounded-lg border border-blue-500 bg-[#0d0f14] px-3 py-1 text-lg font-bold text-white focus:outline-none"
              />
              <button
                type="button"
                onClick={commitRename}
                className="rounded-lg bg-blue-500 p-1.5 text-white hover:bg-blue-400 cursor-pointer"
                title="Save title"
              >
                <Check className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <>
              <h2 className={`${isPlayMode ? 'text-2xl sm:text-3xl' : 'text-xl'} font-extrabold text-white`}>
                {activeSong.title}
              </h2>
              {!isPlayMode && (
                <button
                  type="button"
                  onClick={startRename}
                  title="Rename song"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
              )}
            </>
          )}

          {/* Progression summary pills */}
          {activeSong.chords.length > 0 && (
            <div className="flex flex-wrap items-center gap-1 text-xs font-mono text-slate-400">
              <span className="text-slate-600 mx-1">·</span>
              {activeSong.chords.map((c, idx) => (
                <React.Fragment key={`prog-${c.id}`}>
                  <span className="font-bold text-slate-200">{c.chordSymbol}</span>
                  {idx < activeSong.chords.length - 1 && (
                    <span className="text-slate-600">→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        {/* Right header controls: Color Legend in Play Mode OR Delete Song */}
        <div className="flex items-center gap-3">
          {isPlayMode ? (
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500" /> Root
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> 3rd
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500" /> 5th
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> 7th / 9th
              </span>
            </div>
          ) : (
            songs.length > 1 && (
              <button
                type="button"
                onClick={() => onDeleteSong(activeSong.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/20 bg-red-500/5 px-2.5 py-1.5 text-xs font-semibold text-red-400 hover:border-red-500/50 hover:bg-red-500/15 transition cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Song
              </button>
            )
          )}
        </div>
      </div>

      {/* Side-by-Side Chord Cards Grid */}
      {activeSong.chords.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#0d0f14]/60 py-12 px-4 text-center">
          <Music2 className="mb-3 h-8 w-8 text-slate-600" />
          <p className="text-sm font-semibold text-slate-300">
            No chord shapes in &ldquo;{activeSong.title}&rdquo; yet
          </p>
          <p className="mt-1 max-w-md text-xs text-slate-500">
            Pick a chord above, click a suggested voicing or craft your own shape on the fretboard,
            then click <strong>Add to Song</strong> to line them up side by side.
          </p>
        </div>
      ) : (
        <div
          className={`grid gap-4 ${
            isPlayMode
              ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
              : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'
          }`}
        >
          {activeSong.chords.map((item, idx) => {
            const chordDef = buildChord(item.rootPc, item.qualityId);
            const isBeingSwapped = swappingItemId === item.id;
            const tabStr = item.frets.map((f) => (f === null ? 'x' : f)).join(' ');

            return (
              <div
                key={item.id}
                className={`relative flex flex-col items-center rounded-2xl border p-4 transition ${
                  isBeingSwapped
                    ? 'border-amber-400 bg-amber-500/10 ring-1 ring-amber-400/50 shadow-lg shadow-amber-950/30'
                    : 'border-slate-800 bg-[#0d0f14] hover:border-slate-700'
                }`}
              >
                {/* Position index badge */}
                <span className="absolute left-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-slate-800/90 font-mono text-[11px] font-bold text-slate-400">
                  {idx + 1}
                </span>

                {/* Chord Name & Shape Label */}
                <div className="w-full text-center px-6">
                  <div
                    className={`${
                      isPlayMode ? 'text-2xl' : 'text-xl'
                    } font-extrabold tracking-tight text-white`}
                  >
                    {item.chordSymbol}
                  </div>
                  <div className="mt-0.5 truncate text-xs font-medium text-slate-400">
                    {item.shapeLabel}
                  </div>
                </div>

                {/* Color-Coded Diagram */}
                <div className="my-3">
                  <ChordDiagram
                    frets={item.frets}
                    chord={chordDef}
                    displayMode={displayMode}
                    size={isPlayMode ? 'lg' : 'md'}
                    showStringNames
                  />
                </div>

                {/* Fret string readout */}
                <div className="rounded-md bg-slate-900/90 px-2.5 py-1 font-mono text-[11px] text-slate-400">
                  {tabStr}
                </div>

                {/* Editing Controls (hidden in Play Mode) */}
                {!isPlayMode && (
                  <div className="mt-3.5 flex w-full flex-col gap-2 border-t border-slate-800/80 pt-3">
                    <button
                      type="button"
                      onClick={() => onSwapChord(item)}
                      className={`flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer ${
                        isBeingSwapped
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-800/90 text-slate-200 hover:bg-blue-500 hover:text-white'
                      }`}
                    >
                      <RefreshCw className="h-3 w-3" />
                      {isBeingSwapped ? 'Picking New Shape...' : 'Try Other Shape'}
                    </button>

                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => onMoveChord(item.id, -1)}
                          title="Move left"
                          className="rounded-md border border-slate-800 bg-[#141720] p-1.5 text-slate-400 hover:border-slate-600 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === activeSong.chords.length - 1}
                          onClick={() => onMoveChord(item.id, 1)}
                          title="Move right"
                          className="rounded-md border border-slate-800 bg-[#141720] p-1.5 text-slate-400 hover:border-slate-600 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onDuplicateChord(item.id)}
                          title="Duplicate chord"
                          className="rounded-md border border-slate-800 bg-[#141720] p-1.5 text-slate-400 hover:border-slate-600 hover:text-white cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveChord(item.id)}
                          title="Remove from song"
                          className="rounded-md border border-slate-800 bg-[#141720] p-1.5 text-slate-400 hover:border-red-500/60 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
