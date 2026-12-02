const storageKey = "fastmet-fleet-registration";
let currentSession: string | null = null;

export function storeRegistrationSession(session: string) {
  currentSession = session;
  try {
    localStorage.setItem(storageKey, session);
    return true;
  } catch {
    return false;
  }
}

export function readRegistrationSession() {
  try {
    return localStorage.getItem(storageKey) ?? currentSession;
  } catch {
    return currentSession;
  }
}

export function clearRegistrationSession() {
  currentSession = null;
  try {
    localStorage.removeItem(storageKey);
  } catch {
    // The current tab no longer retains the proof.
  }
}
