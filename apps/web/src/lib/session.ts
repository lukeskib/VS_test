const USER_ID_KEY = "psiruk_user_id";
const SESSION_TOKEN_KEY = "psiruk_session_token";

export function getUserId() {
  const userId = localStorage.getItem(USER_ID_KEY);
  const sessionToken = localStorage.getItem(SESSION_TOKEN_KEY);
  if (!userId || !sessionToken) return null;
  return userId;
}

export function getSessionToken() {
  return localStorage.getItem(SESSION_TOKEN_KEY);
}

export function setSession(userId: string, sessionToken: string) {
  localStorage.setItem(USER_ID_KEY, userId);
  localStorage.setItem(SESSION_TOKEN_KEY, sessionToken);
}

export function clearSession() {
  localStorage.removeItem(USER_ID_KEY);
  localStorage.removeItem(SESSION_TOKEN_KEY);
}
