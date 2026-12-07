import { ChordQualityId, FretArray } from '../music/theory';

export interface SavedChordItem {
  id: string;
  rootPc: number;
  qualityId: ChordQualityId;
  chordSymbol: string; // e.g., 'G', 'Bm'
  shapeLabel: string; // e.g., 'Open (G-Shape)', 'Triad (G-B-e)', 'My Custom G'
  frets: FretArray;
  notes?: string; // Optional user note e.g. "Verse", "2 bars"
}

export interface Song {
  id: string;
  title: string;
  chords: SavedChordItem[];
  createdAt: number;
  updatedAt: number;
}

const STORAGE_KEY = 'fretcraft_songs_v1';

export function createDefaultSongs(): Song[] {
  const now = Date.now();
  return [
    {
      id: 'song-sample-1',
      title: 'Sample Song (C – G – B – Em)',
      createdAt: now,
      updatedAt: now,
      chords: [
        {
          id: 'sc-c-1',
          rootPc: 0,
          qualityId: 'major',
          chordSymbol: 'C',
          shapeLabel: 'Open (C-Shape)',
          frets: [null, 3, 2, 0, 1, 0],
        },
        {
          id: 'sc-g-1',
          rootPc: 7,
          qualityId: 'major',
          chordSymbol: 'G',
          shapeLabel: 'Open (G-Shape)',
          frets: [3, 2, 0, 0, 0, 3],
        },
        {
          id: 'sc-b-1',
          rootPc: 11,
          qualityId: 'major',
          chordSymbol: 'B',
          shapeLabel: 'A-Shape Barre (fr 2)',
          frets: [null, 2, 4, 4, 4, 2],
        },
        {
          id: 'sc-em-1',
          rootPc: 4,
          qualityId: 'minor',
          chordSymbol: 'Em',
          shapeLabel: 'Open (Em-Shape)',
          frets: [0, 2, 2, 0, 0, 0],
        },
      ],
    },
  ];
}

export function loadSongs(): Song[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultSongs();
    const parsed = JSON.parse(raw) as Song[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return createDefaultSongs();
    }
    return parsed;
  } catch {
    return createDefaultSongs();
  }
}

export function saveSongs(songs: Song[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(songs));
  } catch {
    // Ignore storage quota errors
  }
}
