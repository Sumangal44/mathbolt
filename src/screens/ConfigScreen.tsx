import { useState, type ReactNode } from '@lynx-js/react';
import { Screen, Card, SectionHeader, Chip, Switch, SegmentedControl, Button } from '../components/UI.js';
import { Icon } from '../components/Icon.js';
import { InlineNote } from '../components/Feedback.js';
import { useApp } from '../app/providers/AppStore.js';
import { getMode } from '../features/modes.js';
import { TABLES } from '../features/multiplication/tables.js';
import { chunkRows, useViewport } from '../utils/viewport.js';
import type {
  Difficulty,
  KeypadKind,
  ModeId,
  WorkoutConfig,
} from '../features/types.js';
import { DIFFICULTIES } from '../features/types.js';
import type { MessageKey } from '../services/localization/index.js';

const COUNT_PRESETS = [10, 20, 40];
const DURATION_PRESETS = [60, 120, 300, 600];

function isTableMode(mode: ModeId): boolean {
  return mode === 'tables' || mode === 'tables_reverse' || mode === 'tables_random';
}

/** Workout setup: difficulty, length, timer, keypad and options. */
export function ConfigScreen({ mode, table }: { mode: ModeId; table?: number }) {
  const { t, theme, settings, startWorkout, pop, tapFeedback, updateSettings } = useApp();
  const vp = useViewport();
  const meta = getMode(mode);

  const [difficulty, setDifficulty] = useState<Difficulty>(settings.defaultDifficulty);
  const [count, setCount] = useState<number>(settings.defaultCount);
  const [customCount, setCustomCount] = useState<boolean>(
    !COUNT_PRESETS.includes(settings.defaultCount),
  );
  const [timed, setTimed] = useState<boolean>(settings.defaultTimed);
  const [seconds, setSeconds] = useState<number>(settings.defaultSeconds);
  const [keypad, setKeypad] = useState<KeypadKind>(settings.defaultKeypad);
  const [retryIncorrect, setRetryIncorrect] = useState(false);
  const [showAnswers, setShowAnswers] = useState(true);
  const [selectedTable, setSelectedTable] = useState<number | undefined>(table);

  const difficultyLabel = t(`difficulty.${difficulty}` as MessageKey);
  const difficultyDesc = t(`config.difficulty.${difficulty}.desc` as MessageKey);

  const start = () => {
    const config: WorkoutConfig = {
      mode,
      difficulty,
      count: Math.min(200, Math.max(5, Math.round(count))),
      timed,
      seconds: Math.min(900, Math.max(30, Math.round(seconds))),
      keypad,
      retryIncorrect,
      showAnswers,
      ...(isTableMode(mode) && selectedTable ? { table: selectedTable } : {}),
    };
    tapFeedback();
    startWorkout({ config });
  };

  const chipRow = (children: ReactNode[]) => (
    <view style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }}>
      {children}
    </view>
  );

  const divider = (
    <view
      style={{
        height: '1px',
        backgroundColor: theme.hairline,
        marginTop: '4px',
        marginBottom: '4px',
      }}
    />
  );

  return (
    <Screen title={t('config.title')} subtitle={t(meta.labelKey as MessageKey)} onBack={pop}>
      {/* mode summary */}
      <Card style={{ flexDirection: 'row', alignItems: 'center', padding: '14px' }}>
        <view
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '22px',
            backgroundColor: `${theme.primary}18`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: '12px',
          }}
        >
          <Icon name={meta.icon} size={21} color={theme.primary} />
        </view>
        <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', display: 'flex', flexDirection: 'column' }}>
          <text style={{ fontSize: '15.5px', fontWeight: '800', color: theme.text }}>
            {t(meta.labelKey as MessageKey)}
          </text>
          <text style={{ fontSize: '12.5px', color: theme.muted, marginTop: '2px' }}>
            {`${difficultyLabel} · ${count} ${t('common.questions')} · ${
              timed ? `${Math.round(seconds / 60)} ${t('common.minutes')}` : t('config.untimed')
            }`}
          </text>
        </view>
      </Card>

      {/* difficulty */}
      <SectionHeader title={t('config.difficulty')} />
      {chipRow(
        DIFFICULTIES.map((level) => (
          <Chip
            key={level}
            label={t(`difficulty.${level}` as MessageKey)}
            active={difficulty === level}
            onPress={() => {
              tapFeedback();
              setDifficulty(level);
            }}
          />
        )),
      )}
      <text style={{ fontSize: '13px', color: theme.muted, marginTop: '6px', lineHeight: '19px' }}>
        {difficultyDesc}
      </text>

      {/* question count */}
      <SectionHeader title={t('config.questionCount')} />
      {chipRow([
        ...COUNT_PRESETS.map((value) => (
          <Chip
            key={value}
            label={`${value}`}
            active={!customCount && count === value}
            onPress={() => {
              tapFeedback();
              setCustomCount(false);
              setCount(value);
            }}
          />
        )),
        <Chip
          key="custom"
          label={t('config.customCount')}
          active={customCount}
          onPress={() => {
            tapFeedback();
            setCustomCount(true);
          }}
        />,
      ])}
      {customCount ? (
        <Card style={{ flexDirection: 'row', alignItems: 'center', padding: '12px', marginTop: '4px' }}>
          <view
            bindtap={() => {
              tapFeedback();
              setCount((c) => Math.max(5, c - 5));
            }}
            className="aru-pressable"
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '22px',
              backgroundColor: theme.inset,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="minus" size={20} color={theme.text} />
          </view>
          <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <text style={{ fontSize: '24px', fontWeight: '800', color: theme.text }}>{`${count}`}</text>
            <text style={{ fontSize: '11.5px', color: theme.muted }}>
              {t('config.customCountHint')}
            </text>
          </view>
          <view
            bindtap={() => {
              tapFeedback();
              setCount((c) => Math.min(200, c + 5));
            }}
            className="aru-pressable"
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '22px',
              backgroundColor: theme.primary,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="plus" size={20} color={theme.textInverse} />
          </view>
        </Card>
      ) : null}

      {/* table picker */}
      {isTableMode(mode) ? (
        <view style={{ display: 'flex', flexDirection: 'column' }}>
          <SectionHeader title={t('config.table')} />
          <view style={{ display: 'flex', flexDirection: 'row', marginBottom: '4px' }}>
            <Chip
              key="random"
              label={t('config.table.random')}
              active={selectedTable === undefined}
              onPress={() => {
                tapFeedback();
                setSelectedTable(undefined);
              }}
            />
          </view>
          <Card style={{ padding: '10px', borderRadius: '22px', gap: '6px' }}>
            {chunkRows(TABLES, vp.isTablet ? 10 : 5).map((row, rowIndex) => (
              <view
                key={`cfg-table-row-${rowIndex}`}
                style={{ width: '100%', display: 'flex', flexDirection: 'row', gap: '6px' }}
              >
                {row.map((n) => {
                  const active = selectedTable === n;
                  return (
                    <view
                      key={n}
                      bindtap={() => {
                        tapFeedback();
                        setSelectedTable(n);
                      }}
                      className="aru-pressable"
                      style={{
                        flexGrow: 1,
                        flexShrink: 1,
                        flexBasis: '0px',
                        height: vp.compactWidth ? '38px' : '42px',
                        borderRadius: '13px',
                        backgroundColor: active ? theme.primary : theme.inset,
                        backgroundImage: active
                          ? `linear-gradient(135deg, ${theme.primarySoft}, ${theme.primary})`
                          : undefined,
                        borderWidth: '1px',
                        borderStyle: 'solid',
                        borderColor: active ? 'rgba(255, 255, 255, 0.32)' : theme.insetBorder,
                        boxShadow: active ? `0 6px 14px ${theme.primary}40` : theme.shadowDown,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <text
                        style={{
                          fontSize: vp.compactWidth ? '13.5px' : '14.5px',
                          fontWeight: '700',
                          color: active ? '#FFFFFF' : theme.text,
                        }}
                      >
                        {`${n}`}
                      </text>
                    </view>
                  );
                })}
              </view>
            ))}
          </Card>
        </view>
      ) : null}

      {/* timer */}
      <SectionHeader title={t('config.timer')} />
      <Card style={{ paddingTop: '8px', paddingBottom: '8px' }}>
        <view
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            minHeight: '46px',
          }}
        >
          <Icon name="clock" size={18} color={theme.primary} style={{ marginRight: '10px' }} />
          <text style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', fontSize: '15px', fontWeight: '600', color: theme.text }}>
            {t('config.timed')}
          </text>
          <Switch checked={timed} onChange={setTimed} />
        </view>
      </Card>
      {timed ? (
        <view style={{ display: 'flex', flexDirection: 'column' }}>
          <text style={{ fontSize: '13px', color: theme.muted, marginTop: '12px', marginBottom: '8px' }}>
            {t('config.duration')}
          </text>
          {chipRow(
            DURATION_PRESETS.map((value) => (
              <Chip
                key={value}
                label={
                  value < 60
                    ? `${value} ${t('common.seconds')}`
                    : `${value / 60} ${t('common.minutes')}`
                }
                active={seconds === value}
                onPress={() => {
                  tapFeedback();
                  setSeconds(value);
                }}
              />
            )),
          )}
        </view>
      ) : null}

      {/* keypad */}
      <SectionHeader title={t('config.keypad')} />
      <SegmentedControl<KeypadKind>
        value={keypad}
        onChange={(next) => {
          tapFeedback();
          setKeypad(next);
        }}
        options={[
          { value: 'phone', label: t('config.keypad.phone') },
          { value: 'calculator', label: t('config.keypad.calculator') },
        ]}
      />

      {/* options */}
      <SectionHeader title={t('config.options')} />
      <Card style={{ paddingTop: '6px', paddingBottom: '6px' }}>
        <view style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', minHeight: '48px' }}>
          <Icon name="volume" size={18} color={theme.primary} style={{ marginRight: '10px' }} />
          <text style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', fontSize: '15px', fontWeight: '600', color: theme.text }}>
            {t('config.sound')}
          </text>
          <Switch
            checked={settings.sound}
            onChange={(value) => updateSettings({ sound: value })}
          />
        </view>
        {divider}
        <view style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', minHeight: '48px' }}>
          <Icon name="vibrate" size={18} color={theme.primary} style={{ marginRight: '10px' }} />
          <text style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', fontSize: '15px', fontWeight: '600', color: theme.text }}>
            {t('config.haptics')}
          </text>
          <Switch
            checked={settings.haptics}
            onChange={(value) => updateSettings({ haptics: value })}
          />
        </view>
        {divider}
        <view style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', minHeight: '48px' }}>
          <Icon name="refresh" size={18} color={theme.primary} style={{ marginRight: '10px' }} />
          <text style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', fontSize: '15px', fontWeight: '600', color: theme.text }}>
            {t('config.retry')}
          </text>
          <Switch checked={retryIncorrect} onChange={setRetryIncorrect} />
        </view>
        {divider}
        <view style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', minHeight: '48px' }}>
          <Icon name="eye" size={18} color={theme.primary} style={{ marginRight: '10px' }} />
          <text style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', fontSize: '15px', fontWeight: '600', color: theme.text }}>
            {t('config.showAnswers')}
          </text>
          <Switch checked={showAnswers} onChange={setShowAnswers} />
        </view>
      </Card>

      {mode === 'no_mistake' ? (
        <view style={{ marginTop: '12px' }}>
          <InlineNote icon="shield">
            <text style={{ fontSize: '12.5px', color: theme.primary, lineHeight: '18px' }}>
              {t('workout.noMistakeHint')}
            </text>
          </InlineNote>
        </view>
      ) : mode === 'accuracy_challenge' ? (
        <view style={{ marginTop: '12px' }}>
          <InlineNote icon="target">
            <text style={{ fontSize: '12.5px', color: theme.primary, lineHeight: '18px' }}>
              {t('workout.accuracyChallengeHint')}
            </text>
          </InlineNote>
        </view>
      ) : null}

      {retryIncorrect && mode !== 'no_mistake' ? (
        <view style={{ marginTop: '12px' }}>
          <InlineNote icon="info">
            <text style={{ fontSize: '12.5px', color: theme.primary, lineHeight: '18px' }}>
              {t('config.retryHint')}
            </text>
          </InlineNote>
        </view>
      ) : null}

      <view style={{ marginTop: '24px' }}>
        <Button label={t('config.start')} onPress={start} variant="primary" size="lg" icon="play" />
      </view>
    </Screen>
  );
}
