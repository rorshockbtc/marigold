"use client";

import React, { useRef, useMemo } from 'react';
import { ResponsiveScatterPlot } from '@nivo/scatterplot';
import { ResponsiveBar } from '@nivo/bar';
import { ResponsiveLine } from '@nivo/line';
import { Download, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  formatCivicNumber,
  renderSocialChartCardDataUrl,
  triggerPngDownload,
} from '@/lib/storytelling/socialCardRenderer';

interface EditorialChartConfig {
  xKey?: string;
  xAxisKey?: string;
  yKey?: string;
  yAxisKey?: string;
  yKeys?: string[];
  seriesKeys?: string[];
  xAxisLabel?: string;
  yAxisLabel?: string;
  unitLabel?: string;
  sourceLine?: string;
  sha256?: string;
  title?: string;
}

interface EditorialChartProps {
  chartType: string;
  data: any[];
  config?: EditorialChartConfig;
}

const ARCHIVAL_NIVO_THEME = {
  background: 'transparent',
  text: {
    fontSize: 12,
    fill: '#44403C',
    fontFamily: 'ui-sans-serif, system-ui, -apple-system, sans-serif',
  },
  axis: {
    domain: { line: { stroke: '#D6CEBA', strokeWidth: 1 } },
    legend: { text: { fontSize: 11, fill: '#57534E', fontWeight: 700 } },
    ticks: {
      line: { stroke: '#D6CEBA', strokeWidth: 1 },
      text: { fontSize: 11, fill: '#44403C' },
    },
  },
  grid: {
    line: { stroke: '#E5DEC9', strokeWidth: 1, strokeDasharray: '3 3' },
  },
  tooltip: {
    container: {
      background: '#1C1917',
      color: '#FAF8F5',
      fontSize: 12,
      borderRadius: 8,
      padding: '8px 12px',
      border: '1px solid #44403C',
    },
  },
};

function toFiniteNumber(val: unknown): number {
  if (typeof val === 'bigint') return Number(val);
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
}

export const EditorialChart: React.FC<EditorialChartProps> = ({ chartType, data, config }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const normalized = useMemo(() => {
    if (!Array.isArray(data) || data.length === 0) {
      return { rows: [], indexBy: 'x', barKeys: ['y'], primaryKey: 'y' };
    }
    const sampleKeys = Object.keys(data[0] || {});
    const indexBy = config?.xAxisKey || config?.xKey || sampleKeys[0] || 'x';

    let barKeys: string[] = [];
    if (config?.seriesKeys && config.seriesKeys.length > 0) {
      barKeys = config.seriesKeys;
    } else if (config?.yKeys && config.yKeys.length > 0) {
      barKeys = config.yKeys;
    } else if (config?.yAxisKey) {
      barKeys = [config.yAxisKey];
    } else if (config?.yKey) {
      barKeys = [config.yKey];
    } else {
      const firstNumeric = sampleKeys.find((k) => k !== indexBy);
      barKeys = firstNumeric ? [firstNumeric] : ['y'];
    }

    const primaryKey = barKeys[0] || 'y';

    const rows = data.map((raw) => {
      const clean: Record<string, string | number> = {
        [indexBy]: String(raw?.[indexBy] ?? ''),
      };
      for (const k of barKeys) {
        clean[k] = toFiniteNumber(raw?.[k]);
      }
      return clean;
    });

    return { rows, indexBy, barKeys, primaryKey };
  }, [data, config]);

  if (!normalized.rows.length) return null;

  const unitHint = config?.unitLabel || config?.yAxisLabel || config?.title || normalized.primaryKey;

  const exportSvg = () => {
    const svgEl = containerRef.current?.querySelector('svg');
    if (!svgEl) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(config?.title || 'marigold-chart').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportSocialPng = () => {
    const socialData = normalized.rows.map((r) => ({
      label: String(r[normalized.indexBy] || ''),
      value: toFiniteNumber(r[normalized.primaryKey]),
    }));
    const pngUrl = renderSocialChartCardDataUrl({
      title: config?.title || 'Marigold Civic Data Story',
      unitLabel: config?.unitLabel || config?.yAxisLabel || undefined,
      sourceLine: config?.sourceLine,
      sha256: config?.sha256,
      data: socialData,
    });
    const slug = (config?.title || 'marigold-chart')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 56);
    triggerPngDownload(pngUrl, `marigold-card-${slug}.png`);
  };

  const useHorizontalBars =
    (chartType === 'bar' || chartType === 'bar_chart') &&
    normalized.barKeys.length === 1 &&
    normalized.rows.some((r) => String(r[normalized.indexBy]).length > 10);

  const renderChart = () => {
    switch (chartType) {
      case 'line':
      case 'line_chart':
      case 'trend': {
        const lineData = [
          {
            id: config?.title || 'Trend',
            data: normalized.rows.map((d) => ({
              x: d[normalized.indexBy],
              y: toFiniteNumber(d[normalized.primaryKey]),
            })),
          },
        ];
        return (
          <ResponsiveLine
            data={lineData}
            margin={{ top: 20, right: 28, bottom: 64, left: 68 }}
            xScale={{ type: 'point' }}
            yScale={{ type: 'linear', min: 'auto', max: 'auto', stacked: false, reverse: false }}
            curve="monotoneX"
            colors={['#B45309']}
            theme={ARCHIVAL_NIVO_THEME}
            pointSize={7}
            pointColor="#FAF8F5"
            pointBorderWidth={2}
            pointBorderColor="#B45309"
            enableArea={true}
            areaOpacity={0.12}
            useMesh={true}
            axisBottom={{
              legend: config?.xAxisLabel || '',
              legendPosition: 'middle',
              legendOffset: 48,
              tickRotation: normalized.rows.length > 6 ? -30 : 0,
            }}
            axisLeft={{
              legend: config?.yAxisLabel || config?.unitLabel || '',
              legendPosition: 'middle',
              legendOffset: -54,
              format: (v) => formatCivicNumber(Number(v), unitHint),
            }}
          />
        );
      }

      case 'bar':
      case 'bar_chart': {
        if (useHorizontalBars) {
          // Reverse so the highest-ranked county sits at the top of the horizontal bar chart
          const horizRows = [...normalized.rows].reverse();
          return (
            <ResponsiveBar
              data={horizRows}
              keys={normalized.barKeys}
              indexBy={normalized.indexBy}
              layout="horizontal"
              margin={{ top: 10, right: 64, bottom: 44, left: 175 }}
              padding={0.32}
              borderRadius={4}
              colors={(bar) =>
                toFiniteNumber(bar.value) < 0
                  ? '#475569'
                  : bar.index === horizRows.length - 1
                  ? '#B45309'
                  : '#D97706'
              }
              theme={ARCHIVAL_NIVO_THEME}
              enableGridX={true}
              enableGridY={false}
              enableLabel={true}
              label={(d) => formatCivicNumber(toFiniteNumber(d.value), unitHint)}
              labelSkipWidth={48}
              labelTextColor="#FAF8F5"
              axisBottom={{
                legend: config?.unitLabel || config?.yAxisLabel || '',
                legendPosition: 'middle',
                legendOffset: 34,
                tickValues: 5,
                format: (v) => formatCivicNumber(Number(v), unitHint),
              }}
              axisLeft={{
                tickSize: 0,
                tickPadding: 10,
                format: (v) => {
                  const s = String(v);
                  return s.length > 22 ? `${s.slice(0, 20)}…` : s;
                },
              }}
              tooltip={({ indexValue, value }) => (
                <div className="bg-[#1C1917] text-[#FAF8F5] px-3 py-2 rounded-lg text-xs border border-[#44403C] shadow-lg">
                  <div className="font-bold">{String(indexValue)}</div>
                  <div className="font-mono text-amber-400 mt-0.5">
                    {formatCivicNumber(toFiniteNumber(value), unitHint)}
                  </div>
                </div>
              )}
              animate={true}
            />
          );
        }

        return (
          <ResponsiveBar
            data={normalized.rows}
            keys={normalized.barKeys}
            indexBy={normalized.indexBy}
            margin={{ top: 20, right: 20, bottom: 72, left: 70 }}
            padding={0.35}
            borderRadius={4}
            colors={['#B45309', '#D97706', '#57534E']}
            theme={ARCHIVAL_NIVO_THEME}
            axisBottom={{
              legend: config?.xAxisLabel || '',
              legendPosition: 'middle',
              legendOffset: 54,
              tickRotation: normalized.rows.length > 5 ? -30 : 0,
            }}
            axisLeft={{
              legend: config?.unitLabel || config?.yAxisLabel || '',
              legendPosition: 'middle',
              legendOffset: -56,
              format: (v) => formatCivicNumber(Number(v), unitHint),
            }}
            enableLabel={false}
            animate={true}
          />
        );
      }

      case 'scatter':
      case 'scatter_plot':
      default: {
        const scatterData = [
          {
            id: config?.title || 'Insight',
            data: normalized.rows.map((d) => ({
              x: toFiniteNumber(d[normalized.indexBy]),
              y: toFiniteNumber(d[normalized.primaryKey]),
            })),
          },
        ];
        return (
          <ResponsiveScatterPlot
            data={scatterData}
            margin={{ top: 20, right: 24, bottom: 56, left: 68 }}
            xScale={{ type: 'linear', min: 'auto', max: 'auto' }}
            yScale={{ type: 'linear', min: 'auto', max: 'auto' }}
            colors={['#B45309']}
            theme={ARCHIVAL_NIVO_THEME}
            nodeSize={9}
            useMesh={true}
            axisBottom={{
              legend: config?.xAxisLabel || 'X Axis',
              legendPosition: 'middle',
              legendOffset: 42,
            }}
            axisLeft={{
              legend: config?.yAxisLabel || 'Y Axis',
              legendPosition: 'middle',
              legendOffset: -54,
            }}
          />
        );
      }
    }
  };

  return (
    <div className="w-full bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl p-5 shadow-xs space-y-3 relative overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DEC9] pb-3">
        <div>
          <span className="block text-[10px] font-mono uppercase tracking-wider text-[#B45309] font-bold">
            ❁ Marigold Local DuckDB-Wasm Chart
          </span>
          {config?.title && (
            <h4 className="text-sm font-serif font-bold text-[#1C1917] mt-0.5">
              {config.title}
            </h4>
          )}
        </div>
        <div className="flex items-center gap-1.5 no-print">
          <Button
            variant="outline"
            size="sm"
            onClick={exportSocialPng}
            className="text-xs border-[#D6CEBA] bg-white text-[#1C1917] hover:border-[#B45309] hover:text-[#B45309]"
            title="Download 1200×675 Social Chart Card PNG for X / Asterisk"
            data-testid="btn-export-chart-png"
          >
            <ImageIcon className="w-3.5 h-3.5 mr-1" />
            1200×675 PNG
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={exportSvg}
            className="text-[#57534E] hover:text-[#1C1917] p-1.5 rounded-lg"
            title="Download Publication Vector SVG"
            data-testid="btn-export-chart-svg"
          >
            <Download className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div ref={containerRef} className={useHorizontalBars ? 'h-[400px] w-full' : 'h-[360px] w-full'}>
        {renderChart()}
      </div>

      {config?.sourceLine && (
        <div className="pt-2 border-t border-[#E5DEC9] flex items-center justify-between text-[11px] font-mono text-[#57534E]">
          <span>{config.sourceLine}</span>
          {config.sha256 && <span>SHA-256 {config.sha256.slice(0, 12)}</span>}
        </div>
      )}
    </div>
  );
};
