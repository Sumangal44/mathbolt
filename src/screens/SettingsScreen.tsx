import { useState } from '@lynx-js/react';
import { Screen, Card, SectionHeader, Row, Switch, Chip, SegmentedControl } from '../components/UI.js';
import { Icon } from '../components/Icon.js';
import { ConfirmSheet } from '../components/Feedback.js';
import { useApp } from '../app/providers/AppStore.js';
import { DIFFICULTIES } from '../features/types.js';
import type { Difficulty, KeypadKind, ThemePreference } from '../features/types.js';
import { LANGUAGE_LABEL_KEY } from '../services/localization/index.js';
import type { MessageKey } from '../services/localization/index.js';

const COUNT_PRESETS = [10, 20, 40];
const APP_VERSION = '1.0.0';
const PACKAGE_NAME = 'com.aru.mathworkout';

/** Preferences: theme, language, feedback, workout defaults, data, about. */
export function SettingsScreen() {
  const {
    t,
    theme,
    settings,
    profile,
    updateSettings,
    resetStats,
    exportData,
    showToast,
    tapFeedback,
  } = useApp();
  const [resetOpen, setResetOpen] = useState(false);

  const doExport = () => {
    'background only';
    tapFeedback();
    exportData();
    showToast(t('settings.exportDone'));
  };

  const confirmReset = () => {
    'background only';
    resetStats();
    setResetOpen(false);
    showToast(t('settings.resetDone'));
  };

  const switchRow = (
    icon: string,
    label: string,
    checked: boolean,
    onChange: (value: boolean) => void,
    rowKey: string,
    badgeColor: string = theme.primary,
  ) => (
    <view key={rowKey}>
      <view style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', minHeight: '52px' }}>
        <view
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '10px',
            backgroundColor: badgeColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: '12px',
            boxShadow: `0 4px 10px ${badgeColor}38`,
          }}
        >
          <Icon name={icon} size={17} color="#FFFFFF" />
        </view>
        <text style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', fontSize: '15px', fontWeight: '600', color: theme.text }}>
          {label}
        </text>
        <Switch checked={checked} onChange={onChange} />
      </view>
    </view>
  );

  const divider = <view style={{ height: '1px', backgroundColor: theme.hairline }} />;

  return (
    <Screen title={t('settings.title')}>
      {/* appearance */}
      <SectionHeader title={t('settings.appearance')} />
      <text style={{ fontSize: '13px', color: theme.muted, marginBottom: '8px' }}>
        {t('settings.theme')}
      </text>
      <SegmentedControl<ThemePreference>
        value={settings.theme}
        onChange={(value) => {
          tapFeedback();
          updateSettings({ theme: value });
        }}
        options={[
          { value: 'light', label: t('settings.theme.light') },
          { value: 'dark', label: t('settings.theme.dark') },
          { value: 'system', label: t('settings.theme.system') },
        ]}
      />

      {/* language */}
      <SectionHeader title={t('settings.language')} />
      <SegmentedControl<'en' | 'hi' | 'bn'>
        value={settings.language}
        onChange={(value) => {
          tapFeedback();
          updateSettings({ language: value });
        }}
        options={[
          { value: 'en', label: t(LANGUAGE_LABEL_KEY.en) },
          { value: 'hi', label: t(LANGUAGE_LABEL_KEY.hi) },
          { value: 'bn', label: t(LANGUAGE_LABEL_KEY.bn) },
        ]}
      />

      {/* feedback */}
      <SectionHeader title={t('settings.feedback')} />
      <Card style={{ paddingTop: '6px', paddingBottom: '6px' }}>
        {switchRow('volume', t('settings.sound'), settings.sound, (value) => updateSettings({ sound: value }), 'sound', theme.primary)}
        {divider}
        {switchRow('vibrate', t('settings.haptics'), settings.haptics, (value) => updateSettings({ haptics: value }), 'haptics', theme.accent)}
      </Card>

      {/* defaults */}
      <SectionHeader title={t('settings.defaults')} />
      <text style={{ fontSize: '13px', color: theme.muted, marginBottom: '8px' }}>
        {t('settings.defaultDifficulty')}
      </text>
      <view style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap' }}>
        {DIFFICULTIES.map((level: Difficulty) => (
          <Chip
            key={level}
            label={t(`difficulty.${level}` as MessageKey)}
            active={settings.defaultDifficulty === level}
            onPress={() => {
              tapFeedback();
              updateSettings({ defaultDifficulty: level });
            }}
          />
        ))}
      </view>

      <text style={{ fontSize: '13px', color: theme.muted, marginTop: '8px', marginBottom: '8px' }}>
        {t('settings.defaultCount')}
      </text>
      <view style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap' }}>
        {COUNT_PRESETS.map((value) => (
          <Chip
            key={value}
            label={`${value}`}
            active={settings.defaultCount === value}
            onPress={() => {
              tapFeedback();
              updateSettings({ defaultCount: value });
            }}
          />
        ))}
      </view>

      <text style={{ fontSize: '13px', color: theme.muted, marginTop: '10px', marginBottom: '8px' }}>
        {t('settings.defaultKeypad')}
      </text>
      <SegmentedControl<KeypadKind>
        value={settings.defaultKeypad}
        onChange={(value) => {
          tapFeedback();
          updateSettings({ defaultKeypad: value });
        }}
        options={[
          { value: 'phone', label: t('config.keypad.phone') },
          { value: 'calculator', label: t('config.keypad.calculator') },
        ]}
      />

      <Card style={{ marginTop: '14px', paddingTop: '6px', paddingBottom: '6px' }}>
        {switchRow(
          'clock',
          t('settings.defaultTimed'),
          settings.defaultTimed,
          (value) => updateSettings({ defaultTimed: value }),
          'defaultTimed',
          theme.success,
        )}
      </Card>

      {/* data */}
      <SectionHeader title={t('settings.data')} />
      <Card style={{ paddingTop: '6px', paddingBottom: '6px' }}>
        <Row label={t('settings.export')} icon="download" iconBadge iconColor={theme.primary} onPress={doExport} />
        {divider}
        <Row label={t('settings.reset')} icon="trash" iconBadge danger onPress={() => setResetOpen(true)} />
      </Card>
      <text style={{ fontSize: '12px', color: theme.muted, marginTop: '8px' }}>
        {`${profile.totalSessions} · ${profile.totalQuestions} · ${t('xp.label')} ${profile.xp}`}
      </text>

      {/* privacy */}
      <SectionHeader title={t('settings.privacy')} />
      <Card style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        <view
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '18px',
            backgroundColor: `${theme.success}1F`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: '12px',
          }}
        >
          <Icon name="lock" size={17} color={theme.success} />
        </view>
        <text style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', fontSize: '13.5px', color: theme.text, lineHeight: '21px' }}>
          {t('settings.privacyBody')}
        </text>
      </Card>

      {/* about */}
      <SectionHeader title={t('settings.about')} />
      <Card style={{ paddingTop: '6px', paddingBottom: '6px' }}>
        <Row label={t('app.name')} value={t('settings.version', { version: APP_VERSION })} />
        {divider}
        <Row label={t('settings.offline')} value="✓" />
        {divider}
        <Row label={t('settings.package', { name: PACKAGE_NAME })} />
      </Card>

      <view style={{ height: '24px' }} />

      <ConfirmSheet
        open={resetOpen}
        title={t('settings.resetTitle')}
        body={t('settings.resetBody')}
        confirmLabel={t('settings.resetConfirm')}
        cancelLabel={t('common.cancel')}
        destructive
        onConfirm={confirmReset}
        onCancel={() => setResetOpen(false)}
      />
    </Screen>
  );
}
