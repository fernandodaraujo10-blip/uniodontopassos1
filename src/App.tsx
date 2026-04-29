import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './layouts/AdminLayout';
import AdminLogin from './pages/Login';
import AdminDashboard from './pages/admin/Dashboard';
import AdminIndicadores from './pages/admin/Indicadores';
import AdminLeads from './pages/admin/Leads';
import AdminVendas from './pages/admin/Vendas';
import AdminBeneficiarios from './pages/admin/Beneficiarios';
import AdminNucleos from './pages/admin/Nucleos';
import AdminAlertas from './pages/admin/Alertas';
import AdminConfiguracoes from './pages/admin/Configuracoes';
import AdminRelatorios from './pages/admin/Relatorios';
import AdminDentistas from './pages/admin/Dentistas';
import AdminInvestimentos from './pages/admin/Investimentos';
import AdminContratos from './pages/admin/Contratos';
import AdminOrigemClientes from './pages/admin/OrigemClientes';
import AdminIndicacoes from './pages/admin/Indicacoes';

import AdminMarketing from './pages/admin/Marketing';
import AdminHierarquia from './pages/admin/Hierarquia';
import AdminEnvioDados from './pages/admin/EnvioDados';
import AdminCancelamentos from './pages/admin/Cancelamentos';
import AdminNPS from './pages/admin/NPS';
import AdminConselho from './pages/admin/Conselho';
import AdminGerenciarDados from './pages/admin/envio/GerenciarDados';

import ClientLayout from './layouts/ClientLayout';
import ClientHome from './pages/client/Home';
import ClientSimular from './pages/client/Simular';
import ClientIndicar from './pages/client/Indicar';
import ClientPlanos from './pages/client/Planos';
import ClientBeneficios from './pages/client/Beneficios';
import ClientContato from './pages/client/Contato';
import ClientBuscarDentista from './pages/client/BuscarDentista';

export default function App() {
  const isAdminAuthenticated = () => {
    const auth = localStorage.getItem('admin_auth');
    if (!auth) return false;
    try {
      const user = JSON.parse(auth);
      return !!user.id;
    } catch {
      return false;
    }
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Admin Routes */}
        <Route path="/login" element={<AdminLogin />} />
        <Route
          path="/admin"
          element={isAdminAuthenticated() ? <AdminLayout /> : <Navigate to="/login" replace />}
        >
          <Route index element={<AdminDashboard />} />
          <Route path="marketing" element={<AdminMarketing />} />
          <Route path="hierarquia" element={<AdminHierarquia />} />
          <Route path="indicadores" element={<AdminIndicadores />} />
          <Route path="leads" element={<AdminLeads />} />
          <Route path="vendas" element={<AdminVendas />} />
          <Route path="beneficiarios" element={<AdminBeneficiarios />} />
          <Route path="nucleos" element={<AdminNucleos />} />
          <Route path="alertas" element={<AdminAlertas />} />
          <Route path="configuracoes" element={<AdminConfiguracoes />} />
          <Route path="relatorios" element={<AdminRelatorios />} />
          <Route path="dentistas" element={<AdminDentistas />} />
          <Route path="investimentos" element={<AdminInvestimentos />} />
          <Route path="envio-dados" element={<AdminEnvioDados />} />
          <Route path="contratos" element={<AdminContratos />} />
          <Route path="origem" element={<AdminOrigemClientes />} />
          <Route path="cancelamentos" element={<AdminCancelamentos />} />
          <Route path="nps" element={<AdminNPS />} />
          <Route path="conselho" element={<AdminConselho />} />
          <Route path="indicacoes" element={<AdminIndicacoes />} />
          <Route path="envio/gerenciar/:category" element={<AdminGerenciarDados />} />
        </Route>

        {/* Client Routes */}
        <Route path="/cliente" element={<ClientLayout />}>
          <Route index element={<ClientHome />} />
          <Route path="simular" element={<ClientSimular />} />
          <Route path="indicar" element={<ClientIndicar />} />
          <Route path="planos" element={<ClientPlanos />} />
          <Route path="beneficios" element={<ClientBeneficios />} />
          <Route path="contato" element={<ClientContato />} />
          <Route path="dentistas" element={<ClientBuscarDentista />} />
          <Route path="buscar-dentista" element={<ClientBuscarDentista />} />
        </Route>

        <Route path="/" element={<Navigate to="/admin" replace />} />
        <Route path="*" element={<Navigate to={isAdminAuthenticated() ? "/admin" : "/login"} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
