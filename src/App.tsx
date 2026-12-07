import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Guitar, Layers } from 'lucide-react';
import {
  ChordQualityId,
  FretArray,
  analyzeShape,
  buildChord,
} from './music/theory';
import { ChordVoicing, generateVoicingsForChord } from './music/voicings';
import { SavedChordItem, Song, loadSongs, saveSongs } from './types/song';
import { ChordSelector } from './components/ChordSelector';
import { Fretboard } from './components/Fretboard';
import { ShapeInspector } from './components/ShapeInspector';
import { VoicingBrowser } from './components/VoicingBrowser';
import { SongBoard } from './components/SongBoard';

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const App: React.FC = () => {
  // Default to G Major (G = Blue, B = Green, D = Red!)
  const [rootPc, setRootPc] = useState<number>(7);
  const [qualityId, setQualityId] = useState<ChordQualityId>('major');
  const [displayMode, setDisplayMode] = useState<'notes' | 'intervals'>('notes');
  const [allowAllNotes, setAllowAllNotes] = useState<boolean>(false);

  const chord = useMemo(() => buildChord(rootPc, qualityId), [rootPc, qualityId]);
  const voicings = useMemo(() => generateVoicingsForChord(chord), [chord]);

  // Currently active fretboard shape
  const [selectedFrets, setSelectedFrets] = useState<FretArray>(() => {
    const initial = generateVoicingsForChord(buildChord(7, 'major'));
    return initial[0]?.frets ?? [3, 2, 0, 0, 0, 3];
  });
  const [shapeLabel, setShapeLabel] = useState<string>('Open G-Shape');

  // Songs state persisted to localStorage
  const [songs, setSongs] = useState<Song[]>(() => loadSongs());
  const [activeSongId, setActiveSongId] = useState<string>(() => loadSongs()[0]?.id ?? '');
  const [swappingItemId, setSwappingItemId] = useState<string | null>(null);
  const [isPlayMode, setIsPlayMode] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  const explorerRef = useRef<HTMLDivElement>(null);

  const activeSong = useMemo(
    () => songs.find((s) => s.id === activeSongId) ?? songs[0],
    [songs, activeSongId]
  );

  const swappingItem = useMemo(
    () => activeSong?.chords.find((c) => c.id === swappingItemId) ?? null,
    [activeSong, swappingItemId]
  );

  // Persist songs on change
  useEffect(() => {
    saveSongs(songs);
  }, [songs]);

  // Transient toast feedback
  const showToast = (message: string) => {
    setToast(message);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  // Change chord root or quality -> auto-load top suggested voicing for convenience
  const handleSelectChord = (newRootPc: number, newQuality: ChordQualityId) => {
    setRootPc(newRootPc);
    setQualityId(newQuality);
    const nextChord = buildChord(newRootPc, newQuality);
    const nextVoicings = generateVoicingsForChord(nextChord);
    if (nextVoicings.length > 0) {
      setSelectedFrets([...nextVoicings[0].frets] as FretArray);
      setShapeLabel(nextVoicings[0].label);
    } else {
      setSelectedFrets([null, null, null, null, null, null]);
      setShapeLabel('');
    }
  };

  const handleTogglePosition = (stringIndex: number, fret: number) => {
    setSelectedFrets((prev) => {
      const next = [...prev] as FretArray;
      next[stringIndex] = prev[stringIndex] === fret ? null : fret;
      return next;
    });
    // Switch label to empty/custom if user edits a suggested voicing
    setShapeLabel((prev) => (prev.startsWith('Custom') ? prev : ''));
  };

  const handleMuteString = (stringIndex: number) => {
    setSelectedFrets((prev) => {
      const next = [...prev] as FretArray;
      next[stringIndex] = null;
      return next;
    });
  };

  const handleClearShape = () => {
    setSelectedFrets([null, null, null, null, null, null]);
    setShapeLabel('');
  };

  const handleSelectVoicing = (voicing: ChordVoicing) => {
    setSelectedFrets([...voicing.frets] as FretArray);
    setShapeLabel(voicing.label);
  };

  const buildDefaultLabel = (frets: FretArray): string => {
    const analysis = analyzeShape(frets, chord);
    if (analysis.hasOpenStrings && analysis.maxFret <= 4) {
      return 'Custom Open';
    }
    if (analysis.minFret > 0) {
      return `Custom (fr ${analysis.minFret})`;
    }
    return 'Custom Shape';
  };

  const upsertChordInActiveSong = (frets: FretArray, label: string) => {
    const finalLabel = label.trim() || buildDefaultLabel(frets);

    if (swappingItemId) {
      setSongs((prev) =>
        prev.map((song) => {
          if (song.id !== activeSong.id) return song;
          return {
            ...song,
            updatedAt: Date.now(),
            chords: song.chords.map((c) =>
              c.id === swappingItemId
                ? {
                    ...c,
                    rootPc,
                    qualityId,
                    chordSymbol: chord.symbol,
                    shapeLabel: finalLabel,
                    frets: [...frets] as FretArray,
                  }
                : c
            ),
          };
        })
      );
      setSwappingItemId(null);
      showToast(`Updated ${chord.symbol} (${finalLabel}) in "${activeSong.title}"`);
      return;
    }

    const newItem: SavedChordItem = {
      id: createId('chord'),
      rootPc,
      qualityId,
      chordSymbol: chord.symbol,
      shapeLabel: finalLabel,
      frets: [...frets] as FretArray,
    };

    setSongs((prev) =>
      prev.map((song) =>
        song.id === activeSong.id
          ? { ...song, updatedAt: Date.now(), chords: [...song.chords, newItem] }
          : song
      )
    );
    showToast(`Added ${chord.symbol} (${finalLabel}) to "${activeSong.title}"`);
  };

  const handleSaveCurrentShape = () => {
    upsertChordInActiveSong(selectedFrets, shapeLabel);
  };

  const handleAddVoicingToSong = (voicing: ChordVoicing) => {
    setSelectedFrets([...voicing.frets] as FretArray);
    setShapeLabel(voicing.label);
    upsertChordInActiveSong(voicing.frets, voicing.label);
  };

  // Song management handlers
  const handleCreateSong = (title: string) => {
    const newSong: Song = {
      id: createId('song'),
      title,
      chords: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setSongs((prev) => [...prev, newSong]);
    setActiveSongId(newSong.id);
    setSwappingItemId(null);
    showToast(`Created song "${title}"`);
  };

  const handleRenameSong = (songId: string, newTitle: string) => {
    setSongs((prev) =>
      prev.map((s) => (s.id === songId ? { ...s, title: newTitle, updatedAt: Date.now() } : s))
    );
  };

  const handleDeleteSong = (songId: string) => {
    if (songs.length <= 1) return;
    const remaining = songs.filter((s) => s.id !== songId);
    setSongs(remaining);
    if (activeSongId === songId) {
      setActiveSongId(remaining[0].id);
      setSwappingItemId(null);
    }
    showToast('Deleted song');
  };

  const handleDuplicateChord = (itemId: string) => {
    setSongs((prev) =>
      prev.map((song) => {
        if (song.id !== activeSong.id) return song;
        const idx = song.chords.findIndex((c) => c.id === itemId);
        if (idx === -1) return song;
        const clone: SavedChordItem = {
          ...song.chords[idx],
          id: createId('chord'),
          frets: [...song.chords[idx].frets] as FretArray,
        };
        const nextChords = [...song.chords];
        nextChords.splice(idx + 1, 0, clone);
        return { ...song, updatedAt: Date.now(), chords: nextChords };
      })
    );
  };

  const handleRemoveChord = (itemId: string) => {
    if (swappingItemId === itemId) setSwappingItemId(null);
    setSongs((prev) =>
      prev.map((song) =>
        song.id === activeSong.id
          ? {
              ...song,
              updatedAt: Date.now(),
              chords: song.chords.filter((c) => c.id !== itemId),
            }
          : song
      )
    );
  };

  const handleMoveChord = (itemId: string, direction: -1 | 1) => {
    setSongs((prev) =>
      prev.map((song) => {
        if (song.id !== activeSong.id) return song;
        const idx = song.chords.findIndex((c) => c.id === itemId);
        const target = idx + direction;
        if (idx === -1 || target < 0 || target >= song.chords.length) return song;
        const nextChords = [...song.chords];
        const [moved] = nextChords.splice(idx, 1);
        nextChords.splice(target, 0, moved);
        return { ...song, updatedAt: Date.now(), chords: nextChords };
      })
    );
  };

  const handleSwapChord = (item: SavedChordItem) => {
    if (swappingItemId === item.id) {
      setSwappingItemId(null);
      return;
    }
    setRootPc(item.rootPc);
    setQualityId(item.qualityId);
    setSelectedFrets([...item.frets] as FretArray);
    setShapeLabel(item.shapeLabel);
    setSwappingItemId(item.id);
    setIsPlayMode(false);
    // Scroll smoothly up to the fretboard explorer so user sees all shapes for this chord
    explorerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#0d0f14] text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#0d0f14]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-emerald-500 to-red-500 p-[2px] shadow-lg">
              <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-[#0d0f14]">
                <Guitar className="h-5 w-5 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-white sm:text-lg leading-tight">
                FretCraft
              </h1>
              <p className="text-[11px] font-medium text-slate-400 hidden sm:block">
                Color-Coded Guitar Chord Shape Explorer & Song Board
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-xs">
            <div className="hidden md:flex items-center gap-3 rounded-full border border-slate-800 bg-[#141720] px-3.5 py-1.5 text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500" /> Root
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> 3rd
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500" /> 5th
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> 7th / 9th
              </span>
            </div>

            <a
              href="#song-board"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('song-board')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#141720] px-3 py-1.5 font-semibold text-slate-200 hover:border-blue-500 hover:text-white transition"
            >
              <Layers className="h-3.5 w-3.5 text-blue-400" />
              Song Board ({activeSong?.chords.length ?? 0})
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 pb-20">
        {/* Explorer Workspace (hidden during Play View) */}
        {!isPlayMode && (
          <div ref={explorerRef} className="space-y-5 scroll-mt-20">
            {/* 1. Chord Selector & Color Legend */}
            <ChordSelector
              rootPc={rootPc}
              qualityId={qualityId}
              chord={chord}
              displayMode={displayMode}
              allowAllNotes={allowAllNotes}
              onSelectRoot={(pc) => handleSelectChord(pc, qualityId)}
              onSelectQuality={(q) => handleSelectChord(rootPc, q)}
              onChangeDisplayMode={setDisplayMode}
              onToggleAllowAllNotes={() => setAllowAllNotes((v) => !v)}
            />

            {/* 2. Interactive Full Fretboard + Live Shape Inspector */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
              <div className="xl:col-span-9 rounded-2xl border border-slate-800 bg-[#141720] p-4 sm:p-5 shadow-lg">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-white">
                      Interactive Fretboard — All {chord.symbol} Notes
                    </h2>
                    <p className="text-xs text-slate-400">
                      Every{' '}
                      {chord.tones.map((t, i) => (
                        <React.Fragment key={`${t.pc}-${i}`}>
                          <strong className="text-slate-200">{t.noteName}</strong>
                          {i < chord.tones.length - 1 ? ', ' : ''}
                        </React.Fragment>
                      ))}{' '}
                      note is highlighted. Click notes to build your own shape; bright ringed dots
                      are your active shape.
                    </p>
                  </div>
                </div>

                <Fretboard
                  chord={chord}
                  selectedFrets={selectedFrets}
                  onTogglePosition={handleTogglePosition}
                  onMuteString={handleMuteString}
                  displayMode={displayMode}
                  allowAllNotes={allowAllNotes}
                />
              </div>

              <div className="xl:col-span-3">
                <ShapeInspector
                  chord={chord}
                  selectedFrets={selectedFrets}
                  shapeLabel={shapeLabel}
                  displayMode={displayMode}
                  activeSongTitle={activeSong.title}
                  swappingItemLabel={
                    swappingItem
                      ? `${swappingItem.chordSymbol} (${swappingItem.shapeLabel})`
                      : null
                  }
                  onChangeShapeLabel={setShapeLabel}
                  onClearShape={handleClearShape}
                  onSaveToSong={handleSaveCurrentShape}
                  onCancelSwap={() => setSwappingItemId(null)}
                />
              </div>
            </div>

            {/* 3. Auto-Suggested Playable Voicings */}
            <VoicingBrowser
              chord={chord}
              voicings={voicings}
              selectedFrets={selectedFrets}
              displayMode={displayMode}
              isSwapping={Boolean(swappingItemId)}
              onSelectVoicing={handleSelectVoicing}
              onAddVoicingToSong={handleAddVoicingToSong}
            />
          </div>
        )}

        {/* 4. Song Progression Board (Side-by-Side Play View) */}
        <div id="song-board" className="scroll-mt-20">
          {activeSong && (
            <SongBoard
              songs={songs}
              activeSong={activeSong}
              swappingItemId={swappingItemId}
              displayMode={displayMode}
              isPlayMode={isPlayMode}
              onSelectSong={(id) => {
                setActiveSongId(id);
                setSwappingItemId(null);
              }}
              onCreateSong={handleCreateSong}
              onRenameSong={handleRenameSong}
              onDeleteSong={handleDeleteSong}
              onDuplicateChord={handleDuplicateChord}
              onRemoveChord={handleRemoveChord}
              onMoveChord={handleMoveChord}
              onSwapChord={handleSwapChord}
              onTogglePlayMode={() => setIsPlayMode((v) => !v)}
            />
          )}
        </div>
      </main>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-blue-400/40 bg-[#141a29]/95 px-4 py-2.5 text-sm font-semibold text-white shadow-2xl backdrop-blur-md">
          {toast}
        </div>
      )}
    </div>
  );
};

export default App;
