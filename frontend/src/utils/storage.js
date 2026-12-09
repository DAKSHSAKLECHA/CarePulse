export function readJSON(key, fallback, storage = localStorage) {
  try {
    const value = JSON.parse(storage.getItem(key));
    if (Array.isArray(fallback)) return Array.isArray(value) ? value : fallback;
    return value && typeof value === "object" && !Array.isArray(value) ? value : fallback;
  } catch { return fallback; }
}

export function medicineStorageKey() {
  const user = readJSON("user", {}, sessionStorage);
  return `cp_medicines_${user.id || "signed-out"}`;
}

export function takenStorageKey() {
  const user = readJSON("user", {}, sessionStorage);
  return `cp_taken_today_${user.id || "signed-out"}`;
}
