import React, { useMemo } from 'react';
import { Printer, X } from 'lucide-react';
import { LabelPreviewData } from '../types';
import { getLabelSizeTitle } from '../data/demoData';

interface LabelPreviewModalProps {
  data: LabelPreviewData | null;
  onClose: () => void;
  onPrint?: (data: LabelPreviewData) => void;
  printerOff?: boolean;
}

export const BarcodeSvg: React.FC<{ value: string; height?: number }> = ({
  value,
  height = 50,
}) => {
  const bars = useMemo(() => {
    const result: Array<{ x: number; w: number }> = [];
    let cursor = 0;
    const seed = value || '2039481029481';
    result.push({ x: cursor, w: 2 });
    cursor += 4;
    result.push({ x: cursor, w: 2 });
    cursor += 5;

    for (let i = 0; i < seed.length * 3; i++) {
      const ch = seed.charCodeAt(i % seed.length);
      const val = (ch * (i + 7) + i * 13) % 7;
      const barW = val === 0 || val === 3 ? 3 : val === 5 ? 2 : 1.5;
      const gapW = val % 2 === 0 ? 2 : 3;
      result.push({ x: cursor, w: barW });
      cursor += barW + gapW;
      if (cursor > 218) break;
    }

    result.push({ x: cursor, w: 2 });
    cursor += 4;
    result.push({ x: cursor, w: 2 });
    return { items: result, totalWidth: cursor + 2 };
  }, [value]);

  return (
    <svg
      viewBox={`0 0 ${bars.totalWidth} ${height}`}
      className="h-auto w-full"
      aria-label={`Штрихкод ${value}`}
    >
      {bars.items.map((bar, idx) => (
        <rect key={idx} x={bar.x} y={0} width={bar.w} height={height} fill="#0B0F17" />
      ))}
    </svg>
  );
};

export const LabelPreviewModal: React.FC<LabelPreviewModalProps> = ({
  data,
  onClose,
  onPrint,
  printerOff = false,
}) => {
  if (!data) return null;

  const isWide = data.labelSize === '58x40';
  const sourceLabel =
    data.marketplace === 'wb'
      ? 'WB'
      : data.marketplace === 'ozon'
        ? 'Ozon'
        : 'Тест';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06090F]/80 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="label-preview-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-[#232D42] bg-[#121826] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#232D42] px-4 py-3">
          <div>
            <h2
              id="label-preview-title"
              className="font-display text-base font-semibold text-[#E6ECF5]"
            >
              Этикетка
            </h2>
            <p className="text-xs text-[#93A1B8]">
              {sourceLabel} · {getLabelSizeTitle(data.labelSize)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#93A1B8] hover:bg-[#182032] hover:text-[#E6ECF5]"
            aria-label="Закрыть"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex justify-center px-5 py-6">
          <div
            className={`w-full rounded-md bg-[#F7F9FC] p-4 text-[#0B0F17] shadow-lg ${
              isWide ? 'max-w-[320px]' : 'max-w-[270px]'
            }`}
          >
            <div className="flex items-start justify-between gap-2 border-b-2 border-[#0B0F17] pb-2">
              <div>
                <div className="font-display text-sm font-extrabold uppercase">
                  {data.marketplace === 'wb'
                    ? 'WILDBERRIES'
                    : data.marketplace === 'ozon'
                      ? 'OZON'
                      : 'ШТРИХ'}
                </div>
                <div className="font-mono text-[11px] text-[#334155]">
                  {data.externalId}
                </div>
              </div>
              <div className="rounded bg-[#0B0F17] px-2 py-0.5 font-mono text-xs font-bold text-[#F7F9FC]">
                {data.sortCode}
              </div>
            </div>

            <div className="py-2.5">
              <div className="text-sm font-bold leading-snug">{data.title}</div>
              <div className="mt-0.5 text-xs text-[#334155]">{data.subtitle}</div>
              {(data.sku || data.qty) && (
                <div className="mt-1.5 flex items-center gap-3 font-mono text-[11px] text-[#334155]">
                  {data.sku && <span>{data.sku}</span>}
                  {data.qty && <span>{data.qty} шт.</span>}
                </div>
              )}
            </div>

            <div className="border-t border-dashed border-[#64748B] pt-2.5">
              <BarcodeSvg value={data.barcode} height={isWide ? 44 : 56} />
              <div className="mt-1 text-center font-mono text-[11px] font-semibold tracking-[0.12em] tabular-nums">
                {data.barcode}
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between border-t border-[#CBD5E1] pt-1.5 text-[10px] text-[#475569]">
              <span>{data.warehouse}</span>
              <span>Пример</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#232D42] px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="h-8 rounded-lg border border-[#232D42] px-3.5 text-xs font-medium text-[#E6ECF5] hover:bg-[#182032]"
          >
            Закрыть
          </button>
          {onPrint && (
            <button
              type="button"
              onClick={() => onPrint(data)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#22E5A8] px-3.5 text-xs font-semibold text-[#07120E] hover:bg-[#3CF0B7]"
            >
              <Printer className="h-3.5 w-3.5" />
              {printerOff ? 'В очередь' : 'Печать'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
