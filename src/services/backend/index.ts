import { createHttpBackend } from './httpBackend';
import { createMockBackend } from './mockBackend';
import type { BackendAdapter } from './types';

const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();

export const usingRemoteBackend = Boolean(apiBaseUrl);

export const backend: BackendAdapter = apiBaseUrl
  ? createHttpBackend(apiBaseUrl)
  : createMockBackend();
