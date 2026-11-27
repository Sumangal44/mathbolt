import { Screen, Card, SectionHeader } from '../components/UI.js';
import { Icon } from '../components/Icon.js';
import type { IconName } from '../components/icons.js';
import { useApp } from '../app/providers/AppStore.js';
import { MODES } from '../features/modes.js';
import type { ModeGroup, ModeId } from '../features/types.js';
import type { MessageKey } from '../services/localization/index.js';

const GROUPS: Array<{ group: ModeGroup; labelKey: MessageKey; icon: IconName }> = [
  { group: 'basic', labelKey: 'practice.group.basic', icon: 'plus' },
  { group: 'advanced', labelKey: 'practice.group.advanced', icon: 'square' },
  { group: 'tables', labelKey: 'practice.group.tables', icon: 'grid' },
  { group: 'memory', labelKey: 'practice.group.memory', icon: 'brain' },
  { group: 'mixed', labelKey: 'practice.group.mixed', icon: 'bolt' },
];

/** Mode browser: every one of the 23 practice modes, grouped by skill. */
export function PracticeScreen() {
  const { t, theme, push, profile } = useApp();

  const accuracyFor = (mode: ModeId): number | null => {
    const bucket = profile.byCategory[mode];
    if (!bucket || bucket.attempted === 0) return null;
    return Math.round((bucket.correct / bucket.attempted) * 100);
  };

  return (
    <Screen title={t('practice.title')} subtitle={t('practice.subtitle')}>
      {GROUPS.map((group) => {
        const modes = MODES.filter((m) => m.group === group.group);
        if (modes.length === 0) return null;
        return (
          <view key={group.group} style={{ display: 'flex', flexDirection: 'column' }}>
            <SectionHeader title={t(group.labelKey)} />
            <view style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {modes.map((mode) => {
                const accuracy = accuracyFor(mode.id);
                return (
                  <Card
                    key={mode.id}
                    onPress={() => push({ name: 'config', mode: mode.id })}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      padding: '14px',
                      borderRadius: '18px',
                    }}
                  >
                    <view
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '20px',
                        backgroundColor: `${theme.primary}16`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '12px',
                      }}
                    >
                      <Icon name={mode.icon} size={19} color={theme.primary} />
                    </view>
                    <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', display: 'flex', flexDirection: 'column' }}>
                      <text style={{ fontSize: '15px', fontWeight: '700', color: theme.text }}>
                        {t(mode.labelKey as MessageKey)}
                      </text>
                      <text style={{ fontSize: '12px', color: theme.muted, marginTop: '2px' }}>
                        {accuracy === null
                          ? t('learn.notStarted')
                          : `${accuracy}% · ${t('progress.correct')}`}
                      </text>
                    </view>
                    <Icon name="chevronRight" size={18} color={theme.muted} />
                  </Card>
                );
              })}
            </view>
          </view>
        );
      })}

      <view style={{ height: '20px' }} />
    </Screen>
  );
}
