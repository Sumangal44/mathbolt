/**
 * Thin, resilient wrapper around the `MathStorage` native module.
 *
 * In a real Lynx runtime the data lives in a private SharedPreferences file.
 * When the module is unavailable (unit tests, web preview) we transparently
 * fall back to an in-memory map so the rest of the app never has to care.
 */

const memory = new Map<string, string>();

let nativeAvailable: boolean | null = null;

function module(): typeof NativeModules.MathStorage | null {
  if (nativeAvailable === false) return null;
  try {
    const candidate = (NativeModules as unknown as { MathStorage?: typeof NativeModules.MathStorage })
      ?.MathStorage;
    if (candidate && typeof candidate.setItem === 'function') {
      nativeAvailable = true;
      return candidate;
    }
  } catch {
    // NativeModules itself is missing.
  }
  nativeAvailable = false;
  return null;
}

export function storageSet(key: string, value: string): void {
  const impl = module();
  if (impl) impl.setItem(key, value);
  else memory.set(key, value);
}

export function storageRemove(key: string): void {
  const impl = module();
  if (impl) impl.removeItem(key);
  else memory.delete(key);
}

export function storageClear(): void {
  const impl = module();
  if (impl) impl.clear();
  else memory.clear();
}

export function storageGet(key: string): Promise<string | null> {
  const impl = module();
  if (!impl) return Promise.resolve(memory.get(key) ?? null);
  return new Promise((resolve) => {
    try {
      impl.getItem(key, (value) => resolve(value ?? null));
    } catch {
      resolve(null);
    }
  });
}

export function storageGetAll(): Promise<Record<string, string>> {
  const impl = module();
  if (!impl) return Promise.resolve(Object.fromEntries(memory));
  return new Promise((resolve) => {
    try {
      impl.getAll((json) => {
        try {
          resolve(json ? (JSON.parse(json) as Record<string, string>) : {});
        } catch {
          resolve({});
        }
      });
    } catch {
      resolve({});
    }
  });
}
