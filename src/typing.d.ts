/**
 * Interface specification for the native modules implemented in
 * `android/app/src/main/java/com/aru/mathworkout/modules/`.
 *
 * These calls only ever run on the ReactLynx background thread.
 */
declare let NativeModules: {
  MathStorage: {
    setItem(key: string, value: string): void;
    getItem(key: string, callback: (value: string | null) => void): void;
    removeItem(key: string): void;
    clear(): void;
    getAll(callback: (json: string) => void): void;
  };

  MathFeedback: {
    playSound(name: string): void;
    haptic(style: string): void;
  };

  MathApp: {
    setBackHandlerEnabled(enabled: boolean): void;
    setKeepScreenOn(enabled: boolean): void;
    setSystemUiTheme(isDark: boolean): void;
    shareText(text: string): void;
    getAppInfo(callback: (json: string) => void): void;
  };
};
