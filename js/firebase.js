const SESSION_KEY = "tikum_cashier_session_v1";
const TTL_24H_MS = 24 * 60 * 60 * 1000;

export function saveCashierSession(pinVersion = "default") {
  const now = Date.now();
  const payload = {
    unlockedAt: now,
    expiresAt: now + TTL_24H_MS,
    pinVersion: String(pinVersion || "default")
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
}

export function isCashierSessionValid(currentPinVersion = "default") {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    const session = JSON.parse(raw);
    if (!session?.expiresAt) return false;
    if (Date.now() >= session.expiresAt) {
      clearCashierSession();
      return false;
    }
    return session.pinVersion === String(currentPinVersion || "default");
  } catch {
    return false;
  }
}

export function getSessionRemainingHours() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return 0;
    const session = JSON.parse(raw);
    const diff = (session?.expiresAt || 0) - Date.now();
    return diff > 0 ? Math.ceil(diff / (60 * 60 * 1000)) : 0;
  } catch {
    return 0;
  }
}

export function clearCashierSession() {
  localStorage.removeItem(SESSION_KEY);
}
