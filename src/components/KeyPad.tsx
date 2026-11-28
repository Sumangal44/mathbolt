import type { CSSProperties } from '@lynx-js/types';
import { Button as LynxButton } from '@lynx-js/lynx-ui';
import { useApp } from '../app/providers/AppStore.js';
import { useViewport } from '../utils/viewport.js';
import { Icon } from './Icon.js';
import type { KeypadKind } from '../features/types.js';

export interface KeyPadProps {
  kind: KeypadKind;
  value: string;
  onChange: (next: string) => void;
  allowsDecimal: boolean;
  allowsNegative: boolean;
  allowsFraction?: boolean;
  onSubmit: () => void;
  submitLabel: string;
  disabled?: boolean;
}

type KeySpec = string | null;

function phoneRows(
  allowsDecimal: boolean,
  allowsNegative: boolean,
  allowsFraction: boolean,
): KeySpec[][] {
  const leading: KeySpec = allowsNegative
    ? '-'
    : allowsFraction
      ? '/'
      : allowsDecimal
        ? '.'
        : 'clear';
  const rows: KeySpec[][] = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    [leading, '0', 'back'],
  ];
  const extras: KeySpec[] = [];
  if (allowsNegative && allowsDecimal) extras.push('.');
  if (allowsNegative && allowsFraction) extras.push('/');
  if (!allowsNegative && allowsFraction && allowsDecimal) extras.push('.');
  if (leading !== 'clear' && extras.length > 0) extras.push('clear');
  else if (extras.length === 1) extras.push('clear');
  if (extras.length > 0) rows.push(extras);
  return rows;
}

function calculatorRows(
  allowsDecimal: boolean,
  allowsNegative: boolean,
  allowsFraction: boolean,
): (KeySpec | { key: string; flex: number })[][] {
  const special: KeySpec = allowsNegative
    ? 'sign'
    : allowsFraction
      ? '/'
      : allowsDecimal
        ? '.'
        : null;
  const bottomRow: (KeySpec | { key: string; flex: number })[] = allowsFraction
    ? [
        { key: '/', flex: 1 },
        ...(allowsDecimal ? [{ key: '.', flex: 1 }] : []),
        { key: '0', flex: allowsDecimal ? 2 : 3 },
      ]
    : allowsDecimal
      ? [{ key: '.', flex: 1 }, { key: '0', flex: 3 }]
      : allowsNegative
        ? [{ key: 'sign', flex: 1 }, { key: '0', flex: 3 }]
        : [{ key: '0', flex: 4 }];

  return [
    ['7', '8', '9', 'back'],
    ['4', '5', '6', 'clear'],
    ['1', '2', '3', special],
    bottomRow,
  ];
}

function labelFor(key: string): string {
  switch (key) {
    case 'back':
      return '⌫';
    case 'clear':
      return 'C';
    case 'sign':
      return '±';
    default:
      return key;
  }
}

export function KeyPad({
  kind,
  value,
  onChange,
  allowsDecimal,
  allowsNegative,
  allowsFraction = false,
  onSubmit,
  submitLabel,
  disabled = false,
}: KeyPadProps) {
  const { theme, tapFeedback, appendKey } = useApp();
  const vp = useViewport();

  const press = (key: string) => {
    if (disabled) return;
    tapFeedback();
    onChange(appendKey(value, key, allowsDecimal, allowsNegative, allowsFraction));
  };

  const rows =
    kind === 'calculator'
      ? calculatorRows(allowsDecimal, allowsNegative, allowsFraction)
      : phoneRows(allowsDecimal, allowsNegative, allowsFraction);

  const hasExtraRow = rows.length >= 5;
  const dense = hasExtraRow || vp.compactHeight;
  const keyHeight = dense ? (kind === 'calculator' ? '44px' : '46px') : (kind === 'calculator' ? '52px' : '54px');
  const keyMargin = dense ? '4px' : '5px';
  const enterHeight = dense ? '48px' : '54px';

  const keyStyle = (flex = 1): CSSProperties => ({
    flexGrow: flex,
    flexShrink: 1,
    flexBasis: '0px',
    height: keyHeight,
    margin: keyMargin,
    borderRadius: kind === 'calculator' ? '16px' : '28px',
    backgroundColor: theme.glassSurface,
    backgroundImage: theme.glassGradient,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: theme.glassBorder,
    boxShadow: theme.shadowUp,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  });

  return (
    <view style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
      {rows.map((row, rowIndex) => (
        <view
          key={`row-${rowIndex}`}
          style={{ display: 'flex', flexDirection: 'row', width: '100%' }}
        >
          {row.map((cell, cellIndex) => {
            const spec =
              typeof cell === 'object' && cell !== null
                ? cell
                : { key: cell as KeySpec, flex: 1 };
            if (!spec.key) {
              return (
                <view
                  key={`spacer-${cellIndex}`}
                  style={{ flexGrow: spec.flex, flexShrink: 1, flexBasis: '0px', height: keyHeight, margin: keyMargin }}
                />
              );
            }
            const isAction = spec.key === 'back' || spec.key === 'clear' || spec.key === 'sign';
            const isSymbol =
              spec.key === 'sign' || spec.key === '.' || spec.key === '-' || spec.key === '/';
            return (
              <LynxButton
                key={`${spec.key}-${cellIndex}`}
                disabled={disabled}
                onClick={() => press(spec.key as string)}
                className="aru-pressable"
                style={keyStyle(spec.flex)}
              >
                {isAction && spec.key !== 'sign' ? (
                  <Icon
                    name={spec.key === 'back' ? 'chevronLeft' : 'close'}
                    size={20}
                    color={theme.muted}
                    strokeWidth={2.2}
                  />
                ) : (
                  <text
                    style={{
                      fontSize: isSymbol ? '22px' : '24px',
                      fontWeight: '600',
                      color: isAction ? theme.muted : theme.text,
                    }}
                  >
                    {labelFor(spec.key as string)}
                  </text>
                )}
              </LynxButton>
            );
          })}
        </view>
      ))}

      <LynxButton
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          tapFeedback();
          onSubmit();
        }}
        className="aru-pressable"
        style={{
          marginTop: dense ? '6px' : '8px',
          height: enterHeight,
          borderRadius: '27px',
          backgroundColor: theme.primary,
          backgroundImage: `linear-gradient(135deg, ${theme.primarySoft}, ${theme.primary} 55%, ${theme.primaryDeep})`,
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: 'rgba(255, 255, 255, 0.34)',
          boxShadow: `0 12px 24px ${theme.primary}45`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.55 : 1,
        }}
      >
        <text style={{ fontSize: '17px', fontWeight: '800', color: '#FFFFFF', letterSpacing: '1px' }}>
          {submitLabel}
        </text>
      </LynxButton>
    </view>
  );
}
