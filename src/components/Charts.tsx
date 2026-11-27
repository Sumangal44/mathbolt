/**
 * Lightweight SVG charts - no chart library:
 *  - WeeklyLineChart: smooth performance line + area + value dots.
 *  - WeeklyBarChart: seven bars (value + max), optional target line.
 *  - AccuracyBars: horizontal bars per category (0-100%).
 *  - ActivityHeatmap: 12 weeks x 7 days dot grid.
 *  - MasteryBars: mode mastery list with progress bars.
 *
 * All SVG is rendered through Lynx's native `<svg content=...>` element,
 * exactly like the icon set, so nothing depends on web charting.
 */
import { useApp } from '../app/providers/AppStore.js';
import { useViewport } from '../utils/viewport.js';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ------------------------------------------------------------- weekly line */

export function WeeklyLineChart({
  data,
  labels,
  unit = '',
}: {
  data: number[];
  labels: string[];
  unit?: string;
}) {
  const { theme } = useApp();
  const { chartWidth } = useViewport();
  const width = 300;
  const height = 142;
  const padX = 18;
  const topPad = 20;
  const bottomPad = 28;
  const plotH = height - topPad - bottomPad;
  const max = Math.max(1, ...data);
  const count = Math.max(1, data.length);
  const stepX = count > 1 ? (width - padX * 2) / (count - 1) : 0;

  const coords = data.map((val, i) => {
    const x = count === 1 ? width / 2 : padX + i * stepX;
    const y = topPad + plotH * (1 - val / max);
    return { x, y, val };
  });

  const parts: string[] = [];

  // Subtle horizontal grid guides
  for (let g = 0; g <= 2; g++) {
    const gy = topPad + (plotH * g) / 2;
    parts.push(
      `<line x1="${padX}" y1="${gy.toFixed(1)}" x2="${width - padX}" y2="${gy.toFixed(1)}" stroke="${theme.hairline}" stroke-width="1"/>`,
    );
  }

  if (coords.length > 1) {
    const linePts = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const areaPts = `${coords[0].x.toFixed(1)},${(topPad + plotH).toFixed(1)} ${linePts} ${coords[coords.length - 1].x.toFixed(1)},${(topPad + plotH).toFixed(1)}`;
    parts.push(`<polygon points="${areaPts}" fill="${theme.primary}22"/>`);
    parts.push(
      `<polyline fill="none" stroke="${theme.primary}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" points="${linePts}"/>`,
    );
  }

  coords.forEach((c, i) => {
    const isLast = i === coords.length - 1;
    parts.push(
      `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${isLast ? '5' : '3.8'}" fill="${theme.surface}" stroke="${theme.primary}" stroke-width="2.4"/>`,
    );
    if (c.val > 0) {
      parts.push(
        `<text x="${c.x.toFixed(1)}" y="${(c.y - 8).toFixed(1)}" text-anchor="middle" font-size="9.5" fill="${theme.text}">${c.val}${escapeXml(unit)}</text>`,
      );
    }
    parts.push(
      `<text x="${c.x.toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="10" fill="${isLast ? theme.primary : theme.muted}">${escapeXml(labels[i] ?? '')}</text>`,
    );
  });

  const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${parts.join(
    '',
  )}</svg>`;

  const renderedH = Math.round((chartWidth * height) / width);
  return (
    <svg
      content={markup}
      style={{ width: `${chartWidth}px`, height: `${renderedH}px` }}
    />
  );
}

/* ------------------------------------------------------------------ weekly */

export function WeeklyBarChart({
  data,
  labels,
  target,
  highlightIndex,
}: {
  data: number[];
  labels: string[];
  target?: number;
  highlightIndex?: number;
}) {
  const { theme } = useApp();
  const { chartWidth } = useViewport();
  const width = 300;
  const height = 132;
  const padX = 10;
  const barArea = height - 34;
  const max = Math.max(1, ...data, target ?? 0);
  const slot = (width - padX * 2) / Math.max(1, data.length);
  const barW = Math.min(24, slot * 0.58);

  const parts: string[] = [];

  if (target !== undefined && target > 0) {
    const y = 14 + barArea * (1 - target / max);
    parts.push(
      `<line x1="${padX}" x2="${width - padX}" y1="${y.toFixed(1)}" y2="${y.toFixed(
        1,
      )}" stroke="${theme.primarySoft}" stroke-width="1.5" stroke-dasharray="4 5"/>`,
      `<text x="${width - padX}" y="${(y - 5).toFixed(1)}" text-anchor="end" font-size="9" fill="${theme.primary}">${target}</text>`,
    );
  }

  data.forEach((value, index) => {
    const h = max > 0 ? (value / max) * barArea : 0;
    const x = padX + index * slot + (slot - barW) / 2;
    const active = highlightIndex === index;
    const fill = active ? theme.primary : value > 0 ? theme.primarySoft : theme.inset;
    parts.push(
      `<rect x="${x.toFixed(1)}" y="${(14 + (barArea - h)).toFixed(1)}" width="${barW.toFixed(
        1,
      )}" height="${Math.max(h, value > 0 ? 3 : 0).toFixed(
        1,
      )}" rx="${Math.min(7, barW / 2).toFixed(1)}" fill="${fill}"/>`,
    );
    parts.push(
      `<text x="${(x + barW / 2).toFixed(1)}" y="${height - 16}" text-anchor="middle" font-size="10" fill="${
        active ? theme.primary : theme.muted
      }">${escapeXml(labels[index] ?? '')}</text>`,
    );
    if (value > 0) {
      parts.push(
        `<text x="${(x + barW / 2).toFixed(1)}" y="${(14 + (barArea - h) - 5).toFixed(
          1,
        )}" text-anchor="middle" font-size="9.5" fill="${theme.text}">${value}</text>`,
      );
    }
  });

  const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${parts.join(
    '',
  )}</svg>`;

  const renderedH = Math.round((chartWidth * height) / width);
  return (
    <svg
      content={markup}
      style={{ width: `${chartWidth}px`, height: `${renderedH}px` }}
    />
  );
}

/* -------------------------------------------------------------- accuracy */

export function AccuracyBars({ rows }: { rows: Array<{ label: string; value: number }> }) {
  const { theme } = useApp();
  return (
    <view style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {rows.map((row) => (
        <view key={row.label} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <view
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}
          >
            <text style={{ fontSize: '12.5px', color: theme.text }}>{row.label}</text>
            <text style={{ fontSize: '12.5px', fontWeight: '700', color: theme.text }}>
              {`${Math.round(row.value)}%`}
            </text>
          </view>
          <view
            style={{
              width: '100%',
              height: '9px',
              borderRadius: '5px',
              backgroundColor: theme.inset,
              display: 'flex',
            }}
          >
            <view
              style={{
                width: `${Math.max(2, Math.min(100, row.value))}%`,
                height: '9px',
                borderRadius: '5px',
                backgroundColor:
                  row.value >= 80 ? theme.success : row.value >= 50 ? theme.primary : theme.error,
              }}
            />
          </view>
        </view>
      ))}
    </view>
  );
}

/* ------------------------------------------------------------- activity */

/** `days` is oldest-first, 12 weeks x 7 days = 84 entries. */
export function ActivityHeatmap({ days }: { days: Array<{ key: string; count: number }> }) {
  const { theme } = useApp();
  const { chartWidth } = useViewport();
  const max = Math.max(1, ...days.map((d) => d.count));
  const cell = 16;
  const gap = 4;
  const columns = 12;
  const width = columns * (cell + gap);
  const height = 7 * (cell + gap);

  const parts: string[] = [];
  days.forEach((day, index) => {
    const col = Math.floor(index / 7);
    const row = index % 7;
    if (col >= columns) return;
    const ratio = day.count / max;
    const fill =
      day.count === 0
        ? theme.inset
        : ratio > 0.66
          ? theme.primary
          : ratio > 0.33
            ? theme.primarySoft
            : `${theme.primary}55`;
    parts.push(
      `<rect x="${col * (cell + gap)}" y="${row * (cell + gap)}" width="${cell}" height="${cell}" rx="5" fill="${fill}"/>`,
    );
  });

  const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${parts.join(
    '',
  )}</svg>`;

  const renderedH = Math.round((chartWidth * height) / width);
  return (
    <svg
      content={markup}
      style={{ width: `${chartWidth}px`, height: `${renderedH}px` }}
    />
  );
}

/* -------------------------------------------------------------- mastery */

export function MasteryBars({ rows }: { rows: Array<{ label: string; value: number }> }) {
  const { theme } = useApp();
  return (
    <view style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {rows.map((row) => (
        <view key={row.label} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <view
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}
          >
            <text style={{ fontSize: '12px', color: theme.text }}>{row.label}</text>
            <text style={{ fontSize: '11px', color: theme.muted }}>{`${Math.round(row.value)}%`}</text>
          </view>
          <view
            style={{
              width: '100%',
              height: '7px',
              borderRadius: '4px',
              backgroundColor: theme.inset,
              display: 'flex',
            }}
          >
            <view
              style={{
                width: `${Math.max(2, Math.min(100, row.value))}%`,
                height: '7px',
                borderRadius: '4px',
                backgroundColor: row.value >= 75 ? theme.success : theme.primary,
              }}
            />
          </view>
        </view>
      ))}
    </view>
  );
}
