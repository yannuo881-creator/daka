import axios from 'axios';
import dayjs from 'dayjs';
import { Capacitor } from '@capacitor/core';
import type { Log, StorageMode } from '../types/log';

const SERVER_URL_KEY = 'daka_server_url';
const LOCAL_LOGS_KEY = 'daka_local_logs';

export function getSavedServerUrl(): string {
  return localStorage.getItem(SERVER_URL_KEY)?.trim() ?? '';
}

export function saveServerUrl(url: string): void {
  const cleaned = url.trim().replace(/\/+$/, '');
  if (cleaned) {
    localStorage.setItem(SERVER_URL_KEY, cleaned);
  } else {
    localStorage.removeItem(SERVER_URL_KEY);
  }
}

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}

function getApiEndpoint(): string | null {
  const saved = getSavedServerUrl();
  if (saved) {
    return `${saved}/api/logs`;
  }
  const envBase = import.meta.env.VITE_API_BASE_URL?.trim()?.replace(/\/+$/, '');
  if (envBase) {
    return `${envBase}/api/logs`;
  }
  // Native apps (capacitor://localhost or https://localhost) cannot use relative /api/logs
  if (isNativeApp()) {
    return null;
  }
  return '/api/logs';
}

function readLocalLogs(): Log[] {
  try {
    const raw = localStorage.getItem(LOCAL_LOGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalLogs(logs: Log[]): void {
  localStorage.setItem(LOCAL_LOGS_KEY, JSON.stringify(logs));
}

export async function fetchLogs(): Promise<{ logs: Log[]; mode: StorageMode }> {
  const endpoint = getApiEndpoint();
  if (!endpoint) {
    return { logs: readLocalLogs(), mode: 'local' };
  }

  try {
    const response = await axios.get<{ logs: Log[] }>(endpoint, { timeout: 6000 });
    return { logs: response.data.logs ?? [], mode: 'remote' };
  } catch (err) {
    if (isNativeApp()) {
      // Fallback to local logs on mobile if server is temporarily unreachable
      return { logs: readLocalLogs(), mode: 'local' };
    }
    throw err;
  }
}

export async function createLog(): Promise<{ log: Log; mode: StorageMode }> {
  const endpoint = getApiEndpoint();
  if (!endpoint) {
    const newLog: Log = {
      id: Date.now(),
      timestamp: dayjs().format('YYYY-MM-DDTHH:mm:ss'),
    };
    const next = [newLog, ...readLocalLogs()];
    writeLocalLogs(next);
    return { log: newLog, mode: 'local' };
  }

  const response = await axios.post<{ log: Log }>(endpoint, undefined, { timeout: 6000 });
  return { log: response.data.log, mode: 'remote' };
}

export async function testServerConnection(baseUrl: string): Promise<boolean> {
  const cleaned = baseUrl.trim().replace(/\/+$/, '');
  if (!cleaned) return false;
  const response = await axios.get(`${cleaned}/api/logs`, { timeout: 5000 });
  return response.status >= 200 && response.status < 300;
}
