import { useState } from '@lynx-js/react';
import { Screen, Card, SectionHeader, Button, Chip, SegmentedControl } from '../components/UI.js';
import { Icon } from '../components/Icon.js';
import { useApp, type CheatSheetKind } from '../app/providers/AppStore.js';
import {
  TABLE_MULTIPLIER_LIMITS,
  TABLE_RANGES,
  rangeIndexForTable,
  tableEntries,
  tablesInRange,
  type TableMultiplierLimit,
} from '../features/multiplication/tables.js';
import { chunkRows, useViewport } from '../utils/viewport.js';
import type { MessageKey } from '../services/localization/index.js';

export type { CheatSheetKind };

interface Cell {
  id: string;
  top: string;
  value: string;
  note?: string;
}

const NON_PERFECT_ROOTS: ReadonlyArray<[number, string]> = [
  [2, '1.414'], [3, '1.732'], [5, '2.236'], [6, '2.449'], [7, '2.646'],
  [8, '2.828'], [10, '3.162'], [11, '3.317'], [12, '3.464'], [13, '3.606'],
  [14, '3.742'], [15, '3.873'],
];

const FRACTION_BENCHMARKS: ReadonlyArray<[string, string, string]> = [
  ['1/2', '50%', '0.5'],
  ['1/3', '33.33%', '0.3333'],
  ['2/3', '66.67%', '0.6667'],
  ['1/4', '25%', '0.25'],
  ['3/4', '75%', '0.75'],
  ['1/5', '20%', '0.2'],
  ['2/5', '40%', '0.4'],
  ['3/5', '60%', '0.6'],
  ['4/5', '80%', '0.8'],
  ['1/6', '16.67%', '0.1667'],
  ['5/6', '83.33%', '0.8333'],
  ['1/7', '14.29%', '0.1429'],
  ['2/7', '28.57%', '0.2857'],
  ['3/7', '42.86%', '0.4286'],
  ['1/8', '12.5%', '0.125'],
  ['3/8', '37.5%', '0.375'],
  ['5/8', '62.5%', '0.625'],
  ['7/8', '87.5%', '0.875'],
  ['1/9', '11.11%', '0.1111'],
  ['2/9', '22.22%', '0.2222'],
  ['1/10', '10%', '0.1'],
  ['3/10', '30%', '0.3'],
  ['7/10', '70%', '0.7'],
  ['9/10', '90%', '0.9'],
  ['1/11', '9.09%', '0.0909'],
  ['1/12', '8.33%', '0.0833'],
  ['5/12', '41.67%', '0.4167'],
  ['1/15', '6.67%', '0.0667'],
  ['1/16', '6.25%', '0.0625'],
  ['3/16', '18.75%', '0.1875'],
  ['1/20', '5%', '0.05'],
  ['1/25', '4%', '0.04'],
  ['1/40', '2.5%', '0.025'],
  ['1/50', '2%', '0.02'],
];

const PCT_TO_FRACTION: ReadonlyArray<[string, string]> = [
  ['2%', '1/50'], ['2.5%', '1/40'], ['4%', '1/25'], ['5%', '1/20'],
  ['6.25%', '1/16'], ['8.33%', '1/12'], ['10%', '1/10'], ['11.11%', '1/9'],
  ['12.5%', '1/8'], ['14.29%', '1/7'], ['15%', '3/20'], ['16.67%', '1/6'],
  ['20%', '1/5'], ['25%', '1/4'], ['30%', '3/10'], ['33.33%', '1/3'],
  ['35%', '7/20'], ['37.5%', '3/8'], ['40%', '2/5'], ['45%', '9/20'],
  ['50%', '1/2'], ['60%', '3/5'], ['62.5%', '5/8'], ['66.67%', '2/3'],
  ['70%', '7/10'], ['75%', '3/4'], ['80%', '4/5'], ['83.33%', '5/6'],
  ['87.5%', '7/8'], ['90%', '9/10'], ['125%', '5/4'], ['150%', '3/2'],
];

const MUL_SHORTCUTS: ReadonlyArray<Cell> = [
  { id: 'ms-5', top: 'Multiply by 5', value: 'x 10 / 2', note: '46 x 5 = 230' },
  { id: 'ms-9', top: 'Multiply by 9', value: 'x 10 - N', note: '34 x 9 = 340 - 34 = 306' },
  { id: 'ms-11', top: 'Multiply by 11', value: 'A (A+B) B', note: '43 x 11 = 473' },
  { id: 'ms-25', top: 'Multiply by 25', value: 'x 100 / 4', note: '48 x 25 = 1200' },
  { id: 'ms-50', top: 'Multiply by 50', value: 'x 100 / 2', note: '68 x 50 = 3400' },
  { id: 'ms-99', top: 'Multiply by 99', value: 'x 100 - N', note: '57 x 99 = 5643' },
  { id: 'ms-125', top: 'Multiply by 125', value: 'x 1000 / 8', note: '32 x 125 = 4000' },
  { id: 'ms-sq5', top: 'Square ending in 5', value: 'N(N+1) | 25', note: '75^2 = 5625' },
  { id: 'ms-sq50', top: 'Square near 50', value: '(25+d) | d^2', note: '46^2 = 2116' },
  { id: 'ms-n100', top: 'Product near 100', value: '(a+d2) | d1*d2', note: '97 x 94 = 9118' },
];

type PowerBase = 2 | 3 | 5 | 10;

function squareCells(): Cell[] {
  const cells: Cell[] = [];
  for (let n = 1; n <= 100; n++) {
    cells.push({ id: `s-${n}`, top: `${n}²`, value: `${n * n}` });
  }
  return cells;
}

function cubeCells(): Cell[] {
  const cells: Cell[] = [];
  for (let n = 1; n <= 50; n++) {
    cells.push({ id: `c-${n}`, top: `${n}³`, value: `${n * n * n}` });
  }
  return cells;
}

function squareRootCells(): Cell[] {
  const cells: Cell[] = [];
  for (let n = 1; n <= 100; n++) {
    cells.push({ id: `rs-${n}`, top: `√${n * n}`, value: `${n}` });
  }
  for (const [n, approx] of NON_PERFECT_ROOTS) {
    cells.push({ id: `rns-${n}`, top: `√${n}`, value: `≈ ${approx}` });
  }
  return cells;
}

function cubeRootCells(): Cell[] {
  const cells: Cell[] = [];
  for (let n = 1; n <= 50; n++) {
    cells.push({ id: `rc-${n}`, top: `∛${n * n * n}`, value: `${n}` });
  }
  return cells;
}

function powerCells(base: PowerBase): Cell[] {
  const maxExp = base === 2 ? 16 : base === 3 ? 10 : base === 5 ? 8 : 12;
  const cells: Cell[] = [];
  for (let exp = 1; exp <= maxExp; exp++) {
    cells.push({ id: `p-${base}-${exp}`, top: `${base}^${exp}`, value: `${Math.pow(base, exp)}` });
  }
  return cells;
}

function metaForKind(kind: CheatSheetKind): {
  titleKey: MessageKey;
  subtitleKey: MessageKey;
  mode: Parameters<typeof CheatSheetScreen>[0]['kind'] extends never ? never : 'tables' | 'squares' | 'cubes' | 'square_roots' | 'cube_roots' | 'fractions' | 'percentages' | 'decimals' | 'exponents' | 'multiplication';
} {
  switch (kind) {
    case 'tables':
      return { titleKey: 'learn.sheet.tables', subtitleKey: 'learn.sheet.tablesRange', mode: 'tables' };
    case 'squares':
      return { titleKey: 'learn.sheet.squares', subtitleKey: 'learn.sheet.squaresRange', mode: 'squares' };
    case 'cubes':
      return { titleKey: 'learn.sheet.cubes', subtitleKey: 'learn.sheet.cubesRange', mode: 'cubes' };
    case 'square_roots':
    case 'roots':
      return { titleKey: 'learn.sheet.squareRoots', subtitleKey: 'learn.sheet.squareRootsRange', mode: 'square_roots' };
    case 'cube_roots':
      return { titleKey: 'learn.sheet.cubeRoots', subtitleKey: 'learn.sheet.cubeRootsRange', mode: 'cube_roots' };
    case 'frac_to_pct':
      return { titleKey: 'learn.sheet.fracToPct', subtitleKey: 'learn.sheet.fracToPctRange', mode: 'fractions' };
    case 'pct_to_frac':
      return { titleKey: 'learn.sheet.pctToFrac', subtitleKey: 'learn.sheet.pctToFracRange', mode: 'percentages' };
    case 'decimals':
      return { titleKey: 'learn.sheet.decimals', subtitleKey: 'learn.sheet.decimalsRange', mode: 'decimals' };
    case 'powers':
      return { titleKey: 'learn.sheet.powers', subtitleKey: 'learn.sheet.powersRange', mode: 'exponents' };
    case 'mul_shortcuts':
      return { titleKey: 'learn.sheet.mulShortcuts', subtitleKey: 'learn.sheet.mulShortcutsRange', mode: 'multiplication' };
  }
}

/** Color-coded multiplication chart cards grouped in 10-table ranges (1–50). */
function MultiplicationTablesView({
  rangeIndex,
  onRangeChange,
  multiplierLimit,
  onMultiplierLimitChange,
  selectedTable,
  onSelectTable,
}: {
  rangeIndex: number;
  onRangeChange: (idx: number) => void;
  multiplierLimit: TableMultiplierLimit;
  onMultiplierLimitChange: (limit: TableMultiplierLimit) => void;
  selectedTable: number | undefined;
  onSelectTable: (table: number | undefined) => void;
}) {
  const { t, theme, tapFeedback } = useApp();
  const vp = useViewport();

  const activeRange = TABLE_RANGES[rangeIndex] ?? TABLE_RANGES[0];
  const cardCols = vp.isTablet ? 3 : 2;
  const tableRows = chunkRows(tablesInRange(activeRange), cardCols);
  const rowFontSize = vp.compactWidth ? '12px' : vp.isTablet ? '13.5px' : '12.5px';
  const leftWidth = vp.compactWidth ? '20px' : '22px';
  const rightWidth = vp.compactWidth ? '17px' : '19px';

  return (
    <view style={{ display: 'flex', flexDirection: 'column' }}>
      <view style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', marginTop: '8px' }}>
        {TABLE_RANGES.map((range, idx) => (
          <Chip
            key={range.id}
            label={range.label}
            active={idx === rangeIndex}
            onPress={() => onRangeChange(idx)}
          />
        ))}
      </view>

      <view style={{ marginTop: '4px' }}>
        <SegmentedControl<`${TableMultiplierLimit}`>
          value={`${multiplierLimit}`}
          onChange={(next) => onMultiplierLimitChange(Number(next) as TableMultiplierLimit)}
          options={TABLE_MULTIPLIER_LIMITS.map((limit) => ({
            value: `${limit}` as `${TableMultiplierLimit}`,
            label: `× ${limit}`,
          }))}
        />
      </view>

      <SectionHeader
        title={
          selectedTable !== undefined
            ? t('learn.tableOf', { n: selectedTable })
            : `${t('learn.sheet.tables')} · ${activeRange.label}`
        }
        actionLabel={selectedTable !== undefined ? activeRange.label : undefined}
        onAction={selectedTable !== undefined ? () => onSelectTable(undefined) : undefined}
      />

      <view style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {tableRows.map((row, rowIndex) => (
          <view
            key={`table-row-${rowIndex}`}
            style={{ width: '100%', display: 'flex', flexDirection: 'row', gap: '10px' }}
          >
            {row.map((tableNum) => {
              const isSelected = selectedTable === tableNum;
              const entries = tableEntries(tableNum, multiplierLimit);
              return (
                <view
                  key={tableNum}
                  bindtap={() => {
                    tapFeedback();
                    onSelectTable(isSelected ? undefined : tableNum);
                  }}
                  className="aru-pressable"
                  style={{
                    flexGrow: 1,
                    flexShrink: 1,
                    flexBasis: '0px',
                    paddingTop: '11px',
                    paddingBottom: '11px',
                    paddingLeft: vp.compactWidth ? '8px' : '11px',
                    paddingRight: vp.compactWidth ? '8px' : '11px',
                    borderRadius: '18px',
                    backgroundColor: theme.glassSurface,
                    backgroundImage: theme.glassGradient,
                    borderWidth: isSelected ? '2px' : '1.5px',
                    borderStyle: 'solid',
                    borderColor: isSelected ? theme.tableFactor : theme.tableCardBorder,
                    boxShadow: isSelected ? `0 10px 24px ${theme.tableFactor}30` : theme.shadowUp,
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  {entries.map((entry) => (
                    <view
                      key={entry.right}
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        paddingTop: '2px',
                        paddingBottom: '2px',
                      }}
                    >
                      <text
                        style={{
                          width: leftWidth,
                          fontSize: rowFontSize,
                          fontWeight: '800',
                          color: theme.tableFactor,
                          textAlign: 'right',
                        }}
                      >
                        {`${entry.left}`}
                      </text>
                      <text
                        style={{
                          fontSize: rowFontSize,
                          fontWeight: '600',
                          color: theme.muted,
                          marginLeft: '3px',
                          marginRight: '3px',
                        }}
                      >
                        {'×'}
                      </text>
                      <text
                        style={{
                          width: rightWidth,
                          fontSize: rowFontSize,
                          fontWeight: '800',
                          color: theme.tableMultiplier,
                        }}
                      >
                        {`${entry.right}`}
                      </text>
                      <text
                        style={{
                          fontSize: rowFontSize,
                          fontWeight: '600',
                          color: theme.muted,
                          marginLeft: '2px',
                          marginRight: '4px',
                        }}
                      >
                        {'='}
                      </text>
                      <text
                        style={{
                          flexGrow: 1,
                          flexShrink: 1,
                          flexBasis: '0px',
                          fontSize: rowFontSize,
                          fontWeight: '800',
                          color: theme.text,
                          textAlign: 'right',
                        }}
                      >
                        {`${entry.product}`}
                      </text>
                    </view>
                  ))}
                </view>
              );
            })}
            {Array.from({ length: cardCols - row.length }).map((_, emptyIndex) => (
              <view
                key={`table-pad-${emptyIndex}`}
                style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px' }}
              />
            ))}
          </view>
        ))}
      </view>
    </view>
  );
}

/** Reference library: tables 1-50, squares 1-100, cubes 1-50, roots, conversions, powers, shortcuts. */
export function CheatSheetScreen({ kind, table }: { kind: CheatSheetKind; table?: number }) {
  const { t, theme, push, pop, tapFeedback } = useApp();
  const vp = useViewport();
  const [selectedTable, setSelectedTable] = useState<number | undefined>(table);
  const [tableRangeIndex, setTableRangeIndex] = useState<number>(() =>
    table !== undefined ? rangeIndexForTable(table) : 0,
  );
  const [multiplierLimit, setMultiplierLimit] = useState<TableMultiplierLimit>(12);
  const [powerBase, setPowerBase] = useState<PowerBase>(2);

  const isTables = kind === 'tables';
  const activeRange = TABLE_RANGES[tableRangeIndex] ?? TABLE_RANGES[0];
  const meta = metaForKind(kind);

  let cells: Cell[] = [];
  if (!isTables) {
    switch (kind) {
      case 'squares':
        cells = squareCells();
        break;
      case 'cubes':
        cells = cubeCells();
        break;
      case 'square_roots':
      case 'roots':
        cells = squareRootCells();
        break;
      case 'cube_roots':
        cells = cubeRootCells();
        break;
      case 'frac_to_pct':
        cells = FRACTION_BENCHMARKS.map(([f, p, d], i) => ({
          id: `fp-${i}`,
          top: f,
          value: p,
          note: d,
        }));
        break;
      case 'pct_to_frac':
        cells = PCT_TO_FRACTION.map(([p, f], i) => ({
          id: `pf-${i}`,
          top: p,
          value: f,
        }));
        break;
      case 'decimals':
        cells = FRACTION_BENCHMARKS.map(([f, p, d], i) => ({
          id: `dec-${i}`,
          top: f,
          value: d,
          note: p,
        }));
        break;
      case 'powers':
        cells = powerCells(powerBase);
        break;
      case 'mul_shortcuts':
        cells = MUL_SHORTCUTS.slice();
        break;
    }
  }

  const isWideCell = kind === 'mul_shortcuts';
  const twoCol = kind === 'frac_to_pct' || kind === 'pct_to_frac' || kind === 'decimals' || kind === 'powers';
  const cellCols = isWideCell ? 1 : twoCol ? (vp.isTablet ? 3 : 2) : (vp.isTablet ? 4 : 3);
  const cellRows = chunkRows(cells, cellCols);

  const handleRangeChange = (nextIdx: number) => {
    setTableRangeIndex(nextIdx);
    const nextRange = TABLE_RANGES[nextIdx];
    if (
      nextRange &&
      selectedTable !== undefined &&
      (selectedTable < nextRange.start || selectedTable > nextRange.end)
    ) {
      setSelectedTable(undefined);
    }
  };

  const practice = () => {
    'background only';
    tapFeedback();
    if (isTables) {
      push({ name: 'config', mode: 'tables', table: selectedTable });
      return;
    }
    push({ name: 'config', mode: meta.mode });
  };

  const practiceLabel =
    isTables && selectedTable !== undefined
      ? `${t('learn.practiceStart')} · ${t('learn.tableOf', { n: selectedTable })}`
      : t('learn.practiceStart');

  return (
    <Screen
      title={t(meta.titleKey)}
      subtitle={
        isTables
          ? selectedTable !== undefined
            ? t('learn.tableOf', { n: selectedTable })
            : `${t('learn.tableRange')} · ${activeRange.label}`
          : t(meta.subtitleKey)
      }
      onBack={pop}
    >
      {isTables ? (
        <MultiplicationTablesView
          rangeIndex={tableRangeIndex}
          onRangeChange={handleRangeChange}
          multiplierLimit={multiplierLimit}
          onMultiplierLimitChange={setMultiplierLimit}
          selectedTable={selectedTable}
          onSelectTable={setSelectedTable}
        />
      ) : (
        <view style={{ display: 'flex', flexDirection: 'column' }}>
          {kind === 'powers' ? (
            <view style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', marginTop: '8px' }}>
              {([2, 3, 5, 10] as const).map((b) => (
                <Chip
                  key={b}
                  label={`${b}^n`}
                  active={powerBase === b}
                  onPress={() => setPowerBase(b)}
                />
              ))}
            </view>
          ) : null}

          <SectionHeader title={t(meta.titleKey)} />
          <view
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            {cellRows.map((row, rowIndex) => (
              <view
                key={`cell-row-${rowIndex}`}
                style={{ width: '100%', display: 'flex', flexDirection: 'row', gap: '8px' }}
              >
                {row.map((cell) => (
                  <view
                    key={cell.id}
                    style={{
                      flexGrow: 1,
                      flexShrink: 1,
                      flexBasis: '0px',
                      paddingTop: '11px',
                      paddingBottom: '11px',
                      paddingLeft: '8px',
                      paddingRight: '8px',
                      borderRadius: '16px',
                      backgroundColor: theme.glassSurface,
                      backgroundImage: theme.glassGradient,
                      borderWidth: '1px',
                      borderStyle: 'solid',
                      borderColor: theme.glassBorder,
                      boxShadow: theme.shadowUp,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: isWideCell ? 'flex-start' : 'center',
                    }}
                  >
                    <text style={{ fontSize: '12px', color: theme.muted }}>{cell.top}</text>
                    <text
                      style={{
                        fontSize: isWideCell ? '16px' : vp.compactWidth ? '15px' : '17px',
                        fontWeight: '800',
                        color: theme.primary,
                        marginTop: '3px',
                      }}
                    >
                      {cell.value}
                    </text>
                    {cell.note ? (
                      <text style={{ fontSize: '11.5px', color: theme.muted, marginTop: '2px' }}>
                        {cell.note}
                      </text>
                    ) : null}
                  </view>
                ))}
                {Array.from({ length: cellCols - row.length }).map((_, emptyIndex) => (
                  <view
                    key={`cell-pad-${emptyIndex}`}
                    style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px' }}
                  />
                ))}
              </view>
            ))}
          </view>
        </view>
      )}

      <view style={{ marginTop: '18px' }}>
        <Card
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: '14px',
            backgroundColor: `${theme.primary}12`,
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: `${theme.primary}2E`,
          }}
        >
          <Icon name="sparkle" size={18} color={theme.primary} style={{ marginRight: '10px' }} />
          <text style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', fontSize: '13px', color: theme.primary, lineHeight: '19px' }}>
            {t('learn.practice')}
          </text>
        </Card>
      </view>

      <view style={{ marginTop: '14px' }}>
        <Button label={practiceLabel} onPress={practice} icon="play" size="lg" />
      </view>

      <view style={{ height: '20px' }} />
    </Screen>
  );
}
