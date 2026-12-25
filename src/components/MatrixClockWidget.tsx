import React, { useEffect, useState } from 'react';
import { MatrixTint } from '../types';

export const MATRIX_TINTS: Record<
  MatrixTint,
  {
    active: string;
    soft: string;
    glow: string;
    label: string;
  }
> = {
  mint: {
    active: '#22E5A8',
    soft: 'rgba(34, 229, 168, 0.14)',
    glow: 'rgba(34, 229, 168, 0.45)',
    label: 'Мята',
  },
  cyan: {
    active: '#38BDF8',
    soft: 'rgba(56, 189, 248, 0.14)',
    glow: 'rgba(56, 189, 248, 0.45)',
    label: 'Лёд',
  },
  amber: {
    active: '#F5B749',
    soft: 'rgba(245, 183, 73, 0.14)',
    glow: 'rgba(245, 183, 73, 0.45)',
    label: 'Янтарь',
  },
};

// Crisp 5x7 dot-matrix font (no diagonal slash in '0' so digits stay distinct)
const DIGIT_BITMAPS: Record<string, number[][]> = {
  '0': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  '1': [
    [0, 0, 1, 0, 0],
    [0, 1, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 1, 1, 1, 0],
  ],
  '2': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [0, 0, 0, 0, 1],
    [0, 0, 1, 1, 0],
    [0, 1, 0, 0, 0],
    [1, 0, 0, 0, 0],
    [1, 1, 1, 1, 1],
  ],
  '3': [
    [1, 1, 1, 1, 0],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 0, 1],
    [1, 1, 1, 1, 0],
  ],
  '4': [
    [0, 0, 0, 1, 0],
    [0, 0, 1, 1, 0],
    [0, 1, 0, 1, 0],
    [1, 0, 0, 1, 0],
    [1, 1, 1, 1, 1],
    [0, 0, 0, 1, 0],
    [0, 0, 0, 1, 0],
  ],
  '5': [
    [1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0],
    [1, 1, 1, 1, 0],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  '6': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 0],
    [1, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  '7': [
    [1, 1, 1, 1, 1],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 1, 0],
    [0, 0, 1, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 1, 0, 0, 0],
  ],
  '8': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  '9': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 1],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
};

const WEEKDAYS_RU = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const MONTHS_RU = [
  'янв',
  'фев',
  'мар',
  'апр',
  'мая',
  'июн',
  'июл',
  'авг',
  'сен',
  'окт',
  'ноя',
  'дек',
];

const PIXEL_PITCH = 4;
const PIXEL_SIZE = 3.05;
const DIGIT_WIDTH = 4 * PIXEL_PITCH + PIXEL_SIZE; // 19.05
const DIGIT_PAIR_GAP = 4.6;
const COLON_PAD = 3.6;
const COLON_WIDTH = PIXEL_SIZE;
const PAIR_WIDTH = DIGIT_WIDTH * 2 + DIGIT_PAIR_GAP; // 42.7
const COLON_BLOCK = COLON_PAD * 2 + COLON_WIDTH; // 10.25
const TOTAL_WIDTH = PAIR_WIDTH * 3 + COLON_BLOCK * 2; // 148.6
const TOTAL_HEIGHT = 6 * PIXEL_PITCH + PIXEL_SIZE; // 27.05

interface MatrixClockWidgetProps {
  tint: MatrixTint;
  onCycleTint: () => void;
}

export const MatrixClockWidget: React.FC<MatrixClockWidgetProps> = ({
  tint,
  onCycleTint,
}) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const hours = String(now.getHours()).padStart(2, '0');
  const mins = String(now.getMinutes()).padStart(2, '0');
  const secs = String(now.getSeconds()).padStart(2, '0');
  const colonOn = now.getSeconds() % 2 === 0;
  const dateStr = `${WEEKDAYS_RU[now.getDay()]}, ${now.getDate()} ${MONTHS_RU[now.getMonth()]}`;
  const cfg = MATRIX_TINTS[tint];

  const chars: Array<{ kind: 'digit' | 'colon'; value: string; x: number }> = [
    { kind: 'digit', value: hours[0], x: 0 },
    { kind: 'digit', value: hours[1], x: DIGIT_WIDTH + DIGIT_PAIR_GAP },
    { kind: 'colon', value: ':', x: PAIR_WIDTH + COLON_PAD },
    { kind: 'digit', value: mins[0], x: PAIR_WIDTH + COLON_BLOCK },
    {
      kind: 'digit',
      value: mins[1],
      x: PAIR_WIDTH + COLON_BLOCK + DIGIT_WIDTH + DIGIT_PAIR_GAP,
    },
    { kind: 'colon', value: ':', x: PAIR_WIDTH * 2 + COLON_BLOCK + COLON_PAD },
    { kind: 'digit', value: secs[0], x: PAIR_WIDTH * 2 + COLON_BLOCK * 2 },
    {
      kind: 'digit',
      value: secs[1],
      x: PAIR_WIDTH * 2 + COLON_BLOCK * 2 + DIGIT_WIDTH + DIGIT_PAIR_GAP,
    },
  ];

  return (
    <button
      type="button"
      onClick={onCycleTint}
      title="Сменить цвет подсветки"
      className="group w-full rounded-xl border border-[#1E2738] bg-[#080B12] px-2.5 py-2.5 text-left transition-colors duration-200 hover:border-[#2F3C56]"
      aria-label={`Время ${hours}:${mins}:${secs}, ${dateStr}. Нажмите для смены цвета`}
    >
      {/* Unified precision SVG dot-matrix display for HH:MM:SS */}
      <div className="rounded-lg bg-[#05070C] px-1.5 py-2 ring-1 ring-inset ring-white/[0.04]">
        <svg
          viewBox={`-2 -2 ${TOTAL_WIDTH + 4} ${TOTAL_HEIGHT + 4}`}
          className="block h-auto w-full"
          aria-hidden="true"
        >
          <defs>
            <filter id="matrix-led-glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="0.9" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {chars.map((item, idx) => {
            if (item.kind === 'colon') {
              return [2, 4].map((row) => (
                <rect
                  key={`colon-${idx}-${row}`}
                  x={item.x}
                  y={row * PIXEL_PITCH}
                  width={PIXEL_SIZE}
                  height={PIXEL_SIZE}
                  rx={0.65}
                  fill={colonOn ? cfg.active : 'rgba(255,255,255,0.06)'}
                  filter={colonOn ? 'url(#matrix-led-glow)' : undefined}
                  style={{ transition: 'fill 180ms ease, opacity 180ms ease' }}
                />
              ));
            }

            const bitmap = DIGIT_BITMAPS[item.value] ?? DIGIT_BITMAPS['0'];
            return bitmap.map((row, rIdx) =>
              row.map((on, cIdx) => (
                <rect
                  key={`d-${idx}-${rIdx}-${cIdx}`}
                  x={item.x + cIdx * PIXEL_PITCH}
                  y={rIdx * PIXEL_PITCH}
                  width={PIXEL_SIZE}
                  height={PIXEL_SIZE}
                  rx={0.65}
                  fill={on ? cfg.active : 'rgba(255,255,255,0.045)'}
                  filter={on ? 'url(#matrix-led-glow)' : undefined}
                  style={{ transition: 'fill 160ms ease' }}
                />
              ))
            );
          })}
        </svg>
      </div>

      {/* Bottom row: clean date + subtle tint label */}
      <div className="mt-2 flex items-center justify-between px-0.5 text-[11px]">
        <span className="font-medium text-[#93A1B8]">{dateStr}</span>
        <span
          className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium transition-colors"
          style={{ color: cfg.active }}
        >
          <span
            className="h-1.5 w-1.5 rounded-[1px]"
            style={{ backgroundColor: cfg.active }}
          />
          {cfg.label}
        </span>
      </div>
    </button>
  );
};
