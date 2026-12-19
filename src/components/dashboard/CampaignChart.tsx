import React, { useMemo, useState } from 'react';
import { BarChart3, LineChart } from 'lucide-react';
import type { CampaignTimePoint } from '../../types';
import { formatNumber } from '../../utils/dashboardData';
import { Skeleton } from '../common/Skeleton';

interface CampaignChartProps {
  data: CampaignTimePoint[];
  rangeLabel: string;
  loading?: boolean;
}

export const CampaignChart: React.FC<CampaignChartProps> = ({
  data,
  rangeLabel,
  loading = false,
}) => {
  const [chartType, setChartType] = useState<'bar' | 'line'>('bar');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const maxValue = useMemo(() => {
    const max = Math.max(
      100,
      ...data.flatMap((d) => [d.whatsapp, d.email])
    );
    return Math.ceil(max / 500) * 500;
  }, [data]);

  const yTicks = useMemo(() => {
    return [0, 0.25, 0.5, 0.75, 1].map((ratio) => Math.round(maxValue * ratio));
  }, [maxValue]);

  const svgWidth = 680;
  const svgHeight = 250;
  const padLeft = 52;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 34;
  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;

  const getY = (val: number) =>
    padTop + plotHeight - (val / maxValue) * plotHeight;

  const stepWidth = plotWidth / Math.max(data.length, 1);

  const linePaths = useMemo(() => {
    if (data.length === 0) return { wa: '', em: '' };
    const waPoints = data.map((d, i) => {
      const x = padLeft + i * stepWidth + stepWidth / 2;
      const y = getY(d.whatsapp);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    });
    const emPoints = data.map((d, i) => {
      const x = padLeft + i * stepWidth + stepWidth / 2;
      const y = getY(d.email);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    });
    return { wa: waPoints.join(' '), em: emPoints.join(' ') };
  }, [data, stepWidth, maxValue]);

  const activePoint =
    hoveredIndex !== null ? data[hoveredIndex] ?? null : null;

  if (loading) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-8 w-36" />
        </div>
        <Skeleton className="mt-5 h-56 w-full rounded-lg" />
      </section>
    );
  }

  return (
    <section
      aria-label="Campaign performance over time"
      className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            Campaign Activity Over Time
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {rangeLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
          {/* Legend */}
          <div className="flex items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-sm bg-emerald-500"
                aria-hidden="true"
              />
              WhatsApp
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-sm bg-blue-600 dark:bg-blue-500"
                aria-hidden="true"
              />
              Email
            </span>
          </div>

          {/* Chart Mode Segmented Control */}
          <div
            role="group"
            aria-label="Chart visualization type"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-950"
          >
            <button
              type="button"
              onClick={() => setChartType('bar')}
              aria-pressed={chartType === 'bar'}
              className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                chartType === 'bar'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bars</span>
            </button>
            <button
              type="button"
              onClick={() => setChartType('line')}
              aria-pressed={chartType === 'line'}
              className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                chartType === 'line'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <LineChart className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Trend</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Inspect Bar */}
      <div className="mt-3 flex min-h-[28px] items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-xs dark:bg-slate-800/50">
        {activePoint ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {activePoint.label}
            </span>
            <span className="text-emerald-700 dark:text-emerald-400">
              WhatsApp: {formatNumber(activePoint.whatsapp)}
            </span>
            <span className="text-blue-700 dark:text-blue-400">
              Email: {formatNumber(activePoint.email)}
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              Delivery: {activePoint.deliveredRate}%
            </span>
          </div>
        ) : (
          <span className="text-slate-500 dark:text-slate-400">
            Hover or tap any interval below to inspect channel send volumes.
          </span>
        )}
      </div>

      {/* Responsive SVG Chart */}
      <div className="mt-3 w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label="WhatsApp and Email campaign volume chart"
        >
          {/* Horizontal Gridlines & Y-Axis */}
          {yTicks.map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={svgWidth - padRight}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeDasharray={tick === 0 ? undefined : '3 3'}
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-slate-500 dark:fill-slate-400 font-mono text-[10px]"
                >
                  {tick >= 1000 ? `${(tick / 1000).toFixed(tick % 1000 === 0 ? 0 : 1)}k` : tick}
                </text>
              </g>
            );
          })}

          {/* Bar Chart View */}
          {chartType === 'bar' &&
            data.map((point, index) => {
              const groupCenter = padLeft + index * stepWidth + stepWidth / 2;
              const barWidth = Math.min(20, stepWidth * 0.28);
              const gap = 4;
              const waHeight = (point.whatsapp / maxValue) * plotHeight;
              const emHeight = (point.email / maxValue) * plotHeight;
              const isActive = hoveredIndex === index;

              return (
                <g
                  key={point.label}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onClick={() => setHoveredIndex(index)}
                  className="cursor-pointer"
                >
                  {isActive && (
                    <rect
                      x={padLeft + index * stepWidth + 4}
                      y={padTop}
                      width={Math.max(stepWidth - 8, 12)}
                      height={plotHeight}
                      rx="4"
                      className="fill-slate-100/80 dark:fill-slate-800/60"
                    />
                  )}
                  <rect
                    x={groupCenter - barWidth - gap / 2}
                    y={padTop + plotHeight - waHeight}
                    width={barWidth}
                    height={Math.max(waHeight, 2)}
                    rx="3"
                    className="fill-emerald-500 transition-opacity duration-150"
                    opacity={hoveredIndex === null || isActive ? 1 : 0.55}
                  />
                  <rect
                    x={groupCenter + gap / 2}
                    y={padTop + plotHeight - emHeight}
                    width={barWidth}
                    height={Math.max(emHeight, 2)}
                    rx="3"
                    className="fill-blue-600 dark:fill-blue-500 transition-opacity duration-150"
                    opacity={hoveredIndex === null || isActive ? 1 : 0.55}
                  />
                  <text
                    x={groupCenter}
                    y={svgHeight - 10}
                    textAnchor="middle"
                    className="fill-slate-600 dark:fill-slate-400 text-[11px] font-medium"
                  >
                    {point.label}
                  </text>
                </g>
              );
            })}

          {/* Line Chart View */}
          {chartType === 'line' && (
            <>
              <path
                d={linePaths.wa}
                fill="none"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="stroke-emerald-500"
              />
              <path
                d={linePaths.em}
                fill="none"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="stroke-blue-600 dark:stroke-blue-500"
              />
              {data.map((point, index) => {
                const cx = padLeft + index * stepWidth + stepWidth / 2;
                const waY = getY(point.whatsapp);
                const emY = getY(point.email);
                const isActive = hoveredIndex === index;

                return (
                  <g
                    key={point.label}
                    onMouseEnter={() => setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    onClick={() => setHoveredIndex(index)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={padLeft + index * stepWidth}
                      y={padTop}
                      width={stepWidth}
                      height={plotHeight}
                      fill="transparent"
                    />
                    {isActive && (
                      <line
                        x1={cx}
                        y1={padTop}
                        x2={cx}
                        y2={padTop + plotHeight}
                        className="stroke-slate-300 dark:stroke-slate-700"
                        strokeDasharray="3 3"
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={waY}
                      r={isActive ? 5 : 3.5}
                      className="fill-emerald-500 stroke-white dark:stroke-slate-900"
                      strokeWidth="1.5"
                    />
                    <circle
                      cx={cx}
                      cy={emY}
                      r={isActive ? 5 : 3.5}
                      className="fill-blue-600 dark:fill-blue-500 stroke-white dark:stroke-slate-900"
                      strokeWidth="1.5"
                    />
                    <text
                      x={cx}
                      y={svgHeight - 10}
                      textAnchor="middle"
                      className="fill-slate-600 dark:fill-slate-400 text-[11px] font-medium"
                    >
                      {point.label}
                    </text>
                  </g>
                );
              })}
            </>
          )}
        </svg>
      </div>
    </section>
  );
};
