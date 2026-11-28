import { Link, useLocation } from 'react-router-dom';
import { ShieldAlert, LayoutDashboard, List, PlusCircle } from 'lucide-react';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/incidents', label: 'Incidents', icon: List },
  { to: '/incidents/new', label: 'New Incident', icon: PlusCircle },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen flex bg-gray-950 text-gray-100">
      <aside className="w-60 shrink-0 border-r border-gray-800 bg-gray-900/60 flex flex-col">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-gray-800">
          <ShieldAlert className="w-6 h-6 text-indigo-400" />
          <div>
            <div className="font-bold tracking-tight text-white leading-none">AEGIS</div>
            <div className="text-[11px] text-gray-400 mt-0.5">Volopay Assignment</div>
          </div>
        </div>
        <nav className="p-3 space-y-1 flex-1">
          {NAV.map(({ to, label, icon: Icon }) => {
            const active = to === '/' ? pathname === '/' : pathname.startsWith(to) && (to !== '/incidents' || pathname === '/incidents');
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-gray-400 hover:text-gray-100 hover:bg-gray-800/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-gray-800 text-xs text-gray-500">
          MCP Streamable HTTP · /mcp
        </div>
      </aside>
      <main className="flex-1 min-w-0 overflow-auto">
        <div className="max-w-6xl mx-auto p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
