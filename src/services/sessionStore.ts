import AsyncStorage from '@react-native-async-storage/async-storage';
import type { UserRole } from '../types/app';
import type { AuthSession } from './backend/types';

const SESSION_KEY = '@credstart/auth-session/v1';

function isRole(value: unknown): value is UserRole {
  return value === 'student' || value === 'admin';
}

function isValidSession(value: unknown): value is AuthSession {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const session = value as Partial<AuthSession>;
  return (
    Boolean(session.token) && isRole(session.role) && Boolean(session.user)
  );
}

export async function saveSession(session: AuthSession): Promise<void> {
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export async function loadSession(): Promise<AuthSession | null> {
  const raw = await AsyncStorage.getItem(SESSION_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (isValidSession(parsed)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<void> {
  await AsyncStorage.removeItem(SESSION_KEY);
}
