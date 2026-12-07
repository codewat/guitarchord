import React from 'react';
import {
  ChordDefinition,
  FretArray,
  ROLE_COLORS,
  STRING_NAMES,
  findToneInChord,
  getNoteAtPosition,
  getNoteNameGeneric,
} from '../music/theory';

export interface ChordDiagramProps {
  frets: FretArray;
  chord: ChordDefinition;
  displayMode?: 'notes' | 'intervals';
  size?: 'sm' | 'md' | 'lg';
  showStringNames?: boolean;
}

const SIZE_CONFIG = {
  sm: { width: 136, height: 156, dotRadius: 9, fontSize: 8.5, headerSize: 10, fretLabelSize: 9.5 },
  md: { width: 176, height: 200, dotRadius: 11.5, fontSize: 10, headerSize: 11.5, fretLabelSize: 11 },
  lg: { width: 224, height: 254, dotRadius: 14, fontSize: 12, headerSize: 13, fretLabelSize: 12.5 },
};

export const ChordDiagram: React.FC<ChordDiagramProps> = ({
  frets,
  chord,
  displayMode = 'notes',
  size = 'md',
  showStringNames = true,
}) => {
  const cfg = SIZE_CONFIG[size];

  const nonZeroFrets = frets.filter((f): f is number => f !== null && f > 0);
  const minFret = nonZeroFrets.length > 0 ? Math.min(...nonZeroFrets) : 1;
  const maxFret = nonZeroFrets.length > 0 ? Math.max(...nonZeroFrets) : 1;

  // Determine starting fret and number of displayed fret rows
  const isOpenWindow = maxFret <= 4;
  const startFret = isOpenWindow ? 1 : minFret;
  const span = nonZeroFrets.length > 0 ? maxFret - startFret + 1 : 4;
  const numFrets = Math.max(4, Math.min(6, span));

  // SVG coordinate system
  const padLeft = 28;
  const padRight = 16;
  const padTop = 26;
  const padBottom = showStringNames ? 20 : 10;

  const gridWidth = cfg.width - padLeft - padRight;
  const gridHeight = cfg.height - padTop - padBottom;
  const stringSpacing = gridWidth / 5;
  const fretSpacing = gridHeight / numFrets;

  const getStringX = (s: number) => padLeft + s * stringSpacing;
  const getFretY = (rowIndex: number) => padTop + rowIndex * fretSpacing;

  return (
    <svg
      width={cfg.width}
      height={cfg.height}
      viewBox={`0 0 ${cfg.width} ${cfg.height}`}
      className="select-none overflow-visible"
      role="img"
      aria-label={`${chord.symbol} chord diagram`}
    >
      {/* Subtle fretboard backdrop */}
      <rect
        x={padLeft - 2}
        y={padTop}
        width={gridWidth + 4}
        height={gridHeight}
        rx={3}
        fill="#1e1510"
        stroke="#36261d"
        strokeWidth={1}
      />

      {/* Base fret label (when not starting at open nut) */}
      {!isOpenWindow && (
        <text
          x={padLeft - 8}
          y={padTop + fretSpacing * 0.5 + cfg.fretLabelSize * 0.35}
          textAnchor="end"
          fill="#94a3b8"
          fontSize={cfg.fretLabelSize}
          fontWeight={700}
          className="font-mono"
        >
          {startFret}fr
        </text>
      )}

      {/* Horizontal fret lines */}
      {Array.from({ length: numFrets + 1 }).map((_, row) => {
        const y = getFretY(row);
        const isNut = row === 0 && isOpenWindow;
        return (
          <line
            key={`fret-${row}`}
            x1={padLeft - 1}
            y1={y}
            x2={padLeft + gridWidth + 1}
            y2={y}
            stroke={isNut ? '#e2d7c5' : '#4a3d35'}
            strokeWidth={isNut ? 4 : 1.2}
            strokeLinecap="round"
          />
        );
      })}

      {/* Vertical string lines (Low E thicker -> High e thinner) */}
      {Array.from({ length: 6 }).map((_, s) => {
        const x = getStringX(s);
        const thickness = 2.1 - s * 0.24;
        const isMuted = frets[s] === null;
        return (
          <line
            key={`str-${s}`}
            x1={x}
            y1={padTop}
            x2={x}
            y2={padTop + gridHeight}
            stroke={isMuted ? '#3b332f' : '#8b8178'}
            strokeWidth={thickness}
            opacity={isMuted ? 0.55 : 0.9}
          />
        );
      })}

      {/* Open / Muted indicators above nut & fretted dots */}
      {frets.map((fret, s) => {
        const x = getStringX(s);

        if (fret === null) {
          return (
            <text
              key={`top-${s}`}
              x={x}
              y={padTop - 9}
              textAnchor="middle"
              fill="#64748b"
              fontSize={cfg.headerSize}
              fontWeight={700}
            >
              ×
            </text>
          );
        }

        const pc = getNoteAtPosition(s, fret);
        const tone = findToneInChord(chord, pc);
        const fillHex = tone ? ROLE_COLORS[tone.role].hex : '#64748b';
        const strokeHex = tone ? ROLE_COLORS[tone.role].hexLight : '#94a3b8';
        const labelText =
          displayMode === 'intervals' && tone
            ? tone.intervalLabel
            : tone
              ? tone.noteName
              : getNoteNameGeneric(pc, chord.root.preferFlats);

        if (fret === 0) {
          // Open string colored circle with label
          const r = cfg.dotRadius * 0.85;
          const cy = padTop - r - 4;
          return (
            <g key={`open-${s}`}>
              <circle
                cx={x}
                cy={cy}
                r={r}
                fill="#0d0f14"
                stroke={fillHex}
                strokeWidth={2.2}
              />
              <text
                x={x}
                y={cy + cfg.fontSize * 0.34}
                textAnchor="middle"
                fill={strokeHex}
                fontSize={cfg.fontSize * 0.92}
                fontWeight={700}
              >
                {labelText}
              </text>
            </g>
          );
        }

        // Fretted note
        const relativeRow = fret - startFret;
        if (relativeRow < 0 || relativeRow >= numFrets) {
          // If an extreme custom stretch goes outside the 6-row box, clamp and display fret number
          const cy = padTop + (numFrets - 0.5) * fretSpacing;
          return (
            <g key={`dot-${s}`}>
              <circle
                cx={x}
                cy={cy}
                r={cfg.dotRadius}
                fill={fillHex}
                stroke="#ffffff"
                strokeWidth={1.5}
              />
              <text
                x={x}
                y={cy + cfg.fontSize * 0.35}
                textAnchor="middle"
                fill="#ffffff"
                fontSize={cfg.fontSize * 0.88}
                fontWeight={700}
              >
                {fret}
              </text>
            </g>
          );
        }

        const cy = padTop + (relativeRow + 0.5) * fretSpacing;
        return (
          <g key={`dot-${s}`}>
            <circle
              cx={x}
              cy={cy}
              r={cfg.dotRadius}
              fill={fillHex}
              stroke="#ffffff"
              strokeWidth={1.5}
            />
            <text
              x={x}
              y={cy + cfg.fontSize * 0.35}
              textAnchor="middle"
              fill="#ffffff"
              fontSize={labelText.length > 1 ? cfg.fontSize * 0.88 : cfg.fontSize}
              fontWeight={700}
            >
              {labelText}
            </text>
          </g>
        );
      })}

      {/* String names along bottom */}
      {showStringNames &&
        STRING_NAMES.map((name, s) => (
          <text
            key={`sname-${s}`}
            x={getStringX(s)}
            y={cfg.height - 4}
            textAnchor="middle"
            fill={frets[s] === null ? '#475569' : '#94a3b8'}
            fontSize={cfg.headerSize * 0.88}
            fontWeight={600}
            className="font-mono"
          >
            {name}
          </text>
        ))}
    </svg>
  );
};
