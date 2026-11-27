import './App.css';

import type { ReactNode } from '@lynx-js/react';
import { AppProvider, useApp } from './app/providers/AppStore.js';
import { useViewport } from './utils/viewport.js';
import { TabBar } from './components/TabBar.js';
import { ToastHost } from './components/Feedback.js';
import { Icon } from './components/Icon.js';
import { Ambient } from './components/UI.js';

import { HomeScreen } from './screens/HomeScreen.js';
import { PracticeScreen } from './screens/PracticeScreen.js';
import { ConfigScreen } from './screens/ConfigScreen.js';
import { WorkoutScreen } from './screens/WorkoutScreen.js';
import { ResultsScreen } from './screens/ResultsScreen.js';
import { LearnScreen } from './screens/LearnScreen.js';
import { LessonScreen } from './screens/LessonScreen.js';
import { CheatSheetScreen } from './screens/CheatSheetScreen.js';
import { ProgressScreen } from './screens/ProgressScreen.js';
import { SettingsScreen } from './screens/SettingsScreen.js';

/** Splash shown while persisted state is being loaded. */
function Splash() {
  const { theme } = useApp();
  return (
    <view
      style={{
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: '0px',
        width: '100%',
        height: '100%',
        backgroundColor: theme.bg,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '14px',
      }}
    >
      <view
        style={{
          width: '76px',
          height: '76px',
          borderRadius: '24px',
          backgroundColor: theme.primary,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: `0 14px 30px ${theme.primary}55`,
        }}
      >
        <Icon name="zap" size={38} color={theme.textInverse} />
      </view>
      <text style={{ fontSize: '19px', fontWeight: '800', color: theme.text }}>ARU</text>
      <view
        style={{
          width: '120px',
          height: '5px',
          borderRadius: '3px',
          backgroundColor: theme.inset,
          display: 'flex',
        }}
      >
        <view
          className="aru-pulse"
          style={{
            width: '60%',
            height: '5px',
            borderRadius: '3px',
            backgroundColor: theme.primary,
          }}
        />
      </view>
    </view>
  );
}

/** Chooses the active tab screen or the top of the navigation stack. */
function Router() {
  const { tab, stack } = useApp();
  const top = stack[stack.length - 1];

  let content: ReactNode;
  if (top) {
    switch (top.name) {
      case 'config':
        content = <ConfigScreen mode={top.mode} table={top.table} />;
        break;
      case 'workout':
        content = <WorkoutScreen />;
        break;
      case 'results':
        content = <ResultsScreen />;
        break;
      case 'lesson':
        content = <LessonScreen id={top.id} />;
        break;
      case 'cheatsheet':
        content = <CheatSheetScreen kind={top.kind} table={top.table} />;
        break;
      default:
        content = <HomeScreen />;
    }
  } else {
    switch (tab) {
      case 'practice':
        content = <PracticeScreen />;
        break;
      case 'learn':
        content = <LearnScreen />;
        break;
      case 'progress':
        content = <ProgressScreen />;
        break;
      case 'settings':
        content = <SettingsScreen />;
        break;
      case 'home':
      default:
        content = <HomeScreen />;
    }
  }

  // Stack screens are full-screen flows; the tab bar returns on pop.
  const showTabs = stack.length === 0;

  return (
    <view
      style={{
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: '0px',
        width: '100%',
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <view
        style={{
          flexGrow: 1,
          flexShrink: 1,
          flexBasis: '0px',
          width: '100%',
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {content}
      </view>
      {showTabs ? <TabBar /> : null}
    </view>
  );
}

function Shell() {
  const { ready, theme } = useApp();
  const vp = useViewport();
  return (
    <view
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: theme.bg,
        paddingTop: vp.topInset > 0 ? `${vp.topInset}px` : 0,
        paddingBottom: vp.bottomInset > 0 ? `${vp.bottomInset}px` : 0,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Ambient />
      {ready ? <Router /> : <Splash />}
      <ToastHost />
    </view>
  );
}

export function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
