import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Plus,
  RotateCw,
  X,
} from 'lucide-react';
import { MatrixTint, Order, ShiftNote } from '../types';
import { formatRub } from '../data/demoData';
import { MATRIX_TINTS } from './MatrixClockWidget';

/* 1. Day Progress Widget (План дня) */
interface DayProgressWidgetProps {
  orders: Order[];
  tint: MatrixTint;
  onShowRemaining: () => void;
}

export const DayProgressWidget: React.FC<DayProgressWidgetProps> = ({
  orders,
  tint,
  onShowRemaining,
}) => {
  const cfg = MATRIX_TINTS[tint];
  const total = orders.length;
  const doneCount = orders.filter(
    (o) => o.status === 'printed' || o.status === 'shipped'
  ).length;
  const doneSum = orders
    .filter((o) => o.status === 'printed' || o.status === 'shipped')
    .reduce((sum, o) => sum + o.totalRub, 0);
  const remaining = Math.max(total - doneCount, 0);

  return (
    <button
      type="button"
      onClick={onShowRemaining}
      className="group w-full rounded-xl border border-[#1E2738] bg-[#080B12] px-3 py-2.5 text-left transition-colors duration-200 hover:border-[#2F3C56]"
      title="Показать оставшиеся заказы"
    >
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-medium text-[#93A1B8]">План дня</span>
        <span
          className="font-mono font-semibold tabular-nums"
          style={{ color: cfg.active }}
        >
          {doneCount}/{total}
        </span>
      </div>

      {/* Discrete LED segment bar — 1 segment per order */}
      <div className="mt-2 flex items-center gap-[3px]" aria-hidden="true">
        {orders.map((order) => {
          const isDone = order.status === 'printed' || order.status === 'shipped';
          const isBlocked = order.status === 'needs_review';
          return (
            <span
              key={order.id}
              className="block h-[7px] flex-1 rounded-[1.5px] transition-all duration-300"
              style={
                isDone
                  ? {
                      backgroundColor: cfg.active,
                      boxShadow: `0 0 6px ${cfg.glow}`,
                    }
                  : isBlocked
                    ? { backgroundColor: '#F5B749' }
                    : { backgroundColor: 'rgba(255,255,255,0.08)' }
              }
            />
          );
        })}
      </div>

      <div className="mt-2 flex items-center justify-between text-[11px]">
        <span className="font-mono text-[#E6ECF5] tabular-nums">
          {formatRub(doneSum)}
        </span>
        <span className="inline-flex items-center gap-0.5 text-[#66758F] transition-colors group-hover:text-[#E6ECF5]">
          {remaining > 0 ? `Осталось ${remaining}` : 'Всё готово'}
          <ArrowUpRight className="h-3 w-3" />
        </span>
      </div>
    </button>
  );
};

/* 2. Drop-off Countdown Widget (До сдачи в ПВЗ) */
interface DropoffCountdownWidgetProps {
  tint: MatrixTint;
  onOpenShipments: () => void;
}

export const DropoffCountdownWidget: React.FC<DropoffCountdownWidgetProps> = ({
  tint,
  onOpenShipments,
}) => {
  const [target, setTarget] = useState<'wb' | 'ozon'>('wb');
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const cutoffHour = target === 'wb' ? 18 : 19;
  const startHour = 8;

  const deadline = new Date(now);
  deadline.setHours(cutoffHour, 0, 0, 0);

  let isTomorrow = false;
  if (deadline.getTime() <= now.getTime()) {
    deadline.setDate(deadline.getDate() + 1);
    isTomorrow = true;
  }

  const diffSec = Math.max(
    0,
    Math.floor((deadline.getTime() - now.getTime()) / 1000)
  );
  const hh = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const mm = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const ss = String(diffSec % 60).padStart(2, '0');

  const isUrgent = !isTomorrow && diffSec < 2 * 3600;
  const cfg = MATRIX_TINTS[tint];
  const activeColor = isUrgent ? '#F5B749' : cfg.active;

  // Elapsed percentage between 08:00 and cutoff
  const windowTotal = (cutoffHour - startHour) * 3600;
  const elapsedPct = isTomorrow
    ? 0
    : Math.min(100, Math.max(0, ((windowTotal - diffSec) / windowTotal) * 100));

  return (
    <div className="rounded-xl border border-[#1E2738] bg-[#080B12] px-3 py-2.5 transition-colors duration-200 hover:border-[#2F3C56]">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenShipments}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#93A1B8] transition-colors hover:text-[#E6ECF5]"
        >
          До сдачи
          <ArrowUpRight className="h-3 w-3" />
        </button>

        <div className="inline-flex items-center rounded-md bg-[#111622] p-0.5 text-[10px]">
          <button
            type="button"
            onClick={() => setTarget('wb')}
            className={`rounded px-1.5 py-0.5 font-semibold transition-colors ${
              target === 'wb'
                ? 'bg-[#1D273B] text-[#D97AF5]'
                : 'text-[#66758F] hover:text-[#E6ECF5]'
            }`}
          >
            WB
          </button>
          <button
            type="button"
            onClick={() => setTarget('ozon')}
            className={`rounded px-1.5 py-0.5 font-semibold transition-colors ${
              target === 'ozon'
                ? 'bg-[#1D273B] text-[#5BA4FF]'
                : 'text-[#66758F] hover:text-[#E6ECF5]'
            }`}
          >
            Ozon
          </button>
        </div>
      </div>

      <div
        className="mt-1.5 font-mono text-[19px] font-semibold tracking-[0.06em] tabular-nums transition-colors"
        style={{ color: activeColor }}
      >
        {hh}:{mm}:{ss}
      </div>

      {/* Thin smooth day window progress bar */}
      <div className="mt-1.5 h-[4px] w-full overflow-hidden rounded-[2px] bg-white/[0.07]">
        <div
          className="h-full rounded-[2px] transition-all duration-500"
          style={{
            width: `${elapsedPct}%`,
            backgroundColor: activeColor,
          }}
        />
      </div>

      <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#66758F]">
        <span>{isTomorrow ? 'Завтра' : 'Сегодня'}</span>
        <span className="font-mono tabular-nums">до {cutoffHour}:00</span>
      </div>
    </div>
  );
};

/* 3. Thermal Label Roll Gauge (Запас этикеток) */
interface LabelRollWidgetProps {
  remaining: number;
  capacity: number;
  tint: MatrixTint;
  onRefill: () => void;
}

export const LabelRollWidget: React.FC<LabelRollWidgetProps> = ({
  remaining,
  capacity,
  tint,
  onRefill,
}) => {
  const [spinning, setSpinning] = useState(false);
  const segments = 16;
  const ratio = capacity > 0 ? Math.max(0, Math.min(1, remaining / capacity)) : 0;
  const filledSegments = Math.round(ratio * segments);
  const isCritical = remaining <= 25;
  const isLow = remaining <= 75;
  const cfg = MATRIX_TINTS[tint];
  const barColor = isCritical ? '#F87171' : isLow ? '#F5B749' : cfg.active;

  const handleRefillClick = () => {
    setSpinning(true);
    onRefill();
    window.setTimeout(() => setSpinning(false), 450);
  };

  return (
    <div className="rounded-xl border border-[#1E2738] bg-[#080B12] px-3 py-2.5 transition-colors duration-200 hover:border-[#2F3C56]">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-medium text-[#93A1B8]">Рулон</span>
        <span
          className="font-mono font-semibold tabular-nums transition-colors"
          style={{ color: barColor }}
        >
          {remaining}
          <span className="font-normal text-[#66758F]">/{capacity}</span>
        </span>
      </div>

      {/* Matrix segmented fuel gauge */}
      <div className="mt-2 flex items-center gap-[2px]" aria-hidden="true">
        {Array.from({ length: segments }).map((_, idx) => {
          const on = idx < filledSegments;
          return (
            <span
              key={idx}
              className="block h-[7px] flex-1 rounded-[1.5px] transition-all duration-300"
              style={
                on
                  ? { backgroundColor: barColor }
                  : { backgroundColor: 'rgba(255,255,255,0.07)' }
              }
            />
          );
        })}
      </div>

      <div className="mt-2 flex items-center justify-between text-[10px]">
        <span className={isLow ? 'font-medium text-[#F5B749]' : 'text-[#66758F]'}>
          {isCritical
            ? 'Почти пусто'
            : isLow
              ? 'Скоро замена'
              : 'Ленты хватает'}
        </span>
        <button
          type="button"
          onClick={handleRefillClick}
          className="inline-flex items-center gap-1 font-medium text-[#93A1B8] transition-colors hover:text-[#E6ECF5]"
        >
          <RotateCw
            className={`h-2.5 w-2.5 transition-transform duration-300 ${
              spinning ? 'rotate-180' : ''
            }`}
          />
          Новый
        </button>
      </div>
    </div>
  );
};

/* 4. Shift Notes Checklist (Заметки на смену) */
interface ShiftNotesWidgetProps {
  notes: ShiftNote[];
  tint: MatrixTint;
  onAddNote: (text: string) => void;
  onToggleNote: (id: string) => void;
  onDeleteNote: (id: string) => void;
}

export const ShiftNotesWidget: React.FC<ShiftNotesWidgetProps> = ({
  notes,
  tint,
  onAddNote,
  onToggleNote,
  onDeleteNote,
}) => {
  const [draft, setDraft] = useState('');
  const cfg = MATRIX_TINTS[tint];
  const openCount = notes.filter((n) => !n.done).length;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onAddNote(trimmed);
    setDraft('');
  };

  return (
    <div className="rounded-xl border border-[#1E2738] bg-[#080B12] px-3 py-2.5 transition-colors duration-200 hover:border-[#2F3C56]">
      <div className="mb-2 flex items-center justify-between text-[11px]">
        <span className="font-medium text-[#93A1B8]">Заметки</span>
        <span
          className="font-mono text-[10px] font-semibold tabular-nums"
          style={{ color: openCount > 0 ? cfg.active : '#66758F' }}
        >
          {openCount}
        </span>
      </div>

      {notes.length > 0 && (
        <ul className="mb-2 max-h-[112px] space-y-1.5 overflow-y-auto pr-0.5">
          {notes.map((note) => (
            <li
              key={note.id}
              className="group/note flex items-start justify-between gap-1.5 text-xs"
            >
              <button
                type="button"
                onClick={() => onToggleNote(note.id)}
                className="flex min-w-0 flex-1 items-start gap-2 text-left"
              >
                <span
                  className="mt-[2px] flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border transition-colors"
                  style={
                    note.done
                      ? {
                          backgroundColor: cfg.active,
                          borderColor: cfg.active,
                          color: '#07120E',
                        }
                      : {
                          borderColor: '#2F3C56',
                          backgroundColor: 'transparent',
                        }
                  }
                >
                  {note.done && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                </span>
                <span
                  className={`leading-snug transition-colors ${
                    note.done
                      ? 'text-[#66758F] line-through'
                      : 'text-[#DCE4F0]'
                  }`}
                >
                  {note.text}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onDeleteNote(note.id)}
                className="mt-0.5 shrink-0 text-[#66758F] opacity-0 transition-opacity hover:text-[#F87171] group-hover/note:opacity-100 focus:opacity-100"
                aria-label="Удалить заметку"
              >
                <X className="h-3 w-3" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={submit} className="flex items-center gap-1.5 border-t border-[#182032] pt-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Новая заметка..."
          className="h-6 min-w-0 flex-1 bg-transparent text-[11px] text-[#E6ECF5] placeholder-[#66758F] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#182032] text-[#93A1B8] transition-colors hover:text-[#E6ECF5] disabled:opacity-40"
          aria-label="Добавить заметку"
        >
          <Plus className="h-3 w-3" />
        </button>
      </form>
    </div>
  );
};
