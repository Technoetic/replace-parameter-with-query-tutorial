const prefix = 'cinema-rpq-v1:';
const memory = new Map();

// Keep the lesson usable even if storage is disabled in a private window.
export function read(key) {
  if (memory.has(key)) return memory.get(key);
  try { return JSON.parse(sessionStorage.getItem(prefix + key)); }
  catch { return null; }
}
export function write(key, value) {
  try {
    sessionStorage.setItem(prefix + key, JSON.stringify(value));
    memory.delete(key);
    return true;
  } catch {
    memory.set(key, value);
    return false;
  }
}
