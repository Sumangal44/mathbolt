import { useMemo } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { ICONS } from './icons.js';

export interface IconProps {
  name: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
  style?: CSSProperties;
}

function buildSvg(name: string, color: string, strokeWidth: number): string {
  const definition = ICONS[name];
  if (!definition) return '';
  const outline = (definition.stroke ?? [])
    .map(
      (d) =>
        `<path d="${d}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>`,
    )
    .join('');
  const solid = (definition.fill ?? [])
    .map((d) => `<path d="${d}" fill="${color}" stroke="none"/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">${outline}${solid}</svg>`;
}

/** Native-rendered SVG icon. Never touches `<img>` or remote assets. */
export function Icon({ name, size = 22, color = '#000000', strokeWidth = 1.9, style }: IconProps) {
  const content = useMemo(
    () => buildSvg(name, color, strokeWidth),
    [name, color, strokeWidth],
  );
  if (!content) return <view style={{ width: `${size}px`, height: `${size}px` }} />;
  return (
    <svg
      content={content}
      style={{ width: `${size}px`, height: `${size}px`, ...(style ?? {}) }}
    />
  );
}
