export function diffObjects(original, updated) {
  if (original === null || original === undefined) return updated; 

  if (typeof original !== 'object' || original === null) {
    // primitivo o null
    return original === updated ? null : updated;
  }

  if (Array.isArray(original) && Array.isArray(updated)) {
    // Para arrays, comparamos por índices y retornamos array con diferencias, o null si ninguna
    const diffs = [];
    let changed = false;
    const maxLen = Math.max(original.length, updated.length);
    for (let i = 0; i < maxLen; i++) {
      const diff = diffObjects(original[i], updated[i]);
      diffs.push(diff);
      if (diff !== null) changed = true;
    }
    return changed ? diffs : null;
  }

  // Para objetos normales
  const keys = new Set([...Object.keys(original), ...Object.keys(updated)]);
  const result = {};
  let changed = false;
  for (const key of keys) {
    const diff = diffObjects(original[key], updated[key]);
    if (diff !== null) {
      result[key] = diff;
      changed = true;
    }
  }
  return changed ? result : null;
}
