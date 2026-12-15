export function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Almacenamiento no disponible (modo privado). La app sigue funcionando.
  }
}

export function readBoolean(key, fallback) {
  const value = readStorage(key);
  if (value === null) return fallback;
  return value === 'true';
}

export function writeBoolean(key, value) {
  writeStorage(key, String(Boolean(value)));
}
