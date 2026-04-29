import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, TrendingUp, Users, Settings, FileBarChart, 
  Stethoscope, TrendingDown, FileText, Target, Bell, Search, 
  HelpCircle, Star, LogOut, ChevronRight, Menu, X, Filter, Award,
  CloudUpload, UserX, Shield, Share2
} from 'lucide-react';

export default function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [alertCount, setAlertCount] = useState(0);
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const auth = localStorage.getItem('admin_auth');
    if (auth) {
      try {
        const userData = JSON.parse(auth);
        setUser(userData);
      } catch (e) {
        navigate('/login');
      }
    } else {
      navigate('/login');
    }
  }, [navigate]);

  const canAccess = (path: string) => {
    if (!user) return false;
    if (user.telas_permitidas?.includes('*')) return true;
    return user.telas_permitidas?.includes(path);
  };

  useEffect(() => {
    const fetchSummary = () => {
      fetch('/api/admin/alertas')
        .then(res => res.json())
        .then(d => {
          setAlertCount(d.totalCriticos + d.totalAtencao);
        })
        .catch(() => {});
    };
    fetchSummary();
    const interval = setInterval(fetchSummary, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('admin_auth');
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-[#F8F9FA] overflow-hidden font-sans text-gray-800">
      {/* Sidebar */}
      <aside 
        className={`${
          isSidebarOpen ? 'w-72' : 'w-24'
        } bg-uniodonto-vinho text-white transition-all duration-300 flex flex-col z-50 shadow-2xl relative`}
      >
        {/* Toggle Button */}
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="absolute -right-3 top-24 bg-white text-uniodonto-vinho rounded-full p-1.5 shadow-lg border border-gray-100 hidden md:block z-50 hover:scale-110 transition-transform"
        >
          {isSidebarOpen ? <X size={14} /> : <Menu size={14} />}
        </button>

        {/* Logo */}
        <div className="p-6 mb-2 flex items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center flex-shrink-0 shadow-lg border-2 border-white ring-2 ring-white/20 transition-transform hover:rotate-12 overflow-hidden">
            <div className="w-full h-full bg-uniodonto-vinho flex items-center justify-center rounded-full border-2 border-white">
               <span className="text-white font-black text-2xl tracking-tighter -mt-0.5">U</span>
            </div>
          </div>
          {isSidebarOpen && (
            <div className="animate-in fade-in duration-500">
              <h2 className="font-black text-lg leading-tight tracking-tighter uppercase">Uniodonto Passos</h2>
              <p className="text-[9px] opacity-70 font-bold uppercase tracking-[0.2em] -mt-1">Planos Odontológicos</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto no-scrollbar">
          {canAccess('/admin') && <SidebarLink to="/admin" icon={<LayoutDashboard size={20} />} label="Home" isSidebarOpen={isSidebarOpen} />}
          {canAccess('/admin/marketing') && <SidebarLink to="/admin/marketing" icon={<TrendingUp size={20} />} label="Marketing" isSidebarOpen={isSidebarOpen} />}
          {canAccess('/admin/leads') && <SidebarLink to="/admin/leads" icon={<Users size={20} />} label="Leads" isSidebarOpen={isSidebarOpen} />}
          {canAccess('/admin/vendas') && <SidebarLink to="/admin/vendas" icon={<Target size={20} />} label="Vendas / Funil" isSidebarOpen={isSidebarOpen} />}
          {canAccess('/admin/indicacoes') && <SidebarLink to="/admin/indicacoes" icon={<Share2 size={20} />} label="Indicações" isSidebarOpen={isSidebarOpen} />}
          {canAccess('/admin/beneficiarios') && <SidebarLink to="/admin/beneficiarios" icon={<Users size={20} />} label="Beneficiários" isSidebarOpen={isSidebarOpen} />}
          {canAccess('/admin/nucleos') && <SidebarLink to="/admin/nucleos" icon={<Target size={20} />} label="Núcleos / Cidades" isSidebarOpen={isSidebarOpen} />}
          {canAccess('/admin/relatorios') && <SidebarLink to="/admin/relatorios" icon={<FileBarChart size={20} />} label="Relatórios" isSidebarOpen={isSidebarOpen} />}
          {canAccess('/admin/investimentos') && <SidebarLink to="/admin/investimentos" icon={<TrendingDown size={20} />} label="Investimentos" isSidebarOpen={isSidebarOpen} />}
          {canAccess('/admin/envio-dados') && <SidebarLink to="/admin/envio-dados" icon={<CloudUpload size={20} />} label="Envio de Dados" badge="NOVO" isSidebarOpen={isSidebarOpen} />}
          {canAccess('/admin/cancelamentos') && <SidebarLink to="/admin/cancelamentos" icon={<UserX size={20} />} label="Cancelamentos" isSidebarOpen={isSidebarOpen} />}
          {canAccess('/admin/nps') && <SidebarLink to="/admin/nps" icon={<Star size={20} />} label="NPS / Satisfação" isSidebarOpen={isSidebarOpen} />}
          {canAccess('/admin/conselho') && <SidebarLink to="/admin/conselho" icon={<Shield size={20} />} label="Conselho" isSidebarOpen={isSidebarOpen} />}
          {canAccess('/admin/configuracoes') && <SidebarLink to="/admin/configuracoes" icon={<Settings size={20} />} label="Configurações" hasSubmenu isSidebarOpen={isSidebarOpen} />}
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-white/10 mt-auto bg-black/5">
          <button 
            onClick={() => navigate('/admin/hierarquia')}
            className="w-full flex items-center gap-3 p-2 rounded-xl bg-white/5 mb-3 border border-white/5 hover:bg-white/10 transition-all text-left"
          >
            <div className="w-9 h-9 bg-white text-uniodonto-vinho rounded-lg flex items-center justify-center font-black text-xs shadow-lg flex-shrink-0">
              {user?.nome?.charAt(0) || 'U'}
            </div>
            {isSidebarOpen && (
              <div className="flex-1 min-w-0 animate-in slide-in-from-left-2 duration-300">
                <p className="text-[11px] font-black truncate">{user?.nome || 'Usuário'}</p>
                <p className="text-[9px] opacity-60 truncate font-medium">{user?.perfil || 'Perfil'}</p>
              </div>
            )}
            {isSidebarOpen && <ChevronRight size={12} className="opacity-40" />}
          </button>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition-all font-black text-xs group"
          >
            <LogOut size={16} className="group-hover:-translate-x-1 transition-transform" />
            {isSidebarOpen && <span>Sair</span>}
          </button>
          {isSidebarOpen && (
            <div className="mt-3 px-2 opacity-30 text-[7px] font-bold uppercase tracking-widest leading-tight animate-in fade-in duration-700">
              <p>CNPJ: 02.768.410/0001-02</p>
              <p>Passos – MG</p>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top Header */}
        <header className="h-24 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-10 z-40">
          <div className="flex items-center gap-6">
            <div className="md:hidden">
              <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-gray-500">
                <Menu size={24} />
              </button>
            </div>
            <div className="flex items-center gap-4">
               <button className="p-2 bg-gray-50 rounded-xl border border-gray-100 text-gray-400 hover:text-uniodonto-vinho hover:bg-white transition-all">
                 <Menu size={20} />
               </button>
               <div>
                <h1 className="text-xl font-black text-gray-900 flex items-center gap-2">
                  Olá, {user?.nome?.split(' ')[0] || 'Gestor'} <span className="animate-bounce">👋</span>
                </h1>
                <p className="text-sm text-gray-400 font-bold">Acessando como <span className="text-uniodonto-vinho">{user?.perfil}</span>.</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* Search Bar */}
            <div className="relative hidden xl:block group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-uniodonto-vinho transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Buscar..." 
                className="bg-gray-100/80 border-none rounded-2xl pl-12 pr-12 py-3 text-sm w-80 focus:ring-2 focus:ring-uniodonto-vinho/20 focus:bg-white transition-all outline-none font-medium"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-400 border border-gray-200 px-1.5 py-0.5 rounded-md uppercase">⌘ K</span>
            </div>

            {/* Utility Icons */}
            <div className="flex items-center gap-3">
              <HeaderIcon icon={<Star size={20} />} />
              <HeaderIcon icon={<Bell size={20} />} badge={alertCount > 0 ? alertCount : undefined} onClick={() => navigate('/admin/alertas')} />
              <HeaderIcon icon={<HelpCircle size={20} />} />
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto bg-gray-50/50 p-10 no-scrollbar">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

function SidebarLink({ to, icon, label, badge, hasSubmenu, isSidebarOpen }: any) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 relative group ${
          isActive
            ? 'bg-uniodonto-vinho-claro/40 text-white font-black shadow-inner border border-white/10' 
            : 'text-white hover:bg-white/5 font-black'
        }`
      }
    >
      <div className="flex-shrink-0 group-hover:scale-110 transition-transform">{icon}</div>
      {isSidebarOpen && (
        <span className="flex-1 text-[13px] animate-in slide-in-from-left-2 duration-300">{label}</span>
      )}
      {isSidebarOpen && badge && (
        <span className="bg-uniodonto-goiaba text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-lg">
          {badge}
        </span>
      )}
      {isSidebarOpen && hasSubmenu && (
        <ChevronRight size={14} className="opacity-40" />
      )}
      {!isSidebarOpen && (
        <div className="absolute left-full ml-4 px-3 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all z-[100] whitespace-nowrap">
          {label}
        </div>
      )}
    </NavLink>
  );
}

function HeaderIcon({ icon, badge, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className="w-12 h-12 rounded-2xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-uniodonto-vinho hover:shadow-xl hover:scale-105 transition-all relative"
    >
      {icon}
      {badge && (
        <span className="absolute top-2.5 right-2.5 w-4.5 h-4.5 bg-uniodonto-goiaba text-white text-[9px] font-black flex items-center justify-center rounded-full border-2 border-white shadow-sm">
          {badge}
        </span>
      )}
    </button>
  );
}
