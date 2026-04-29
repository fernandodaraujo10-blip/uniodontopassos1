import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { Home, FileText, ShoppingCart, Star, Phone } from 'lucide-react';
import ChatAssistant from '../components/ChatAssistant';

export default function ClientLayout() {
  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <div className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </div>
      
      <ChatAssistant />

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 w-full bg-white border-t border-gray-200 flex justify-around py-2 px-1 z-50">
        <NavItem to="/cliente" icon={<Home size={24} />} label="Home" end />
        <NavItem to="/cliente/planos" icon={<FileText size={24} />} label="Planos" />
        <NavItem to="/cliente/simular" icon={<ShoppingCart size={24} />} label="Comprar" />
        <NavItem to="/cliente/beneficios" icon={<Star size={24} />} label="Benefícios" />
        <NavItem to="/cliente/contato" icon={<Phone size={24} />} label="Contato" />
      </nav>
    </div>
  );
}

function NavItem({ to, icon, label, end }: { to: string; icon: React.ReactNode; label: string; end?: boolean }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex flex-col items-center justify-center w-16 text-xs gap-1 ${
          isActive ? 'text-uniodonto-primary font-semibold' : 'text-gray-500 hover:text-uniodonto-secondary'
        }`
      }
    >
      {icon}
      <span className="truncate w-full text-center">{label}</span>
    </NavLink>
  );
}
