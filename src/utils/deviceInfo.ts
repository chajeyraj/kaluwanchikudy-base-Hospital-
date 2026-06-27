export function getDeviceInfo(): string {
  const ua = navigator.userAgent;
  if (/Mobile|Android|iPhone/i.test(ua)) return 'Mobile Device';
  if (/Tablet|iPad/i.test(ua)) return 'Tablet';
  return 'Desktop';
}

export function getMockIpAddress(): string {
  return `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
}

import { formatDate, formatClockTime } from './dateFormat';

export function formatTimestamp(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  return {
    date: formatDate(d.toISOString().slice(0, 10)),
    time: formatClockTime(d),
  };
}

export function calculateSessionHours(loginTime: string, logoutTime: string): number {
  const ms = new Date(logoutTime).getTime() - new Date(loginTime).getTime();
  return Math.round((ms / 3600000) * 100) / 100;
}

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
