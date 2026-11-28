import { useEffect, useRef, useState } from '@lynx-js/react';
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

/** Floating iOS Liquid Glass bottom navigation dock with sliding droplet indicator. */
export function TabBar() {
  const { tab, setTab, theme, t, tapFeedback } = useApp();
  const vp = useViewport();
  const [stretching, setStretching] = useState(false);
  const prevTabRef = useRef<TabId>(tab);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (prevTabRef.current !== tab) {
      prevTabRef.current = tab;
      setStretching(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setStretching(false), 160);
    }
  }, [tab]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const activeIndex = Math.max(
    0,
    TABS.findIndex((item) => item.key === tab),
  );
  const itemHeight = vp.compactHeight ? '50px' : '54px';
  const pillPercent = 100 / TABS.length;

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
        <view
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            position: 'relative',
          }}
        >
          {/* persistent sliding liquid glass indicator */}
          <view
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${activeIndex * pillPercent}%`,
              width: `${pillPercent}%`,
              height: itemHeight,
              borderRadius: '22px',
              backgroundColor:
                theme.name === 'dark'
                  ? 'rgba(255, 255, 255, 0.14)'
                  : 'rgba(255, 255, 255, 0.92)',
              backgroundImage: theme.glassCtaGradient,
              borderWidth: '1px',
              borderStyle: 'solid',
              borderColor: theme.glassCtaBorder,
              boxShadow: theme.shadowUp,
              transform: stretching ? 'scaleX(1.16) scaleY(0.92)' : 'scaleX(1) scaleY(1)',
              transitionProperty: 'left, transform',
              transitionDuration: '320ms, 200ms',
              transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1), cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />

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
                style={{
                  flexGrow: 1,
                  flexShrink: 1,
                  flexBasis: '0px',
                  height: itemHeight,
                  borderRadius: '22px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'transparent',
                  position: 'relative',
                }}
              >
                <view
                  key={`${item.key}-${active ? 'on' : 'off'}`}
                  className={active ? 'mb-tab-icon-pop' : undefined}
                >
                  <Icon
                    name={item.icon}
                    size={20}
                    color={active ? theme.primary : theme.muted}
                    strokeWidth={active ? 2.25 : 1.8}
                  />
                </view>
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
    </view>
  );
}

export default TabBar;
