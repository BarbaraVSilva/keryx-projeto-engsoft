import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Package,
  Scale,
  Users,
  Wallet,
  Settings,
  LogOut,
  Plus,
  Menu,
  X,
  Activity,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useUXTracking } from '../hooks/useUXTracking';
import { KeryxLogo } from './KeryxLogo';
import { ErrorBoundary } from './ErrorBoundary';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/encomendas', label: 'Fila de Produção', icon: ClipboardList },
  { to: '/produtos', label: 'Catálogo & Fichas', icon: Package },
  { to: '/insumos', label: 'Insumos', icon: Scale },
  { to: '/clientes', label: 'Clientes', icon: Users },
  { to: '/financeiro', label: 'Fluxo de Caixa', icon: Wallet },
  { to: '/configuracoes', label: 'Configurações', icon: Settings },
  { to: '/telemetria', label: 'Telemetria & UX', icon: Activity },
  { to: '/pedido/demo-pedido-001', label: 'Pedido Público (Pix)', icon: ExternalLink },
];

export function Layout() {
  const { loja, usuario, logout } = useAuth();
  const navigate = useNavigate();
  const [menuAberto, setMenuAberto] = useState(false);
  useUXTracking();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      {/* Sidebar Desktop + Drawer Mobile */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 w-64 bg-[#0F172A] text-slate-100 flex flex-col border-r border-slate-800 transition-transform duration-200 lg:translate-x-0 lg:static ${
          menuAberto ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
          <KeryxLogo variant="light" size="md" />
          <button
            onClick={() => setMenuAberto(false)}
            className="lg:hidden text-slate-400 hover:text-white"
            aria-label="Fechar menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-4">
          <button
            onClick={() => {
              setMenuAberto(false);
              navigate('/encomendas?nova=1');
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-[#06B6D4] hover:bg-[#0891B2] text-slate-950 font-semibold text-sm transition-colors cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Nova Encomenda
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMenuAberto(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-slate-800/90 text-[#06B6D4] border border-slate-700/70'
                      : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 text-xs">
          <div className="font-semibold text-white truncate">{loja?.nome_fantasia}</div>
          <div className="text-slate-400 truncate mt-0.5">{usuario?.email}</div>
          <button
            onClick={handleLogout}
            className="mt-3 w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sair da conta
          </button>
        </div>
      </aside>

      {menuAberto && (
        <div
          className="no-print fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
          onClick={() => setMenuAberto(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print h-16 bg-white border-b border-[#E2E8F0] px-4 lg:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuAberto(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E2E8F0] text-slate-600"
              aria-label="Abrir menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs font-mono-num uppercase tracking-wider text-slate-500 hidden sm:inline">
              {loja?.nome_fantasia} · Cap. diária: {loja?.capacidade_diaria_padrao ?? 5}/dia
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              Sistema Online
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
