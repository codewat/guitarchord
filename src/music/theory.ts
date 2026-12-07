export type ToneRole = 'root' | 'third' | 'fifth' | 'extension';

export type ChordQualityId =
  | 'major'
  | 'minor'
  | '7'
  | 'maj7'
  | 'm7'
  | 'sus2'
  | 'sus4'
  | 'dim'
  | 'aug'
  | 'add9';

export interface ChordInterval {
  semitone: number; // 0..11 (mod 12)
  label: string; // e.g., 'R', '3', 'b3', '5', 'b7', '9'
  degreeName: string; // e.g., 'Root', 'Major 3rd', 'Perfect 5th'
  role: ToneRole;
  letterOffset: number; // diatonic letter steps from root (0..6)
}

export interface ChordQuality {
  id: ChordQualityId;
  symbol: string; // '', 'm', '7', 'maj7', etc.
  name: string; // 'Major', 'Minor', etc.
  shortLabel: string; // For pill buttons
  intervals: ChordInterval[];
}

export interface RootOption {
  pc: number; // 0..11 (C = 0)
  name: string; // 'C', 'C#', 'D', 'Eb', ...
  letterIndex: number; // 0=C, 1=D, 2=E, 3=F, 4=G, 5=A, 6=B
  preferFlats: boolean;
}

export interface ChordTone {
  pc: number; // 0..11
  noteName: string; // Properly spelled note name e.g. 'F#', 'Bb'
  intervalLabel: string; // 'R', '3', 'b3', '5', 'b7', ...
  degreeName: string;
  role: ToneRole;
}

export interface ChordDefinition {
  root: RootOption;
  quality: ChordQuality;
  symbol: string; // e.g. 'G', 'Bm', 'Cmaj7'
  fullName: string; // e.g. 'G Major', 'B Minor'
  tones: ChordTone[];
}

export type FretArray = [
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
];

// Standard tuning: index 0 = Low E (string 6) -> index 5 = High e (string 1)
export const STRING_NAMES = ['E', 'A', 'D', 'G', 'B', 'e'] as const;
export const STRING_TUNING_PC = [4, 9, 2, 7, 11, 4] as const;
export const STRING_TUNING_MIDI = [40, 45, 50, 55, 59, 64] as const;
export const MAX_FRET = 15;

export const ROOT_OPTIONS: RootOption[] = [
  { pc: 0, name: 'C', letterIndex: 0, preferFlats: false },
  { pc: 1, name: 'C#', letterIndex: 0, preferFlats: false },
  { pc: 2, name: 'D', letterIndex: 1, preferFlats: false },
  { pc: 3, name: 'Eb', letterIndex: 2, preferFlats: true },
  { pc: 4, name: 'E', letterIndex: 2, preferFlats: false },
  { pc: 5, name: 'F', letterIndex: 3, preferFlats: true },
  { pc: 6, name: 'F#', letterIndex: 3, preferFlats: false },
  { pc: 7, name: 'G', letterIndex: 4, preferFlats: false },
  { pc: 8, name: 'Ab', letterIndex: 5, preferFlats: true },
  { pc: 9, name: 'A', letterIndex: 5, preferFlats: false },
  { pc: 10, name: 'Bb', letterIndex: 6, preferFlats: true },
  { pc: 11, name: 'B', letterIndex: 6, preferFlats: false },
];

export const CHORD_QUALITIES: ChordQuality[] = [
  {
    id: 'major',
    symbol: '',
    name: 'Major',
    shortLabel: 'Maj',
    intervals: [
      { semitone: 0, label: 'R', degreeName: 'Root', role: 'root', letterOffset: 0 },
      { semitone: 4, label: '3', degreeName: 'Major 3rd', role: 'third', letterOffset: 2 },
      { semitone: 7, label: '5', degreeName: 'Perfect 5th', role: 'fifth', letterOffset: 4 },
    ],
  },
  {
    id: 'minor',
    symbol: 'm',
    name: 'Minor',
    shortLabel: 'Min',
    intervals: [
      { semitone: 0, label: 'R', degreeName: 'Root', role: 'root', letterOffset: 0 },
      { semitone: 3, label: 'b3', degreeName: 'Minor 3rd', role: 'third', letterOffset: 2 },
      { semitone: 7, label: '5', degreeName: 'Perfect 5th', role: 'fifth', letterOffset: 4 },
    ],
  },
  {
    id: '7',
    symbol: '7',
    name: 'Dominant 7',
    shortLabel: '7',
    intervals: [
      { semitone: 0, label: 'R', degreeName: 'Root', role: 'root', letterOffset: 0 },
      { semitone: 4, label: '3', degreeName: 'Major 3rd', role: 'third', letterOffset: 2 },
      { semitone: 7, label: '5', degreeName: 'Perfect 5th', role: 'fifth', letterOffset: 4 },
      { semitone: 10, label: 'b7', degreeName: 'Minor 7th', role: 'extension', letterOffset: 6 },
    ],
  },
  {
    id: 'maj7',
    symbol: 'maj7',
    name: 'Major 7',
    shortLabel: 'Maj7',
    intervals: [
      { semitone: 0, label: 'R', degreeName: 'Root', role: 'root', letterOffset: 0 },
      { semitone: 4, label: '3', degreeName: 'Major 3rd', role: 'third', letterOffset: 2 },
      { semitone: 7, label: '5', degreeName: 'Perfect 5th', role: 'fifth', letterOffset: 4 },
      { semitone: 11, label: '7', degreeName: 'Major 7th', role: 'extension', letterOffset: 6 },
    ],
  },
  {
    id: 'm7',
    symbol: 'm7',
    name: 'Minor 7',
    shortLabel: 'm7',
    intervals: [
      { semitone: 0, label: 'R', degreeName: 'Root', role: 'root', letterOffset: 0 },
      { semitone: 3, label: 'b3', degreeName: 'Minor 3rd', role: 'third', letterOffset: 2 },
      { semitone: 7, label: '5', degreeName: 'Perfect 5th', role: 'fifth', letterOffset: 4 },
      { semitone: 10, label: 'b7', degreeName: 'Minor 7th', role: 'extension', letterOffset: 6 },
    ],
  },
  {
    id: 'sus2',
    symbol: 'sus2',
    name: 'Suspended 2',
    shortLabel: 'sus2',
    intervals: [
      { semitone: 0, label: 'R', degreeName: 'Root', role: 'root', letterOffset: 0 },
      { semitone: 2, label: '2', degreeName: 'Major 2nd', role: 'third', letterOffset: 1 },
      { semitone: 7, label: '5', degreeName: 'Perfect 5th', role: 'fifth', letterOffset: 4 },
    ],
  },
  {
    id: 'sus4',
    symbol: 'sus4',
    name: 'Suspended 4',
    shortLabel: 'sus4',
    intervals: [
      { semitone: 0, label: 'R', degreeName: 'Root', role: 'root', letterOffset: 0 },
      { semitone: 5, label: '4', degreeName: 'Perfect 4th', role: 'third', letterOffset: 3 },
      { semitone: 7, label: '5', degreeName: 'Perfect 5th', role: 'fifth', letterOffset: 4 },
    ],
  },
  {
    id: 'dim',
    symbol: 'dim',
    name: 'Diminished',
    shortLabel: 'dim',
    intervals: [
      { semitone: 0, label: 'R', degreeName: 'Root', role: 'root', letterOffset: 0 },
      { semitone: 3, label: 'b3', degreeName: 'Minor 3rd', role: 'third', letterOffset: 2 },
      { semitone: 6, label: 'b5', degreeName: 'Diminished 5th', role: 'fifth', letterOffset: 4 },
    ],
  },
  {
    id: 'aug',
    symbol: 'aug',
    name: 'Augmented',
    shortLabel: 'aug',
    intervals: [
      { semitone: 0, label: 'R', degreeName: 'Root', role: 'root', letterOffset: 0 },
      { semitone: 4, label: '3', degreeName: 'Major 3rd', role: 'third', letterOffset: 2 },
      { semitone: 8, label: '#5', degreeName: 'Augmented 5th', role: 'fifth', letterOffset: 4 },
    ],
  },
  {
    id: 'add9',
    symbol: 'add9',
    name: 'Add 9',
    shortLabel: 'add9',
    intervals: [
      { semitone: 0, label: 'R', degreeName: 'Root', role: 'root', letterOffset: 0 },
      { semitone: 4, label: '3', degreeName: 'Major 3rd', role: 'third', letterOffset: 2 },
      { semitone: 7, label: '5', degreeName: 'Perfect 5th', role: 'fifth', letterOffset: 4 },
      { semitone: 2, label: '9', degreeName: 'Major 9th', role: 'extension', letterOffset: 1 },
    ],
  },
];

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
const LETTER_PCS = [0, 2, 4, 5, 7, 9, 11] as const;
const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const;

export const ROLE_COLORS: Record<
  ToneRole,
  {
    hex: string;
    hexLight: string;
    bg: string;
    bgSoft: string;
    border: string;
    text: string;
    ring: string;
    label: string;
  }
> = {
  root: {
    hex: '#3b82f6',
    hexLight: '#60a5fa',
    bg: 'bg-blue-500',
    bgSoft: 'bg-blue-500/20',
    border: 'border-blue-400',
    text: 'text-blue-300',
    ring: 'ring-blue-400/50',
    label: 'Root',
  },
  third: {
    hex: '#22c55e',
    hexLight: '#4ade80',
    bg: 'bg-emerald-500',
    bgSoft: 'bg-emerald-500/20',
    border: 'border-emerald-400',
    text: 'text-emerald-300',
    ring: 'ring-emerald-400/50',
    label: '3rd',
  },
  fifth: {
    hex: '#ef4444',
    hexLight: '#f87171',
    bg: 'bg-red-500',
    bgSoft: 'bg-red-500/20',
    border: 'border-red-400',
    text: 'text-red-300',
    ring: 'ring-red-400/50',
    label: '5th',
  },
  extension: {
    hex: '#f59e0b',
    hexLight: '#fbbf24',
    bg: 'bg-amber-500',
    bgSoft: 'bg-amber-500/20',
    border: 'border-amber-400',
    text: 'text-amber-300',
    ring: 'ring-amber-400/50',
    label: 'Ext',
  },
};

export function spellNoteForInterval(
  root: RootOption,
  semitone: number,
  letterOffset: number
): string {
  const targetPc = (root.pc + semitone) % 12;
  const letterIdx = (root.letterIndex + letterOffset) % 7;
  const naturalPc = LETTER_PCS[letterIdx];
  const diff = (targetPc - naturalPc + 12) % 12;

  // Prefer natural, single sharp, or single flat—avoid E#, Fb, B#, Cb, or double accidentals on a guitar fretboard
  if (diff === 0) {
    return LETTERS[letterIdx];
  }
  if (diff === 1) {
    const candidate = `${LETTERS[letterIdx]}#`;
    if (candidate !== 'E#' && candidate !== 'B#') {
      return candidate;
    }
  }
  if (diff === 11) {
    const candidate = `${LETTERS[letterIdx]}b`;
    if (candidate !== 'Fb' && candidate !== 'Cb') {
      return candidate;
    }
  }

  return root.preferFlats ? FLAT_NAMES[targetPc] : SHARP_NAMES[targetPc];
}

export function getRootOption(pc: number): RootOption {
  const normalized = ((pc % 12) + 12) % 12;
  return ROOT_OPTIONS.find((r) => r.pc === normalized) ?? ROOT_OPTIONS[0];
}

export function getChordQuality(id: ChordQualityId): ChordQuality {
  return CHORD_QUALITIES.find((q) => q.id === id) ?? CHORD_QUALITIES[0];
}

export function buildChord(rootPc: number, qualityId: ChordQualityId): ChordDefinition {
  const root = getRootOption(rootPc);
  const quality = getChordQuality(qualityId);

  const tones: ChordTone[] = quality.intervals.map((interval) => ({
    pc: (root.pc + interval.semitone) % 12,
    noteName:
      interval.semitone === 0
        ? root.name
        : spellNoteForInterval(root, interval.semitone, interval.letterOffset),
    intervalLabel: interval.label,
    degreeName: interval.degreeName,
    role: interval.role,
  }));

  return {
    root,
    quality,
    symbol: `${root.name}${quality.symbol}`,
    fullName: `${root.name} ${quality.name}`,
    tones,
  };
}

export function getNoteAtPosition(stringIndex: number, fret: number): number {
  return (STRING_TUNING_PC[stringIndex] + fret) % 12;
}

export function getMidiAtPosition(stringIndex: number, fret: number): number {
  return STRING_TUNING_MIDI[stringIndex] + fret;
}

export function getNoteNameGeneric(pc: number, preferFlats = false): string {
  const n = ((pc % 12) + 12) % 12;
  return preferFlats ? FLAT_NAMES[n] : SHARP_NAMES[n];
}

export function findToneInChord(chord: ChordDefinition, pc: number): ChordTone | undefined {
  return chord.tones.find((t) => t.pc === pc);
}

export interface ShapeAnalysis {
  activeStrings: number;
  frettedNotes: number[];
  minFret: number;
  maxFret: number;
  fretSpan: number;
  hasOpenStrings: boolean;
  presentTones: ChordTone[];
  missingTones: ChordTone[];
  nonChordNotes: { stringIndex: number; fret: number; noteName: string }[];
  bassTone: ChordTone | null;
  bassNoteName: string | null;
  inversionLabel: string;
  isComplete: boolean;
}

export function analyzeShape(frets: FretArray, chord: ChordDefinition): ShapeAnalysis {
  const frettedNotes: number[] = [];
  let hasOpenStrings = false;
  let activeStrings = 0;
  const presentPcs = new Set<number>();
  const nonChordNotes: { stringIndex: number; fret: number; noteName: string }[] = [];

  let lowestMidi = Infinity;
  let bassPc: number | null = null;

  for (let s = 0; s < 6; s++) {
    const f = frets[s];
    if (f === null) continue;
    activeStrings++;
    if (f === 0) hasOpenStrings = true;
    else frettedNotes.push(f);

    const pc = getNoteAtPosition(s, f);
    const midi = getMidiAtPosition(s, f);
    if (midi < lowestMidi) {
      lowestMidi = midi;
      bassPc = pc;
    }

    const tone = findToneInChord(chord, pc);
    if (tone) {
      presentPcs.add(pc);
    } else {
      nonChordNotes.push({
        stringIndex: s,
        fret: f,
        noteName: getNoteNameGeneric(pc, chord.root.preferFlats),
      });
    }
  }

  const minFret = frettedNotes.length > 0 ? Math.min(...frettedNotes) : 0;
  const maxFret = frettedNotes.length > 0 ? Math.max(...frettedNotes) : 0;
  const fretSpan = frettedNotes.length > 0 ? maxFret - minFret : 0;

  const presentTones = chord.tones.filter((t) => presentPcs.has(t.pc));
  const missingTones = chord.tones.filter((t) => !presentPcs.has(t.pc));
  const bassTone = bassPc !== null ? findToneInChord(chord, bassPc) ?? null : null;
  const bassNoteName =
    bassTone?.noteName ??
    (bassPc !== null ? getNoteNameGeneric(bassPc, chord.root.preferFlats) : null);

  let inversionLabel = '';
  if (bassTone) {
    if (bassTone.role === 'root') inversionLabel = 'Root Position';
    else if (bassTone.role === 'third') inversionLabel = '1st Inversion';
    else if (bassTone.role === 'fifth') inversionLabel = '2nd Inversion';
    else inversionLabel = '3rd Inversion';
  } else if (bassNoteName) {
    inversionLabel = `/${bassNoteName} bass`;
  }

  return {
    activeStrings,
    frettedNotes,
    minFret,
    maxFret,
    fretSpan,
    hasOpenStrings,
    presentTones,
    missingTones,
    nonChordNotes,
    bassTone,
    bassNoteName,
    inversionLabel,
    isComplete: missingTones.length === 0 && nonChordNotes.length === 0 && activeStrings >= 3,
  };
}
