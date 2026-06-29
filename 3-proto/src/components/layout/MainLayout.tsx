import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { AppLayout } from 'ds-mpre-2026';
import type { SidebarItem } from 'ds-mpre-2026';
import { ShieldAlert, ClipboardList, LayoutGrid } from 'lucide-react';

const BO_SIDEBAR_ITEMS: SidebarItem[] = [
  {
    id: 'siniestros',
    label: 'Siniestros graves',
    icon: ShieldAlert,
    href: '/siniestros',
  },
];

const PREVENTOR_SIDEBAR_ITEMS: SidebarItem[] = [
  {
    id: 'actividades',
    label: 'Mis actividades',
    icon: ClipboardList,
    href: '/actividades',
  },
];

export function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const isPreventor = location.pathname.startsWith('/actividades');
  const sidebarItems: SidebarItem[] = isPreventor
    ? PREVENTOR_SIDEBAR_ITEMS
    : BO_SIDEBAR_ITEMS;

  const activeItems = sidebarItems.map((item) => ({
    ...item,
    active: location.pathname.startsWith(item.href ?? ''),
  }));

  return (
    <AppLayout
      sidebarItems={activeItems}
      onSidebarItemClick={(item) => {
        if (item.href) navigate(item.href);
      }}
      sidebarLogo={
        <div className="flex items-center gap-2">
          <LayoutGrid size={20} className="text-white" />
          <span className="text-white font-semibold text-sm">SIMP</span>
        </div>
      }
      headerTitle="PRAM — Siniestros graves"
      headerActions={
        <button
          onClick={() => navigate(isPreventor ? '/siniestros' : '/actividades')}
          className="text-xs px-3 py-1.5 rounded border border-border text-text-secondary hover:bg-background-alt transition-colors"
        >
          {isPreventor ? 'Vista BO' : 'Vista Preventor'}
        </button>
      }
    >
      <Outlet />
    </AppLayout>
  );
}
