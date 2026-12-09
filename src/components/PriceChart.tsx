import React, { useMemo, useState } from 'react';
import type { PricePoint } from '../types';
import { formatINR } from '../utils/portfolio';

interface PriceChartProps {
  symbol: string;
  history: PricePoint[];
  niftyHistory: PricePoint[];
}

export const PriceChart: React.FC<PriceChartProps> = ({ symbol, history, niftyHistory }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [mode, setMode] = useState<'price' | 'relative'>('price');

  const chartData = useMemo(() => {
    if (history.length < 2) return null;

    const niftyMap = new Map(niftyHistory.map((p) => [p.date, p.close]));
    const firstPrice = history[0].close;
    const firstNifty = niftyMap.get(history[0].date) ?? niftyHistory[0]?.close ?? 1;

    let lastValidNifty = firstNifty;
    const series = history.map((pt) => {
      const nClose = niftyMap.get(pt.date) ?? lastValidNifty;
      lastValidNifty = nClose;
      const stockIndexed = ((pt.close - firstPrice) / firstPrice) * 100;
      const niftyIndexed = ((nClose - firstNifty) / firstNifty) * 100;
      return {
        date: pt.date,
        price: pt.close,
        stockIndexed,
        niftyIndexed,
      };
    });

    const width = 760;
    const height = 220;
    const padL = 56;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const values =
      mode === 'price'
        ? series.map((s) => s.price)
        : series.flatMap((s) => [s.stockIndexed, s.niftyIndexed]);

    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const span = maxVal - minVal || 1;
    const yMin = minVal - span * 0.08;
    const yMax = maxVal + span * 0.08;

    const toX = (i: number) => padL + (i / Math.max(1, series.length - 1)) * plotW;
    const toY = (v: number) => padT + plotH - ((v - yMin) / (yMax - yMin)) * plotH;

    const primaryPath = series
      .map((s, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(mode === 'price' ? s.price : s.stockIndexed).toFixed(1)}`)
      .join(' ');

    const areaPath = `${primaryPath} L ${toX(series.length - 1).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${toX(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

    const niftyPath =
      mode === 'relative'
        ? series
            .map((s, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(s.niftyIndexed).toFixed(1)}`)
            .join(' ')
        : '';

    const yTicks = [0, 0.33, 0.66, 1].map((t) => {
      const val = yMin + (yMax - yMin) * (1 - t);
      return { y: padT + plotH * t, val };
    });

    return {
      series,
      width,
      height,
      padL,
      padR,
      padT,
      padB,
      plotW,
      plotH,
      toX,
      toY,
      primaryPath,
      areaPath,
      niftyPath,
      yTicks,
    };
  }, [history, niftyHistory, mode]);

  if (!chartData) {
    return (
      <div className="h-[220px] flex items-center justify-center text-sm text-slate-500 border border-slate-200 rounded-lg bg-white">
        Insufficient historical price bars to render chart.
      </div>
    );
  }

  const activePoint =
    hoverIdx !== null ? chartData.series[hoverIdx] : chartData.series[chartData.series.length - 1];
  const activeX =
    hoverIdx !== null ? chartData.toX(hoverIdx) : chartData.toX(chartData.series.length - 1);
  const activeYVal = mode === 'price' ? activePoint.price : activePoint.stockIndexed;
  const activeY = chartData.toY(activeYVal);

  const isPositivePeriod =
    chartData.series[chartData.series.length - 1].stockIndexed >= 0;
  const strokeColor = isPositivePeriod ? '#059669' : '#DC2626';

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
        <div className="flex items-baseline gap-3">
          <span className="text-xs font-medium text-slate-500">
            90-Day NSE Trend · {activePoint.date}
          </span>
          <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
            {formatINR(activePoint.price)}
          </span>
          <span
            className={`font-mono text-xs tabular-nums ${
              activePoint.stockIndexed >= 0 ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            {symbol.replace('.NS', '')} {activePoint.stockIndexed >= 0 ? '+' : ''}
            {activePoint.stockIndexed.toFixed(2)}%
          </span>
          {mode === 'relative' && (
            <span className="font-mono text-xs text-slate-600 tabular-nums">
              NIFTY 50 {activePoint.niftyIndexed >= 0 ? '+' : ''}
              {activePoint.niftyIndexed.toFixed(2)}%
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md">
          <button
            type="button"
            onClick={() => setMode('price')}
            className={`px-3 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
              mode === 'price'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Price (₹)
          </button>
          <button
            type="button"
            onClick={() => setMode('relative')}
            className={`px-3 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
              mode === 'relative'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            vs NIFTY 50 (%)
          </button>
        </div>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${chartData.width} ${chartData.height}`}
          className="w-full h-[220px] select-none"
          onMouseLeave={() => setHoverIdx(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / rect.width) * chartData.width;
            const norm = (relX - chartData.padL) / chartData.plotW;
            const idx = Math.round(norm * (chartData.series.length - 1));
            setHoverIdx(Math.max(0, Math.min(chartData.series.length - 1, idx)));
          }}
        >
          <defs>
            <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.14" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {chartData.yTicks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={chartData.padL}
                y1={tick.y}
                x2={chartData.width - chartData.padR}
                y2={tick.y}
                stroke="#E2E8F0"
                strokeDasharray="3 3"
              />
              <text
                x={chartData.padL - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[10px] font-mono"
              >
                {mode === 'price'
                  ? `₹${Math.round(tick.val)}`
                  : `${tick.val >= 0 ? '+' : ''}${tick.val.toFixed(1)}%`}
              </text>
            </g>
          ))}

          {mode === 'price' && (
            <path d={chartData.areaPath} fill="url(#priceFill)" />
          )}

          {mode === 'relative' && chartData.niftyPath && (
            <path
              d={chartData.niftyPath}
              fill="none"
              stroke="#64748B"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
          )}

          <path
            d={chartData.primaryPath}
            fill="none"
            stroke={strokeColor}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          <line
            x1={activeX}
            y1={chartData.padT}
            x2={activeX}
            y2={chartData.padT + chartData.plotH}
            stroke="#94A3B8"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
          <circle
            cx={activeX}
            cy={activeY}
            r="4"
            fill="#FFFFFF"
            stroke={strokeColor}
            strokeWidth="2"
          />

          {[0, Math.floor(chartData.series.length / 2), chartData.series.length - 1].map((idx) => (
            <text
              key={idx}
              x={chartData.toX(idx)}
              y={chartData.height - 6}
              textAnchor={idx === 0 ? 'start' : idx === chartData.series.length - 1 ? 'end' : 'middle'}
              className="fill-slate-400 text-[10px] font-mono"
            >
              {chartData.series[idx].date}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
};
