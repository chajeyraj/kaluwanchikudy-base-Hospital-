import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatedBackground } from './AnimatedBackground';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { rememberRoute } from '../routing/LastRouteRedirect';

export function MainLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    rememberRoute(location.pathname);
  }, [location.pathname]);

  return (
    <div className="h-screen overflow-hidden">
      <AnimatedBackground />
      <Sidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
      <TopBar
        onMenuClick={() => setMobileOpen((o) => !o)}
        menuOpen={mobileOpen}
      />

      <main className="lg:ml-[var(--sidebar-width)] h-screen overflow-y-auto overflow-x-hidden pt-[var(--header-height)] scroll-smooth">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 lg:py-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
