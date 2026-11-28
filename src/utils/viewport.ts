import { useEffect, useState } from '@lynx-js/react';

export interface ViewportMetrics {
  dpWidth: number;
  dpHeight: number;
  compactWidth: boolean;
  compactHeight: boolean;
  isTablet: boolean;
  chartWidth: number;
  screenPadding: number;
  contentMaxWidth: number;
  topInset: number;
  bottomInset: number;
}

function hasCustomNativeHost(): boolean {
  try {
    const app = (NativeModules as unknown as { MathApp?: { setSystemUiTheme?: unknown } })?.MathApp;
    return Boolean(app && typeof app.setSystemUiTheme === 'function');
  } catch {
    return false;
  }
}

function toDp(raw: unknown, pixelRatio: number): number {
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return 0;
  // Some hosts provide physical pixels instead of dp when > 80.
  return num > 80 ? Math.round(num / pixelRatio) : Math.round(num);
}

/** Computes current viewport dp dimensions and safe-area insets. */
export function getViewport(): ViewportMetrics {
  let dpWidth = 390;
  let dpHeight = 844;
  let pixelRatio = 2.6;
  let platform = 'Android';

  try {
    const sys = typeof SystemInfo !== 'undefined' ? SystemInfo : undefined;
    if (sys) {
      if (Number.isFinite(sys.pixelRatio) && sys.pixelRatio > 0) {
        pixelRatio = sys.pixelRatio;
      }
      if (Number.isFinite(sys.pixelWidth) && sys.pixelWidth > 0) {
        dpWidth = Math.max(280, Math.min(1400, Math.round(sys.pixelWidth / pixelRatio)));
      }
      if (Number.isFinite(sys.pixelHeight) && sys.pixelHeight > 0) {
        dpHeight = Math.max(480, Math.min(2200, Math.round(sys.pixelHeight / pixelRatio)));
      }
      if (typeof sys.platform === 'string') {
        platform = sys.platform;
      }
    }
  } catch {
    // Fallback for test environments without SystemInfo.
  }

  let topInset = 0;
  let bottomInset = 0;

  // MainActivity.kt already applies WindowInsetsCompat outside LynxView.
  // When running in external hosts like LynxGo / LynxExplorer (?fullscreen=true),
  // Android 15/16 enforces edge-to-edge, so pad system bars inside Lynx.
  if (!hasCustomNativeHost() && (platform === 'Android' || platform === 'iOS')) {
    try {
      const gp = (
        lynx as unknown as {
          __globalProps?: {
            statusBarHeight?: number;
            safeAreaTop?: number;
            safeAreaBottom?: number;
          };
        }
      )?.__globalProps;
      const hostTop = toDp(gp?.safeAreaTop ?? gp?.statusBarHeight, pixelRatio);
      const hostBottom = toDp(gp?.safeAreaBottom, pixelRatio);
      topInset = hostTop > 0 ? Math.min(56, hostTop) : 34;
      bottomInset = hostBottom > 0 ? Math.min(40, hostBottom) : 18;
    } catch {
      topInset = 34;
      bottomInset = 18;
    }
  }

  const compactWidth = dpWidth < 375;
  const compactHeight = dpHeight < 760;
  const isTablet = dpWidth >= 600;
  const screenPadding = compactWidth ? 16 : isTablet ? 28 : 20;
  const contentMaxWidth = isTablet ? 740 : 680;
  const chartBase = Math.min(dpWidth, contentMaxWidth);
  const chartWidth = Math.min(480, Math.max(220, Math.round(chartBase - (isTablet ? 96 : 72))));

  return {
    dpWidth,
    dpHeight,
    compactWidth,
    compactHeight,
    isTablet,
    chartWidth,
    screenPadding,
    contentMaxWidth,
    topInset,
    bottomInset,
  };
}

/** Reactive viewport metrics that refresh if host globalProps / fold state change. */
export function useViewport(): ViewportMetrics {
  const [metrics, setMetrics] = useState<ViewportMetrics>(() => getViewport());

  useEffect(() => {
    setMetrics(getViewport());
    try {
      const onChange = (
        lynx as unknown as { onGlobalPropsChanged?: (cb: () => void) => void }
      )?.onGlobalPropsChanged;
      if (typeof onChange === 'function') {
        onChange(() => setMetrics(getViewport()));
      }
    } catch {
      // Optional listener.
    }
  }, []);

  return metrics;
}

/** Splits an array into fixed-size rows for reliable cross-engine grid alignment. */
export function chunkRows<T>(items: readonly T[], cols: number): T[][] {
  const size = Math.max(1, Math.floor(cols));
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size));
  }
  return rows;
}
