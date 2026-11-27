import type { CSSProperties } from '@lynx-js/types';
import { Button as LynxButton } from '@lynx-js/lynx-ui';
import { Icon } from './Icon.js';
import type { IconName } from './icons.js';
import { useApp, type TabId } from '../app/providers/AppStore.js';
import type { MessageKey } from '../services/localization/index.js';

const TABS: Array<{ key: TabId; icon: IconName; labelKey: MessageKey }> = [
  { key: 'home', icon: 'home', labelKey: 'nav.home' },
  { key: 'practice', icon: 'practice', labelKey: 'nav.practice' },
  { key: 'learn', icon: 'learn', labelKey: 'nav.learn' },
  { key: 'progress', icon: 'progress', labelKey: 'nav.progress' },
  { key: 'settings', icon: 'settings', labelKey: 'nav.settings' },
];

/** Bottom navigation bar: five destinations, glass surface. */
export function TabBar() {
  const { tab, setTab, theme, t, tapFeedback } = useApp();

  const itemStyle = (active: boolean): CSSProperties => ({
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '0px',
    height: '54px',
    borderRadius: '18px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: active ? `${theme.primary}1F` : 'transparent',
    borderWidth: active ? '1px' : 0,
    borderStyle: 'solid',
    borderColor: active ? `${theme.primary}40` : 'transparent',
  });

  return (
    <view
      style={{
        paddingLeft: '14px',
        paddingRight: '14px',
        paddingBottom: '12px',
        paddingTop: '4px',
      }}
    >
      <view
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: theme.glass,
          backgroundImage: theme.glassGradient,
          borderRadius: '26px',
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: theme.glassBorder,
          boxShadow: theme.shadowUp,
          paddingLeft: '6px',
          paddingRight: '6px',
          paddingTop: '6px',
          paddingBottom: '6px',
        }}
      >
        {TABS.map((item) => {
          const active = tab === item.key;
          return (
            <LynxButton
              key={item.key}
              className="aru-pressable"
              onClick={() => {
                tapFeedback();
                setTab(item.key);
              }}
              style={itemStyle(active)}
            >
              <Icon
                name={item.icon}
                size={21}
                color={active ? theme.primary : theme.muted}
              />
              <text
                style={{
                  fontSize: '11px',
                  fontWeight: active ? '800' : '600',
                  color: active ? theme.primary : theme.muted,
                  marginTop: '3px',
                  textAlign: 'center',
                }}
              >
                {t(item.labelKey)}
              </text>
            </LynxButton>
          );
        })}
      </view>
    </view>
  );
}

export default TabBar;
