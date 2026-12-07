import {
  ChordDefinition,
  ChordQualityId,
  FretArray,
  MAX_FRET,
  STRING_NAMES,
  analyzeShape,
  getNoteAtPosition,
} from './theory';

export type VoicingCategory = 'open' | 'caged' | 'triad';

export interface ChordVoicing {
  id: string;
  label: string;
  subtitle: string;
  category: VoicingCategory;
  frets: FretArray;
  baseFret: number; // Lowest non-zero fret (or 1 for open)
  cagedShape?: string;
}

interface MovableTemplate {
  quality: ChordQualityId;
  rootString: number; // 0 = Low E, 1 = A, 2 = D
  cagedShape: string;
  label: string;
  // Relative offsets from the root fret on `rootString` (null = muted)
  offsets: [
    number | null,
    number | null,
    number | null,
    number | null,
    number | null,
    number | null,
  ];
  // Optional: only valid in open position (rootFret === 0 or specific open anchor)
  openOnly?: boolean;
  // Explicit root fret when openOnly is true
  exactRootFret?: number;
}

/**
 * Curated canonical guitar shapes (Open + CAGED Barre + Compact 4-string).
 * Index 0 = Low E (6th), 1 = A (5th), 2 = D (4th), 3 = G (3rd), 4 = B (2nd), 5 = High e (1st).
 */
const MOVABLE_TEMPLATES: MovableTemplate[] = [
  // ================= MAJOR =================
  // E-shape (root on Low E): 0 2 2 1 0 0
  { quality: 'major', rootString: 0, cagedShape: 'E', label: 'E-Shape', offsets: [0, 2, 2, 1, 0, 0] },
  // A-shape (root on A): x 0 2 2 2 0
  { quality: 'major', rootString: 1, cagedShape: 'A', label: 'A-Shape', offsets: [null, 0, 2, 2, 2, 0] },
  // C-shape (root on A, e.g. C = x 3 2 0 1 0 -> relative to root 3: null, 0, -1, -3, -2, -3)
  { quality: 'major', rootString: 1, cagedShape: 'C', label: 'C-Shape', offsets: [null, 0, -1, -3, -2, -3] },
  // C-shape compact (x 3 2 0 1 x -> super ergonomic movable C-shape!)
  { quality: 'major', rootString: 1, cagedShape: 'C', label: 'C-Shape (4-str)', offsets: [null, 0, -1, -3, -2, null] },
  // D-shape (root on D): x x 0 2 3 2
  { quality: 'major', rootString: 2, cagedShape: 'D', label: 'D-Shape', offsets: [null, null, 0, 2, 3, 2] },
  // G-shape Open (root on Low E at fret 3): 3 2 0 0 0 3 -> relative to 3: 0, -1, -3, -3, -3, 0
  { quality: 'major', rootString: 0, cagedShape: 'G', label: 'G-Shape', offsets: [0, -1, -3, -3, -3, 0], openOnly: true, exactRootFret: 3 },
  // G-shape Open Alt (3 2 0 0 3 3)
  { quality: 'major', rootString: 0, cagedShape: 'G', label: 'G-Shape (Full)', offsets: [0, -1, -3, -3, 0, 0], openOnly: true, exactRootFret: 3 },
  // G-shape movable upper 4 strings (x x 0 0 0 3 -> root on high e / low E): actually root on Low E: null, -1, -3, -3, -3, 0
  { quality: 'major', rootString: 0, cagedShape: 'G', label: 'G-Shape (Compact)', offsets: [0, -1, -3, -3, -3, null] },
  // F-shape compact 4-string (x x 3 2 1 1 -> root on D at 3: null, null, 0, -1, -2, -2)
  { quality: 'major', rootString: 2, cagedShape: 'E', label: 'F-Shape (4-str)', offsets: [null, null, 0, -1, -2, -2] },

  // ================= MINOR =================
  // Em-shape (root on Low E): 0 2 2 0 0 0
  { quality: 'minor', rootString: 0, cagedShape: 'E', label: 'Em-Shape', offsets: [0, 2, 2, 0, 0, 0] },
  // Am-shape (root on A): x 0 2 2 1 0
  { quality: 'minor', rootString: 1, cagedShape: 'A', label: 'Am-Shape', offsets: [null, 0, 2, 2, 1, 0] },
  // Dm-shape (root on D): x x 0 2 3 1
  { quality: 'minor', rootString: 2, cagedShape: 'D', label: 'Dm-Shape', offsets: [null, null, 0, 2, 3, 1] },
  // Cm-shape compact (x 3 1 0 1 x -> relative to 3: null, 0, -2, -3, -2, null)
  { quality: 'minor', rootString: 1, cagedShape: 'C', label: 'Cm-Shape', offsets: [null, 0, -2, -3, -2, null] },
  // Fm-shape compact 4-string (x x 3 1 1 1 -> root on D: null, null, 0, -2, -2, -2)
  { quality: 'minor', rootString: 2, cagedShape: 'E', label: 'Fm-Shape (4-str)', offsets: [null, null, 0, -2, -2, -2] },
  // Gm-shape compact (3 x 0 3 3 3 -> root on Low E: 0, null, -3, 0, 0, 0)
  { quality: 'minor', rootString: 0, cagedShape: 'G', label: 'Gm-Shape', offsets: [0, null, -3, 0, 0, 0] },

  // ================= DOMINANT 7 =================
  // E7-shape: 0 2 0 1 0 0
  { quality: '7', rootString: 0, cagedShape: 'E', label: 'E7-Shape', offsets: [0, 2, 0, 1, 0, 0] },
  // E7 compact jazz/blues: 0 x 0 1 0 x (or 0 2 0 1 3 0)
  { quality: '7', rootString: 0, cagedShape: 'E', label: 'E7-Shape (Shell)', offsets: [0, null, 0, 1, 0, null] },
  // A7-shape: x 0 2 0 2 0
  { quality: '7', rootString: 1, cagedShape: 'A', label: 'A7-Shape', offsets: [null, 0, 2, 0, 2, 0] },
  // C7-shape (x 3 2 3 1 0 -> rel to 3: null, 0, -1, 0, -2, null)
  { quality: '7', rootString: 1, cagedShape: 'C', label: 'C7-Shape', offsets: [null, 0, -1, 0, -2, null] },
  // D7-shape: x x 0 2 1 2
  { quality: '7', rootString: 2, cagedShape: 'D', label: 'D7-Shape', offsets: [null, null, 0, 2, 1, 2] },
  // G7 open: 3 2 0 0 0 1 -> rel to 3: 0, -1, -3, -3, -3, -2
  { quality: '7', rootString: 0, cagedShape: 'G', label: 'G7-Shape', offsets: [0, -1, -3, -3, -3, -2], openOnly: true, exactRootFret: 3 },

  // ================= MAJOR 7 =================
  // Emaj7-shape (jazz/pop): 0 x 1 1 0 x -> 0, null, 1, 1, 0, null
  { quality: 'maj7', rootString: 0, cagedShape: 'E', label: 'Emaj7-Shape', offsets: [0, null, 1, 1, 0, null] },
  // Emaj7 open: 0 2 1 1 0 0
  { quality: 'maj7', rootString: 0, cagedShape: 'E', label: 'Emaj7-Open', offsets: [0, 2, 1, 1, 0, 0], openOnly: true, exactRootFret: 0 },
  // Amaj7-shape: x 0 2 1 2 0
  { quality: 'maj7', rootString: 1, cagedShape: 'A', label: 'Amaj7-Shape', offsets: [null, 0, 2, 1, 2, 0] },
  // Cmaj7-shape: x 3 2 0 0 0 -> rel to 3: null, 0, -1, -3, -3, -3
  { quality: 'maj7', rootString: 1, cagedShape: 'C', label: 'Cmaj7-Shape', offsets: [null, 0, -1, -3, -3, -3] },
  // Dmaj7-shape: x x 0 2 2 2
  { quality: 'maj7', rootString: 2, cagedShape: 'D', label: 'Dmaj7-Shape', offsets: [null, null, 0, 2, 2, 2] },
  // Fmaj7 compact 4-str: x x 3 2 1 0 -> rel to 3: null, null, 0, -1, -2, -3
  { quality: 'maj7', rootString: 2, cagedShape: 'E', label: 'Fmaj7-Shape', offsets: [null, null, 0, -1, -2, -3] },

  // ================= MINOR 7 =================
  // Em7-shape: 0 2 0 0 0 0
  { quality: 'm7', rootString: 0, cagedShape: 'E', label: 'Em7-Shape', offsets: [0, 2, 0, 0, 0, 0] },
  // Em7 jazz shell: 0 x 0 0 0 x
  { quality: 'm7', rootString: 0, cagedShape: 'E', label: 'Em7-Shape (4-str)', offsets: [0, null, 0, 0, 0, null] },
  // Am7-shape: x 0 2 0 1 0
  { quality: 'm7', rootString: 1, cagedShape: 'A', label: 'Am7-Shape', offsets: [null, 0, 2, 0, 1, 0] },
  // Dm7-shape: x x 0 2 1 1
  { quality: 'm7', rootString: 2, cagedShape: 'D', label: 'Dm7-Shape', offsets: [null, null, 0, 2, 1, 1] },
  // Cm7 compact: x 3 1 3 1 x -> rel to 3: null, 0, -2, 0, -2, null
  { quality: 'm7', rootString: 1, cagedShape: 'C', label: 'Cm7-Shape', offsets: [null, 0, -2, 0, -2, null] },

  // ================= SUS2 =================
  // Asus2-shape: x 0 2 2 0 0
  { quality: 'sus2', rootString: 1, cagedShape: 'A', label: 'Asus2-Shape', offsets: [null, 0, 2, 2, 0, 0] },
  // Dsus2-shape: x x 0 2 3 0
  { quality: 'sus2', rootString: 2, cagedShape: 'D', label: 'Dsus2-Shape', offsets: [null, null, 0, 2, 3, 0] },
  // Esus2 open/movable: 0 2 4 4 0 0 -> compact 0 2 2 4 x x or E-shape compact: 0 2 4 2 x x? No: E=0, B=2, F#=4 on D, B=4 on G
  { quality: 'sus2', rootString: 0, cagedShape: 'E', label: 'Esus2-Shape', offsets: [0, 2, 4, 4, null, null] },
  // Csus2: x 3 0 0 1 3 -> rel to 3: null, 0, -3, -3, -2, 0 (open C only)
  { quality: 'sus2', rootString: 1, cagedShape: 'C', label: 'Csus2-Open', offsets: [null, 0, -3, -3, -2, 0], openOnly: true, exactRootFret: 3 },
  // Gsus2: 3 0 0 2 3 3 -> 0, -3, -3, -1, 0, 0
  { quality: 'sus2', rootString: 0, cagedShape: 'G', label: 'Gsus2-Open', offsets: [0, -3, -3, -1, 0, 0], openOnly: true, exactRootFret: 3 },

  // ================= SUS4 =================
  // Esus4-shape: 0 2 2 2 0 0
  { quality: 'sus4', rootString: 0, cagedShape: 'E', label: 'Esus4-Shape', offsets: [0, 2, 2, 2, 0, 0] },
  // Asus4-shape: x 0 2 2 3 0
  { quality: 'sus4', rootString: 1, cagedShape: 'A', label: 'Asus4-Shape', offsets: [null, 0, 2, 2, 3, 0] },
  // Dsus4-shape: x x 0 2 3 3
  { quality: 'sus4', rootString: 2, cagedShape: 'D', label: 'Dsus4-Shape', offsets: [null, null, 0, 2, 3, 3] },
  // Csus4: x 3 3 0 1 1 -> rel to 3: null, 0, 0, -3, -2, -2
  { quality: 'sus4', rootString: 1, cagedShape: 'C', label: 'Csus4-Shape', offsets: [null, 0, 0, -3, -2, -2] },

  // ================= DIMINISHED =================
  // Root on A (e.g. Cdim: x 3 4 5 4 x -> rel 3: null, 0, 1, 2, 1, null)
  { quality: 'dim', rootString: 1, cagedShape: 'A', label: 'A-Root Dim', offsets: [null, 0, 1, 2, 1, null] },
  // Root on Low E (e.g. Gdim: 3 x 2 3 2 x -> rel 3: 0, null, -1, 0, -1, null) -> Wait: G=3(E), F=2(D)? No, dim triad has b5 (Db). On D string, Db is fret 11 or -1? Let's verify!
  // On E=3 (G): A string Db=4 (+1), D string G=5 (+2), G string Bb=3 (0) -> [0, 1, 2, 0, null, null]
  { quality: 'dim', rootString: 0, cagedShape: 'E', label: 'E-Root Dim', offsets: [0, 1, 2, 0, null, null] },
  // Root on D (e.g. Ddim: x x 0 1 3 1 -> rel 0: null, null, 0, 1, 3, 1) -> D(0), Ab(1 on G), D(3 on B), F(1 on e)
  { quality: 'dim', rootString: 2, cagedShape: 'D', label: 'D-Root Dim', offsets: [null, null, 0, 1, 3, 1] },

  // ================= AUGMENTED =================
  // Root on Low E (e.g. Gaug: 3 2 1 0 x x -> rel 3: 0, -1, -2, -3, null, null) -> G(3), B(2), D#(1), G(0)
  { quality: 'aug', rootString: 0, cagedShape: 'E', label: 'E-Root Aug', offsets: [0, -1, -2, -3, null, null] },
  // Root on A (e.g. Caug: x 3 2 1 1 x -> rel 3: null, 0, -1, -2, -2, null) -> C(3), E(2), G#(1), C(1)
  { quality: 'aug', rootString: 1, cagedShape: 'A', label: 'A-Root Aug', offsets: [null, 0, -1, -2, -2, null] },
  // Root on D (e.g. Daug: x x 0 3 3 2 -> rel 0: null, null, 0, 3, 3, 2) -> D(0), Bb/A#(3 on G), D(3 on B), F#(2 on e)
  { quality: 'aug', rootString: 2, cagedShape: 'D', label: 'D-Root Aug', offsets: [null, null, 0, 3, 3, 2] },

  // ================= ADD9 =================
  // Cadd9-shape (x 3 2 0 3 0 -> rel 3: null, 0, -1, -3, 0, -3)
  { quality: 'add9', rootString: 1, cagedShape: 'C', label: 'Cadd9-Shape', offsets: [null, 0, -1, -3, 0, -3], openOnly: true, exactRootFret: 3 },
  // Cadd9 movable 4-str (x 3 2 0 3 x -> rel 3: null, 0, -1, -3, 0, null)
  { quality: 'add9', rootString: 1, cagedShape: 'C', label: 'Cadd9-Compact', offsets: [null, 0, -1, -3, 0, null] },
  // Gadd9 open (3 0 0 2 0 3 -> rel 3: 0, -3, -3, -1, -3, 0) -> G, A, D, A, B, G
  { quality: 'add9', rootString: 0, cagedShape: 'G', label: 'Gadd9-Open', offsets: [0, -3, -3, -1, -3, 0], openOnly: true, exactRootFret: 3 },
  // Eadd9-shape (0 2 4 1 0 0 -> E, B, F#, G#, B, E)
  { quality: 'add9', rootString: 0, cagedShape: 'E', label: 'Eadd9-Shape', offsets: [0, 2, 4, 1, 0, 0], openOnly: true, exactRootFret: 0 },
  // Eadd9 compact movable (0 2 4 1 x x -> E, B, F#, G# — wait, stretch is 3 frets: 0..4? No, fret 1 to 4 is 3 frets! Playable!)
  { quality: 'add9', rootString: 0, cagedShape: 'E', label: 'Eadd9-Compact', offsets: [0, 2, 4, 1, null, null] },
  // Dadd9-shape (x x 0 2 3 2? no, Dadd9 = x 5 4 2 3 0 or x x 0 2 5 2 — wait: D(0), A(2 on G), D(3 on B), F#(2 on e) -> E is 0 on e, need F# on D string! x 5 4 2 3 2 -> A-string root: null, 0, -1, -3, -2, -3? No, that's major! With 9 on high e: C(3 A), E(2 D), G(0 G), D(3 B), G(3 e) -> already Cadd9!)
  // Aadd9-shape (x 0 2 4 2 0 -> A, E, B, C#, E)
  { quality: 'add9', rootString: 1, cagedShape: 'A', label: 'Aadd9-Shape', offsets: [null, 0, 2, 4, 2, 0] },
];

function fretsKey(frets: FretArray): string {
  return frets.map((f) => (f === null ? 'x' : String(f))).join('-');
}

function getBaseFret(frets: FretArray): number {
  const nonZero = frets.filter((f): f is number => f !== null && f > 0);
  if (nonZero.length === 0) return 1;
  const minF = Math.min(...nonZero);
  const maxF = Math.max(...nonZero);
  if (maxF <= 4) return 1;
  return minF;
}

/**
 * Generates playable 3-string triads across all 4 adjacent string sets (G-B-e, D-G-B, A-D-G, E-A-D)
 * for 3-note chords, and compact 4-string voicings for 4-note chords.
 */
function generateTriadAndCompactVoicings(chord: ChordDefinition): ChordVoicing[] {
  const results: ChordVoicing[] = [];
  const seen = new Set<string>();
  const tonePcs = chord.tones.map((t) => t.pc);

  if (tonePcs.length === 3) {
    // Adjacent 3-string sets, preferring upper (brighter, cleaner) sets first
    const stringSets: [number, number, number][] = [
      [3, 4, 5], // G-B-e
      [2, 3, 4], // D-G-B
      [1, 2, 3], // A-D-G
      [0, 1, 2], // E-A-D
    ];

    for (const [s0, s1, s2] of stringSets) {
      const setName = `${STRING_NAMES[s0]}–${STRING_NAMES[s1]}–${STRING_NAMES[s2]}`;

      // Precompute valid chord-tone frets on each of the 3 strings
      const candidates = [s0, s1, s2].map((s) => {
        const list: { fret: number; pc: number }[] = [];
        for (let f = 0; f <= MAX_FRET; f++) {
          const pc = getNoteAtPosition(s, f);
          if (tonePcs.includes(pc)) {
            list.push({ fret: f, pc });
          }
        }
        return list;
      });

      for (const c0 of candidates[0]) {
        for (const c1 of candidates[1]) {
          if (c1.pc === c0.pc) continue;
          for (const c2 of candidates[2]) {
            if (c2.pc === c0.pc || c2.pc === c1.pc) continue;

            // Check fret playability
            const nonZero = [c0.fret, c1.fret, c2.fret].filter((f) => f > 0);
            const hasOpen = [c0.fret, c1.fret, c2.fret].some((f) => f === 0);
            const minF = nonZero.length > 0 ? Math.min(...nonZero) : 0;
            const maxF = nonZero.length > 0 ? Math.max(...nonZero) : 0;

            if (hasOpen && maxF > 4) continue;
            if (!hasOpen && maxF - minF > 3) continue; // Closed / comfortably playable 3-string triads

            const frets: FretArray = [null, null, null, null, null, null];
            frets[s0] = c0.fret;
            frets[s1] = c1.fret;
            frets[s2] = c2.fret;

            const key = fretsKey(frets);
            if (seen.has(key)) continue;
            seen.add(key);

            const analysis = analyzeShape(frets, chord);
            const baseFret = getBaseFret(frets);

            results.push({
              id: `triad-${chord.symbol}-${key}`,
              label: `Triad (${setName})`,
              subtitle: `${analysis.inversionLabel} · ${hasOpen ? 'Open' : `fr ${minF}`}`,
              category: 'triad',
              frets,
              baseFret,
            });
          }
        }
      }
    }
  } else if (tonePcs.length === 4) {
    // 4-string adjacent voicings for 7th / add9 chords
    const stringSets: [number, number, number, number][] = [
      [2, 3, 4, 5], // D-G-B-e
      [1, 2, 3, 4], // A-D-G-B
    ];

    for (const [s0, s1, s2, s3] of stringSets) {
      const setName = `${STRING_NAMES[s0]}–${STRING_NAMES[s1]}–${STRING_NAMES[s2]}–${STRING_NAMES[s3]}`;
      const candidates = [s0, s1, s2, s3].map((s) => {
        const list: { fret: number; pc: number }[] = [];
        for (let f = 0; f <= MAX_FRET; f++) {
          const pc = getNoteAtPosition(s, f);
          if (tonePcs.includes(pc)) {
            list.push({ fret: f, pc });
          }
        }
        return list;
      });

      for (const c0 of candidates[0]) {
        for (const c1 of candidates[1]) {
          if (c1.pc === c0.pc) continue;
          for (const c2 of candidates[2]) {
            if (c2.pc === c0.pc || c2.pc === c1.pc) continue;
            for (const c3 of candidates[3]) {
              if (c3.pc === c0.pc || c3.pc === c1.pc || c3.pc === c2.pc) continue;

              const allF = [c0.fret, c1.fret, c2.fret, c3.fret];
              const nonZero = allF.filter((f) => f > 0);
              const hasOpen = allF.some((f) => f === 0);
              const minF = nonZero.length > 0 ? Math.min(...nonZero) : 0;
              const maxF = nonZero.length > 0 ? Math.max(...nonZero) : 0;

              if (hasOpen && maxF > 4) continue;
              if (!hasOpen && maxF - minF > 3) continue;

              const frets: FretArray = [null, null, null, null, null, null];
              frets[s0] = c0.fret;
              frets[s1] = c1.fret;
              frets[s2] = c2.fret;
              frets[s3] = c3.fret;

              const key = fretsKey(frets);
              if (seen.has(key)) continue;
              seen.add(key);

              const analysis = analyzeShape(frets, chord);
              const baseFret = getBaseFret(frets);

              results.push({
                id: `voicing4-${chord.symbol}-${key}`,
                label: `4-Str (${setName})`,
                subtitle: `${analysis.inversionLabel} · ${hasOpen ? 'Open' : `fr ${minF}`}`,
                category: 'triad',
                frets,
                baseFret,
              });
            }
          }
        }
      }
    }
  }

  // Sort triads by lowest fret, then prefer higher string sets (cleaner sounding)
  results.sort((a, b) => {
    const minA = Math.min(...a.frets.filter((f): f is number => f !== null));
    const minB = Math.min(...b.frets.filter((f): f is number => f !== null));
    if (minA !== minB) return minA - minB;
    // Higher first active string index = brighter triad
    const strA = a.frets.findIndex((f) => f !== null);
    const strB = b.frets.findIndex((f) => f !== null);
    return strB - strA;
  });

  return results.slice(0, 16);
}

/**
 * Generate all curated + algorithmic playable voicings for a given chord.
 */
export function generateVoicingsForChord(chord: ChordDefinition): ChordVoicing[] {
  const results: ChordVoicing[] = [];
  const seen = new Set<string>();

  const templates = MOVABLE_TEMPLATES.filter((t) => t.quality === chord.quality.id);

  for (const tpl of templates) {
    // Find all frets (0..MAX_FRET) on tpl.rootString where the chord's root appears
    for (let rootFret = 0; rootFret <= MAX_FRET; rootFret++) {
      if (getNoteAtPosition(tpl.rootString, rootFret) !== chord.root.pc) continue;
      if (tpl.openOnly && tpl.exactRootFret !== undefined && rootFret !== tpl.exactRootFret) {
        continue;
      }

      const rawFrets = tpl.offsets.map((off) => (off === null ? null : rootFret + off));

      // All active frets must be within 0..MAX_FRET
      if (rawFrets.some((f) => f !== null && (f < 0 || f > MAX_FRET))) continue;

      const frets = rawFrets as FretArray;

      // Verify every played note actually belongs to the chord (safety check!)
      const analysis = analyzeShape(frets, chord);
      if (analysis.nonChordNotes.length > 0) continue;

      // Reject awkward high-neck shapes with open strings
      if (analysis.hasOpenStrings && analysis.maxFret > 4) continue;
      // Reject shapes with excessive stretch above fret 0
      if (!analysis.hasOpenStrings && analysis.fretSpan > 4) continue;

      const key = fretsKey(frets);
      if (seen.has(key)) continue;
      seen.add(key);

      const isOpen = analysis.hasOpenStrings && analysis.maxFret <= 4;
      const baseFret = getBaseFret(frets);

      results.push({
        id: `tpl-${chord.symbol}-${tpl.cagedShape}-${key}`,
        label: isOpen ? `Open ${tpl.label}` : `${tpl.label}`,
        subtitle: isOpen
          ? `Open Position · ${analysis.inversionLabel}`
          : `Fret ${analysis.minFret} · ${analysis.inversionLabel}`,
        category: isOpen ? 'open' : 'caged',
        frets,
        baseFret,
        cagedShape: tpl.cagedShape,
      });
    }
  }

  // Sort open & CAGED shapes: Open first, then ascending by minFret
  results.sort((a, b) => {
    if (a.category === 'open' && b.category !== 'open') return -1;
    if (a.category !== 'open' && b.category === 'open') return 1;
    const minA = Math.min(...a.frets.filter((f): f is number => f !== null && f > 0), 99);
    const minB = Math.min(...b.frets.filter((f): f is number => f !== null && f > 0), 99);
    if (minA !== minB) return minA - minB;
    // Prefer shapes with more strings
    const countA = a.frets.filter((f) => f !== null).length;
    const countB = b.frets.filter((f) => f !== null).length;
    return countB - countA;
  });

  // Add triad / 4-string voicings
  const triads = generateTriadAndCompactVoicings(chord);
  for (const t of triads) {
    const key = fretsKey(t.frets);
    if (!seen.has(key)) {
      seen.add(key);
      results.push(t);
    }
  }

  return results;
}
