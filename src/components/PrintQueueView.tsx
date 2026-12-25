import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  Printer,
  RotateCcw,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { AppSettings, PrintJob, PrintJobStatus } from '../types';
import { getLabelSizeTitle } from '../data/demoData';

interface PrintQueueViewProps {
  jobs: PrintJob[];
  settings: AppSettings;
  printerOff: boolean;
  onToggleAutoPrint: () => void;
  onTestPrint: () => void;
  onReprintJob: (job: PrintJob) => void;
  onFlushWaitingJobs: () => void;
  onTurnOnPrinter: () => void;
  onPreviewJob: (job: PrintJob) => void;
  onOpenMarkingFromJob: (orderId: string) => void;
}

export const PrintQueueView: React.FC<PrintQueueViewProps> = ({
  jobs,
  settings,
  printerOff,
  onToggleAutoPrint,
  onTestPrint,
  onReprintJob,
  onFlushWaitingJobs,
  onTurnOnPrinter,
  onPreviewJob,
  onOpenMarkingFromJob,
}) => {
  const [filter, setFilter] = useState<'all' | PrintJobStatus>('all');

  const counts = useMemo(
    () => ({
      all: jobs.length,
      waiting: jobs.filter((j) => j.status === 'waiting').length,
      sent: jobs.filter((j) => j.status === 'sent').length,
      check: jobs.filter((j) => j.status === 'check').length,
      done: jobs.filter((j) => j.status === 'done').length,
    }),
    [jobs]
  );

  const visibleJobs = useMemo(
    () => (filter === 'all' ? jobs : jobs.filter((j) => j.status === filter)),
    [jobs, filter]
  );

  const renderStatus = (job: PrintJob) => {
    switch (job.status) {
      case 'waiting':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#38BDF8] whitespace-nowrap">
            <Clock className="h-3.5 w-3.5" />
            В очереди
          </span>
        );
      case 'sent':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#22E5A8] whitespace-nowrap">
            <Send className="h-3.5 w-3.5" />
            Печатается
          </span>
        );
      case 'check':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#F5B749] whitespace-nowrap">
            <ShieldAlert className="h-3.5 w-3.5" />
            Нужен код
          </span>
        );
      case 'done':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#93A1B8] whitespace-nowrap">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#22E5A8]" />
            Готово
          </span>
        );
    }
  };

  return (
    <div className="space-y-3">
      {/* Compact printer bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#232D42] bg-[#121826] px-4 py-3">
        <div className="flex items-center gap-3">
          {printerOff ? (
            <AlertTriangle className="h-5 w-5 shrink-0 text-[#F87171]" />
          ) : (
            <Printer className="h-5 w-5 shrink-0 text-[#22E5A8]" />
          )}
          <div>
            <div className="text-sm font-semibold text-[#E6ECF5]">
              {settings.printerName}
            </div>
            <div
              className={`text-xs ${
                printerOff ? 'text-[#F87171]' : 'text-[#93A1B8]'
              }`}
            >
              {printerOff
                ? 'Выключен'
                : `Готов · ${getLabelSizeTitle(settings.labelSize)}`}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 text-xs text-[#E6ECF5]">
            <span>Печатать сразу</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.autoPrint}
              aria-label="Печатать сразу"
              onClick={onToggleAutoPrint}
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                settings.autoPrint ? 'bg-[#22E5A8]' : 'bg-[#232D42]'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-[#0B0F17] transition-transform ${
                  settings.autoPrint ? 'translate-x-[18px]' : 'translate-x-[3px]'
                }`}
              />
            </button>
          </div>

          <button
            type="button"
            onClick={onTestPrint}
            className="h-8 rounded-lg border border-[#2F3C56] bg-[#182032] px-3 text-xs font-medium text-[#E6ECF5] hover:border-[#38BDF8] hover:text-[#38BDF8] whitespace-nowrap"
          >
            Тест
          </button>

          {printerOff ? (
            <button
              type="button"
              onClick={onTurnOnPrinter}
              className="h-8 rounded-lg bg-[#22E5A8] px-3 text-xs font-semibold text-[#07120E] hover:bg-[#3CF0B7] whitespace-nowrap"
            >
              Включить
            </button>
          ) : (
            counts.waiting > 0 && (
              <button
                type="button"
                onClick={onFlushWaitingJobs}
                className="h-8 rounded-lg bg-[#22E5A8] px-3 text-xs font-semibold text-[#07120E] hover:bg-[#3CF0B7] whitespace-nowrap tabular-nums"
              >
                Печать очереди ({counts.waiting})
              </button>
            )
          )}
        </div>
      </div>

      {/* Filters */}
      <div
        className="inline-flex h-8 items-center gap-0.5 overflow-x-auto rounded-lg border border-[#232D42] bg-[#121826] p-0.5"
        role="tablist"
      >
        {(
          [
            { value: 'all', label: 'Все' },
            { value: 'waiting', label: 'В очереди' },
            { value: 'check', label: 'Проблема' },
            { value: 'done', label: 'Готово' },
          ] as const
        ).map((tab) => {
          const active = filter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.value)}
              className={`inline-flex h-full items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#1D273B] text-[#E6ECF5]'
                  : 'text-[#93A1B8] hover:text-[#E6ECF5]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  active ? 'text-[#22E5A8]' : 'text-[#66758F]'
                }`}
              >
                {counts[tab.value]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Queue list */}
      <div className="overflow-hidden rounded-xl border border-[#232D42] bg-[#121826]">
        {visibleJobs.length === 0 ? (
          <div className="px-4 py-12 text-center text-xs text-[#93A1B8]">
            Пусто
          </div>
        ) : (
          <div className="divide-y divide-[#232D42]">
            {visibleJobs.map((job) => (
              <div
                key={job.id}
                className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[#161E2F]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-sm font-medium text-[#E6ECF5]">
                    <span className="truncate">{job.title}</span>
                    {job.errorNote && (
                      <span className="hidden text-xs font-normal text-[#F5B749] sm:inline">
                        · {job.errorNote}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[#93A1B8]">
                    {job.marketplace === 'wb' && (
                      <span className="font-semibold text-[#D97AF5]">WB</span>
                    )}
                    {job.marketplace === 'ozon' && (
                      <span className="font-semibold text-[#5BA4FF]">Ozon</span>
                    )}
                    <span className="truncate">{job.subtitle}</span>
                    <span className="font-mono text-[#66758F] tabular-nums">
                      {job.createdAt}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <div className="hidden sm:block">{renderStatus(job)}</div>
                  <button
                    type="button"
                    onClick={() => onPreviewJob(job)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#232D42] text-[#93A1B8] hover:bg-[#182032] hover:text-[#E6ECF5]"
                    aria-label="Макет"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  {job.status === 'check' && job.orderId ? (
                    <button
                      type="button"
                      onClick={() => onOpenMarkingFromJob(job.orderId!)}
                      className="h-8 rounded-lg bg-[#F5B749] px-3 text-xs font-semibold text-[#140E02] hover:bg-[#F7C56B] whitespace-nowrap"
                    >
                      Добавить код
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onReprintJob(job)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#232D42] px-2.5 text-xs font-medium text-[#E6ECF5] hover:border-[#22E5A8] hover:text-[#22E5A8] whitespace-nowrap"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Ещё раз
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
