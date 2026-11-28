import type { CSSProperties } from '@lynx-js/types';
import { Button as LynxButton } from '@lynx-js/lynx-ui';
import { Icon } from './Icon.js';
import type { IconName } from './icons.js';
import { useApp, type TabId } from '../app/providers/AppStore.js';
import { useViewport } from '../utils/viewport.js';
import type { MessageKey } from '../services/localization/index.js';

const TABS: Array<{ key: TabId; icon: IconName; labelKey: MessageKey }> = [
  { key: 'home', icon: 'home', labelKey: 'nav.home' },
  { key: 'practice', icon: 'practice', labelKey: 'nav.practice' },
  { key: 'learn', icon: 'learn', labelKey: 'nav.learn' },
  { key: 'progress', icon: 'progress', labelKey: 'nav.progress' },
  { key: 'settings', icon: 'settings', labelKey: 'nav.settings' },
];

/** Floating iOS Liquid Glass bottom navigation dock. */
export function TabBar() {
  const { tab, setTab, theme, t, tapFeedback } = useApp();
  const vp = useViewport();

  const itemStyle = (active: boolean): CSSProperties => ({
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '0px',
    height: vp.compactHeight ? '50px' : '54px',
    borderRadius: '22px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: active
      ? theme.name === 'dark'
        ? 'rgba(59, 158, 255, 0.22)'
        : 'rgba(255, 255, 255, 0.88)'
      : 'transparent',
    borderWidth: active ? '1px' : 0,
    borderStyle: 'solid',
    borderColor: active ? theme.glassBorder : 'transparent',
    boxShadow: active ? `0 4px 12px ${theme.primary}22` : 'none',
  });

  return (
    <view
      style={{
        paddingLeft: `${vp.compactWidth ? 10 : 14}px`,
        paddingRight: `${vp.compactWidth ? 10 : 14}px`,
        paddingBottom: '12px',
        paddingTop: '4px',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <view
        style={{
          width: '100%',
          maxWidth: vp.isTablet ? '540px' : '100%',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: theme.glass,
          backgroundImage: theme.glassGradient,
          borderRadius: '30px',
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
                size={20}
                color={active ? theme.primary : theme.muted}
                strokeWidth={active ? 2.2 : 1.8}
              />
              <text
                style={{
                  fontSize: vp.compactWidth ? '10px' : '11px',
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
