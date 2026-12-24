const PREFIX = 'merrychaos:';
const SESSION_KEY = 'merrychaos:session';

/** Load a JSON value; returns `fallback` when missing, unparsable, or of a different shape than the fallback. */
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw == null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (parsed == null) return fallback;
    if (Array.isArray(fallback)) return (Array.isArray(parsed) ? parsed : fallback) as T;
    if (fallback !== null && typeof fallback === 'object') {
      return (typeof parsed === 'object' && !Array.isArray(parsed) ? { ...fallback, ...(parsed as object) } : fallback) as T;
    }
    return (typeof parsed === typeof fallback ? parsed : fallback) as T;
  } catch {
    return fallback;
  }
}

/** Load the raw parsed JSON (unknown shape) so callers can sanitise it themselves. Missing or broken: undefined. */
export function loadRaw(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw == null) return undefined;
    return JSON.parse(raw) as unknown;
  } catch {
    return undefined;
  }
}

export function save<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage full or disabled: the chaos continues regardless */
  }
}

export function remove(key: string): void {
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
    /* ignore */
  }
}

export function clearAll(): void {
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(PREFIX)) keys.push(k);
    }
    keys.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
}

/** The per-tab session record (sessionStorage 'merrychaos:session'): unknown shape, sanitise before use. */
export function sessionLoad(): unknown {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (raw == null) return undefined;
    return JSON.parse(raw) as unknown;
  } catch {
    return undefined;
  }
}

export function sessionSave(value: unknown): void {
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

export function sessionClear(): void {
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
}
