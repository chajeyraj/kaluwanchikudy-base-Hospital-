import { Navigate } from 'react-router-dom';

const LAST_ROUTE_KEY = 'hcams_last_route';
const BLOCKED = new Set(['/', '/login', '/nurse-session']);

export function LastRouteRedirect() {
  const last = localStorage.getItem(LAST_ROUTE_KEY);
  const target =
    last && !BLOCKED.has(last) && !last.includes('/login') ? last : '/dashboard';
  return <Navigate to={target} replace />;
}

export function rememberRoute(pathname: string) {
  if (!BLOCKED.has(pathname)) {
    localStorage.setItem(LAST_ROUTE_KEY, pathname);
  }
}
