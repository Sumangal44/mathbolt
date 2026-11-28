import { useState } from '@lynx-js/react';
import { Screen, Card, SectionHeader, Row, Switch, SegmentedControl } from '../components/UI.js';
import { Icon } from '../components/Icon.js';
import { MathBoltLogo } from '../components/MathBoltLogo.js';
import { RankBadge } from '../components/RankBadge.js';
import { ConfirmSheet } from '../components/Feedback.js';
import { useApp } from '../app/providers/AppStore.js';
import { rankFromXp } from '../services/scoring/ranks.js';
import { chunkRows, useViewport } from '../utils/viewport.js';
import { DIFFICULTIES } from '../features/types.js';
import type { Difficulty, KeypadKind, ThemePreference } from '../features/types.js';
import { LANGUAGE_LABEL_KEY } from '../services/localization/index.js';
import type { MessageKey } from '../services/localization/index.js';

const COUNT_PRESETS = [10, 20, 40] as const;
const APP_VERSION = '1.0.0';

function SettingFieldHeader({
  icon,
  color,
  title,
  value,
}: {
  icon: string;
  color: string;
  title: string;
  value?: string;
}) {
  const { theme } = useApp();
  return (
    <view
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: '10px',
      }}
    >
      <view
        style={{
          width: '30px',
          height: '30px',
          borderRadius: '9px',
          backgroundColor: color,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: '10px',
          boxShadow: `0 4px 10px ${color}38`,
        }}
      >
        <Icon name={icon} size={16} color="#FFFFFF" />
      </view>
      <text
        style={{
          flexGrow: 1,
          flexShrink: 1,
          flexBasis: '0px',
          fontSize: '15px',
          fontWeight: '700',
          color: theme.text,
        }}
      >
        {title}
      </text>
      {value ? (
        <text style={{ fontSize: '13px', fontWeight: '600', color: theme.muted }}>{value}</text>
      ) : null}
    </view>
  );
}

/** Preferences: profile summary, appearance, language, feedback, workout defaults, data, privacy, about. */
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
  const vp = useViewport();
  const [resetOpen, setResetOpen] = useState(false);

  const rankInfo = rankFromXp(profile.xp);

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

  const divider = <view style={{ height: '1px', backgroundColor: theme.hairline, marginTop: '14px', marginBottom: '14px' }} />;
  const rowDivider = <view style={{ height: '1px', backgroundColor: theme.hairline }} />;

  const difficultyRows = chunkRows(DIFFICULTIES, vp.compactWidth ? 2 : 3);
  const difficultyDesc = t(`config.difficulty.${settings.defaultDifficulty}.desc` as MessageKey);

  const profileCard = (
    <Card
      style={{
        padding: vp.compactWidth ? '16px' : '18px',
        gap: '14px',
      }}
    >
      <view style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '14px' }}>
        <MathBoltLogo
          size={vp.compactWidth ? 52 : 58}
          interactive
          onZap={() => showToast('MathBolt ⚡')}
        />
        <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', display: 'flex', flexDirection: 'column' }}>
          <text style={{ fontSize: '19px', fontWeight: '800', color: theme.text, letterSpacing: '-0.3px' }}>
            {t('app.name')}
          </text>
          <view style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
            <RankBadge id={rankInfo.rank.id} size={18} />
            <text style={{ fontSize: '13px', fontWeight: '700', color: theme.muted }}>
              {`#${rankInfo.rank.tierLabel} ${t(`rank.${rankInfo.rank.id}` as MessageKey)} · ${t('settings.offline')}`}
            </text>
          </view>
        </view>
        <view
          style={{
            paddingLeft: '11px',
            paddingRight: '11px',
            paddingTop: '6px',
            paddingBottom: '6px',
            borderRadius: '999px',
            backgroundColor: `${theme.primary}18`,
          }}
        >
          <text style={{ fontSize: '12.5px', fontWeight: '800', color: theme.primary }}>
            {`v${APP_VERSION}`}
          </text>
        </view>
      </view>

      <view style={{ display: 'flex', flexDirection: 'row', gap: '8px' }}>
        {[
          { key: 'sessions', label: t('progress.sessions'), value: `${profile.totalSessions}` },
          { key: 'solved', label: t('progress.solved'), value: `${profile.totalQuestions}` },
          { key: 'xp', label: t('xp.label'), value: `${profile.xp}` },
        ].map((stat) => (
          <view
            key={stat.key}
            style={{
              flexGrow: 1,
              flexShrink: 1,
              flexBasis: '0px',
              paddingTop: '9px',
              paddingBottom: '9px',
              paddingLeft: '8px',
              paddingRight: '8px',
              borderRadius: '15px',
              backgroundColor: theme.inset,
              borderWidth: '1px',
              borderStyle: 'solid',
              borderColor: theme.insetBorder,
              boxShadow: theme.shadowDown,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <text style={{ fontSize: '16px', fontWeight: '800', color: theme.text }}>
              {stat.value}
            </text>
            <text style={{ fontSize: '11px', fontWeight: '600', color: theme.muted, marginTop: '2px', textAlign: 'center' }}>
              {stat.label}
            </text>
          </view>
        ))}
      </view>
    </Card>
  );

  const appearanceSection = (
    <view style={{ display: 'flex', flexDirection: 'column' }}>
      <SectionHeader title={t('settings.appearance')} />
      <Card>
        <SettingFieldHeader
          icon={theme.name === 'dark' ? 'moon' : 'sun'}
          color={theme.primary}
          title={t('settings.theme')}
          value={t(`settings.theme.${settings.theme}` as MessageKey)}
        />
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

        {divider}

        <SettingFieldHeader
          icon="globe"
          color={theme.primaryDeep}
          title={t('settings.language')}
          value={t(LANGUAGE_LABEL_KEY[settings.language])}
        />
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
      </Card>
    </view>
  );

  const feedbackSection = (
    <view style={{ display: 'flex', flexDirection: 'column' }}>
      <SectionHeader title={t('settings.feedback')} />
      <Card style={{ paddingTop: '6px', paddingBottom: '6px' }}>
        <Row
          icon="volume"
          iconBadge
          iconColor={theme.primary}
          label={t('settings.sound')}
          trailing={
            <Switch
              checked={settings.sound}
              onChange={(value) => updateSettings({ sound: value })}
            />
          }
        />
        {rowDivider}
        <Row
          icon="vibrate"
          iconBadge
          iconColor={theme.accent}
          label={t('settings.haptics')}
          trailing={
            <Switch
              checked={settings.haptics}
              onChange={(value) => updateSettings({ haptics: value })}
            />
          }
        />
      </Card>
    </view>
  );

  const defaultsSection = (
    <view style={{ display: 'flex', flexDirection: 'column' }}>
      <SectionHeader title={t('settings.defaults')} />
      <Card>
        <SettingFieldHeader
          icon="target"
          color={theme.primary}
          title={t('settings.defaultDifficulty')}
          value={t(`difficulty.${settings.defaultDifficulty}` as MessageKey)}
        />
        <view style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {difficultyRows.map((row, rowIndex) => (
            <view
              key={`diff-row-${rowIndex}`}
              style={{ width: '100%', display: 'flex', flexDirection: 'row', gap: '8px' }}
            >
              {row.map((level: Difficulty) => {
                const active = settings.defaultDifficulty === level;
                return (
                  <view
                    key={level}
                    bindtap={() => {
                      tapFeedback();
                      updateSettings({ defaultDifficulty: level });
                    }}
                    className="aru-pressable"
                    style={{
                      flexGrow: 1,
                      flexShrink: 1,
                      flexBasis: '0px',
                      minHeight: '38px',
                      paddingLeft: '8px',
                      paddingRight: '8px',
                      paddingTop: '6px',
                      paddingBottom: '6px',
                      borderRadius: '14px',
                      backgroundColor: active ? theme.primary : theme.inset,
                      backgroundImage: active
                        ? `linear-gradient(135deg, ${theme.primarySoft}, ${theme.primary})`
                        : undefined,
                      borderWidth: '1px',
                      borderStyle: 'solid',
                      borderColor: active ? 'rgba(255, 255, 255, 0.34)' : theme.insetBorder,
                      boxShadow: active ? `0 6px 14px ${theme.primary}40` : theme.shadowDown,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <text
                      style={{
                        fontSize: vp.compactWidth ? '12.5px' : '13px',
                        fontWeight: active ? '700' : '600',
                        color: active ? '#FFFFFF' : theme.text,
                        textAlign: 'center',
                      }}
                    >
                      {t(`difficulty.${level}` as MessageKey)}
                    </text>
                  </view>
                );
              })}
              {Array.from({ length: (vp.compactWidth ? 2 : 3) - row.length }).map((_, emptyIndex) => (
                <view
                  key={`diff-pad-${emptyIndex}`}
                  style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px' }}
                />
              ))}
            </view>
          ))}
        </view>
        <text style={{ fontSize: '12px', color: theme.muted, marginTop: '8px', lineHeight: '17px' }}>
          {difficultyDesc}
        </text>

        {divider}

        <SettingFieldHeader
          icon="grid"
          color={theme.primarySoft}
          title={t('settings.defaultCount')}
          value={`${settings.defaultCount}`}
        />
        <SegmentedControl<`${number}`>
          value={`${settings.defaultCount}`}
          onChange={(value) => {
            tapFeedback();
            updateSettings({ defaultCount: Number(value) });
          }}
          options={COUNT_PRESETS.map((value) => ({
            value: `${value}` as `${number}`,
            label: `${value}`,
          }))}
        />

        {divider}

        <SettingFieldHeader
          icon="calculator"
          color={theme.accent}
          title={t('settings.defaultKeypad')}
        />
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

        {divider}

        <Row
          icon="clock"
          iconBadge
          iconColor={theme.success}
          label={t('settings.defaultTimed')}
          trailing={
            <Switch
              checked={settings.defaultTimed}
              onChange={(value) => updateSettings({ defaultTimed: value })}
            />
          }
        />
      </Card>
    </view>
  );

  const dataAndPrivacySection = (
    <view style={{ display: 'flex', flexDirection: 'column' }}>
      <SectionHeader title={t('settings.data')} />
      <Card style={{ paddingTop: '6px', paddingBottom: '6px' }}>
        <Row label={t('settings.export')} icon="download" iconBadge iconColor={theme.primary} onPress={doExport} />
        {rowDivider}
        <Row label={t('settings.reset')} icon="trash" iconBadge danger onPress={() => setResetOpen(true)} />
      </Card>

      <SectionHeader title={t('settings.privacy')} />
      <Card style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        <view
          style={{
            width: '34px',
            height: '34px',
            borderRadius: '11px',
            backgroundColor: theme.success,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: '12px',
            boxShadow: `0 4px 10px ${theme.success}38`,
          }}
        >
          <Icon name="lock" size={17} color="#FFFFFF" />
        </view>
        <text style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', fontSize: '13.5px', color: theme.text, lineHeight: '21px' }}>
          {t('settings.privacyBody')}
        </text>
      </Card>
    </view>
  );

  const aboutSection = (
    <view style={{ display: 'flex', flexDirection: 'column' }}>
      <SectionHeader title={t('settings.about')} />
      <Card style={{ paddingTop: '6px', paddingBottom: '6px' }}>
        <Row
          icon="bolt"
          iconBadge
          iconColor={theme.primary}
          label={t('app.name')}
          value={t('settings.version', { version: APP_VERSION })}
        />
        {rowDivider}
        <Row
          icon="shield"
          iconBadge
          iconColor={theme.success}
          label={t('settings.offline')}
          value="✓"
        />
      </Card>
    </view>
  );

  return (
    <Screen title={t('settings.title')}>
      {profileCard}

      {vp.isTablet ? (
        <view style={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-start', gap: '16px' }}>
          <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', display: 'flex', flexDirection: 'column' }}>
            {appearanceSection}
            {feedbackSection}
            {aboutSection}
          </view>
          <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', display: 'flex', flexDirection: 'column' }}>
            {defaultsSection}
            {dataAndPrivacySection}
          </view>
        </view>
      ) : (
        <view style={{ display: 'flex', flexDirection: 'column' }}>
          {appearanceSection}
          {feedbackSection}
          {defaultsSection}
          {dataAndPrivacySection}
          {aboutSection}
        </view>
      )}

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
