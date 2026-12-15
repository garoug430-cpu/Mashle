import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'mashle_jwt_token';

function resolveApiBaseUrl(): string {
  const configured =
    process.env.EXPO_PUBLIC_API_URL ??
    (Constants.expoConfig?.extra?.apiUrl as string | undefined) ??
    'http://10.0.2.2:4000';

  const trimmed = configured.replace(/\/$/, '');

  // Jika menggunakan URL lokal/LAN (10.x, 192.168.x, 172.x, localhost) di Expo Go,
  // otomatis cocokkan dengan IP host Metro aktif agar tetap terhubung meski IP Wi-Fi/hotspot berubah.
  const isLocalUrl =
    trimmed.includes('10.') ||
    trimmed.includes('192.168.') ||
    trimmed.includes('172.') ||
    trimmed.includes('localhost') ||
    trimmed.includes('127.0.0.1');

  if (__DEV__ && isLocalUrl) {
    const hostUri = Constants.expoConfig?.hostUri;
    const hostIp = hostUri?.split(':')[0];
    if (hostIp && hostIp !== 'localhost' && hostIp !== '127.0.0.1') {
      return `http://${hostIp}:4000`;
    }
  }

  return trimmed;
}

export const API_BASE_URL = resolveApiBaseUrl();

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

let onUnauthorizedCallback: (() => void) | null = null;

export function setOnUnauthorizedHandler(cb: (() => void) | null) {
  onUnauthorizedCallback = cb;
}

export async function saveToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function getToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function clearToken(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch {
    // ignore
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  withAuth = true
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> | undefined),
    };

    if (withAuth) {
      const token = await getToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    const text = await res.text();
    const json = text ? (JSON.parse(text) as Record<string, unknown>) : {};

    if (!res.ok) {
      const errObj = json.error as { code?: string; message?: string } | undefined;
      const code = errObj?.code ?? 'HTTP_ERROR';
      const message = errObj?.message ?? 'Terjadi kesalahan saat menghubungi server.';

      if (res.status === 401 && withAuth && (code === 'TOKEN_EXPIRED' || code === 'INVALID_TOKEN')) {
        await clearToken();
        onUnauthorizedCallback?.();
      }
      throw new ApiError(res.status, code, message);
    }

    return json as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ApiError(408, 'TIMEOUT', 'Koneksi ke server melebihi batas waktu. Periksa jaringanmu.');
    }
    throw new ApiError(
      0,
      'NETWORK_ERROR',
      `Tidak bisa terhubung ke server MASHLE (${API_BASE_URL}). Pastikan backend menyala dan HP terhubung ke jaringan yang sama.`
    );
  } finally {
    clearTimeout(timer);
  }
}
