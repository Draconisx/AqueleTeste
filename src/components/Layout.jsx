import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Package, ListChecks, LogOut, Menu, X, LayoutGrid } from 'lucide-react';
import { useState } from 'react';
import Clock from './Clock';

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const navItems = [
    { path: '/', label: 'Estoque', icon: Package },
    { path: '/categories', label: 'Categorias', icon: LayoutGrid },
    { path: '/orders', label: 'Ordens de Serviço', icon: ListChecks },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className={`bg-secondary text-white w-full md:w-64 flex-shrink-0 transition-all ${mobileMenuOpen ? 'block' : 'hidden md:block'}`}>
        <div className="p-6 border-b border-slate-700 flex justify-between items-center">
          <h1 className="text-xl font-bold tracking-tight">Estoque<span className="text-primary">Pro</span></h1>
          <button onClick={() => setMobileMenuOpen(false)} className="md:hidden"><X size={20}/></button>
        </div>
        <nav className="p-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                location.pathname === item.path ? 'bg-primary text-white' : 'hover:bg-slate-700 text-slate-300'
              }`}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-0 w-full md:w-64 p-4 border-t border-slate-700">
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2 text-red-400 hover:bg-slate-800 rounded-lg w-full transition-colors">
            <LogOut size={20} />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white border-b border-slate-200 p-4 flex justify-between items-center shadow-sm z-10">
          <button onClick={() => setMobileMenuOpen(true)} className="md:hidden text-slate-600">
            <Menu size={24} />
          </button>
          <div className="ml-auto">
            <Clock />
          </div>
        </header>
        <div className="flex-1 overflow-auto p-4 md:p-8 bg-slate-50">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}