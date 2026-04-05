import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { createHttpBackend } from './httpBackend';
import { createMockBackend } from './mockBackend';
import type { BackendAdapter } from './types';

const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();

function getExpoHostFromRuntime(): string | null {
  const expoHostUri =
    (Constants.expoConfig as any)?.hostUri ??
    (Constants as any)?.manifest2?.extra?.expoGo?.debuggerHost ??
    (Constants as any)?.manifest?.debuggerHost;

  if (typeof expoHostUri !== 'string' || !expoHostUri.length) {
    return null;
  }

  return expoHostUri.split(':')[0] || null;
}

function buildApiBaseUrlCandidates(baseUrl: string): string[] {
  const normalized = baseUrl.trim().replace(/\/+$/, '');
  const candidates = [normalized];

  try {
    const parsed = new URL(normalized);
    const isLocalHost =
      parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';

    if (isLocalHost && Platform.OS === 'android') {
      const androidEmulatorUrl = `${parsed.protocol}//10.0.2.2${parsed.port ? `:${parsed.port}` : ''}`;
      candidates.push(androidEmulatorUrl);
    }

    if (isLocalHost) {
      const expoLanHost = getExpoHostFromRuntime();
      if (
        expoLanHost &&
        expoLanHost !== 'localhost' &&
        expoLanHost !== '127.0.0.1'
      ) {
        const expoLanUrl = `${parsed.protocol}//${expoLanHost}${parsed.port ? `:${parsed.port}` : ''}`;
        candidates.push(expoLanUrl);
      }
    }
  } catch {
    return candidates;
  }

  return candidates.filter(
    (candidate, index, all) => all.indexOf(candidate) === index
  );
}

export const usingRemoteBackend = Boolean(apiBaseUrl);

const apiBaseUrlCandidates = apiBaseUrl
  ? buildApiBaseUrlCandidates(apiBaseUrl)
  : [];

export const backend: BackendAdapter = apiBaseUrl
  ? createHttpBackend(apiBaseUrlCandidates)
  : createMockBackend();
