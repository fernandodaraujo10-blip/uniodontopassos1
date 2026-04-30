import React, { useState, useEffect } from 'react';
import { 
  Users, Shield, Share2, Settings2, Save, RotateCcw, 
  Plus, Edit2, MoreVertical, Check, Globe, Link2, 
  DollarSign, Percent, Calculator, Calendar, ChevronDown,
  Info, Target, TrendingUp, Heart, Briefcase, Trash2, X, Eye, EyeOff
} from 'lucide-react';

const TELAS_SISTEMA = [
  { id: '/admin', label: 'Dashboard Principal' },
  { id: '/admin/leads', label: 'Gestão de Leads' },
  { id: '/admin/vendas', label: 'Funil de Vendas' },
  { id: '/admin/beneficiarios', label: 'Base de Beneficiários' },
  { id: '/admin/contratos', label: 'Gestão de Contratos' },
  { id: '/admin/marketing', label: 'Marketing AI' },
  { id: '/admin/investimentos', label: 'Investimentos' },
  { id: '/admin/cancelamentos', label: 'Churn / Cancelamentos' },
  { id: '/admin/nps', label: 'NPS / Satisfação' },
  { id: '/admin/dentistas', label: 'Rede Credenciada' },
  { id: '/admin/indicadores', label: 'Indicadores BI' },
  { id: '/admin/relatorios', label: 'Relatórios' },
  { id: '/admin/conselho', label: 'Painel do Conselho' },
  { id: '/admin/indicacoes', label: 'Programa de Indicações' },
  { id: '/admin/alertas', label: 'Central de Alertas' },
  { id: '/admin/configuracoes', label: 'Configurações do Sistema' },
  { id: '/admin/hierarquia', label: 'Hierarquia Organizacional' },
  { id: '/admin/nucleos', label: 'Núcleos de Atendimento' },
  { id: '/admin/envio-dados', label: 'Importação de Dados' },
];

const INTEGRACOES_MOCK = [
  { id: 1, name: 'RD Station', status: 'Conectado', account: 'Uniodonto', sync: '31/05/2024 08:30', icon: 'RD' },
  { id: 2, name: 'Meta Ads', status: 'Conectado', account: 'Uniodonto Ads', sync: '31/05/2024 08:25', icon: 'M' },
  { id: 3, name: 'Google Ads', status: 'Conectado', account: 'Uniodonto Google Ads', sync: '31/05/2024 08:20', icon: 'G' },
];

export default function Configuracoes() {
  const [activeSection, setActiveSection] = useState('Usuários');
  const [configs, setConfigs] = useState<any>({});
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [userToDelete, setUserToDelete] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [resConfigs, resUsers] = await Promise.all([
        fetch('/api/configuracoes'),
        fetch('/api/usuarios')
      ]);
      const confData = await resConfigs.json();
      const userData = await resUsers.json();
      setConfigs(confData);
      setUsuarios(userData);
    } catch (error) {
      console.warn('Usando dados de demonstração (servidor offline)');
      setUsuarios([
        { id: 1, nome: 'Administrador Master', email: 'Admin', perfil: 'Desenvolvedor', status: 'Ativo', telas_permitidas: ['*'] },
        { id: 2, nome: 'Dr. Elcio Beraldo', email: 'elcio@uniodonto.com', perfil: 'Diretor', status: 'Inativo', telas_permitidas: ['*'] },
        { id: 3, nome: 'Dr. Luiz Fernando', email: 'luiz@uniodonto.com', perfil: 'Diretor', status: 'Inativo', telas_permitidas: ['*'] },
        { id: 4, nome: 'Dr. Mateus José', email: 'mateus@uniodonto.com', perfil: 'Diretor', status: 'Inativo', telas_permitidas: ['*'] },
        { id: 5, nome: 'Janaína Pádua', email: 'gerente', perfil: 'Gerente', status: 'Inativo', telas_permitidas: ['/admin', '/admin/marketing', '/admin/leads'] },
        { id: 6, nome: 'Carla Mendes', email: 'carla.marketing', perfil: 'Gerente', status: 'Inativo', telas_permitidas: ['/admin', '/admin/marketing'] },
        { id: 7, nome: 'Beatriz Souza', email: 'beatriz.marketing', perfil: 'Gerente', status: 'Inativo', telas_permitidas: ['/admin', '/admin/marketing'] },
        { id: 8, nome: 'Fernanda Lima', email: 'fernanda.secretaria', perfil: 'Secretária', status: 'Inativo', telas_permitidas: ['/admin', '/admin/leads'] },
        { id: 9, nome: 'Luciana Costa', email: 'luciana.secretaria', perfil: 'Secretária', status: 'Inativo', telas_permitidas: ['/admin', '/admin/leads'] },
        { id: 10, nome: 'Mariana Santos', email: 'mariana.secretaria', perfil: 'Secretária', status: 'Inativo', telas_permitidas: ['/admin', '/admin/leads'] },
        { id: 11, nome: 'Patrícia Alves', email: 'patricia.secretaria', perfil: 'Secretária', status: 'Inativo', telas_permitidas: ['/admin', '/admin/leads'] },
        { id: 99, nome: 'Acesso Teste', email: 'teste', perfil: 'Gerente', status: 'Ativo', telas_permitidas: ['/admin', '/admin/beneficiarios', '/admin/marketing'] }
      ]);
      setConfigs({ meta_contratos_pf: 50, meta_contratos_pj: 10, meta_investimento_marketing: 10000 });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfigs = async () => {
    setSaveStatus('saving');
    try {
      const payload = Object.entries(configs).map(([chave, valor]) => ({ chave, valor }));
      const res = await fetch('/api/configuracoes', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setSaveStatus('success');
        setTimeout(() => setSaveStatus('idle'), 3000);
      } else {
        setSaveStatus('error');
      }
    } catch (e) {
      setSaveStatus('error');
    }
  };

  const updateConfig = (key: string, value: string) => {
    setConfigs((prev: any) => ({ ...prev, [key]: value }));
  };

  const handleEditUser = (user: any) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleAddUser = () => {
    setSelectedUser({
      nome: '',
      email: '',
      senha: '',
      perfil: 'Gerente',
      status: 'Ativo',
      telas_permitidas: [],
      avatar_url: ''
    });
    setIsModalOpen(true);
  };

  const handleDeleteUser = async (id: number) => {
    try {
      const res = await fetch(`/api/usuarios/excluir/${id}`, { method: 'POST' });
      if (res.ok) {
        setUsuarios(prev => prev.filter(u => u.id !== id));
        setUserToDelete(null);
      } else {
        const error = await res.json();
        alert(error.error || 'Erro ao excluir usuário');
      }
    } catch (error) {
      console.error('Erro de conexão:', error);
      alert('Erro de conexão ao excluir usuário');
    }
  };

  const handleSaveUser = async (userData: any) => {
    try {
      const method = userData.id ? 'PUT' : 'POST';
      const url = userData.id ? `/api/usuarios/${userData.id}` : '/api/usuarios';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });

      if (res.ok) {
        setIsModalOpen(false);
        loadData();
      } else {
        const error = await res.json();
        alert(error.error || 'Erro ao salvar usuário');
      }
    } catch (error) {
      alert('Erro de conexão');
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="flex flex-col gap-10 h-full pb-20">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-black text-gray-900">Configurações</h2>
          <p className="text-gray-400 font-medium mt-1">Gerencie as preferências e integrações do sistema.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleSaveConfigs}
            disabled={saveStatus === 'saving'}
            className={`flex items-center gap-2 px-8 py-3.5 rounded-2xl font-black shadow-lg transition-all hover:scale-105 active:scale-95 ${
              saveStatus === 'success' ? 'bg-green-500 text-white shadow-green-200' :
              saveStatus === 'error' ? 'bg-red-500 text-white shadow-red-200' :
              'bg-uniodonto-vinho text-white shadow-uniodonto-vinho/20'
            }`}
          >
            {saveStatus === 'saving' ? 'Salvando...' : 
             saveStatus === 'success' ? <><Check size={20} /> Salvo!</> :
             saveStatus === 'error' ? 'Erro ao salvar' :
             <><Check size={20} /> Salvar alterações</>}
          </button>
          <button className="flex items-center gap-2 bg-white border border-gray-100 text-gray-400 px-6 py-3.5 rounded-2xl font-black shadow-sm transition-all hover:bg-gray-50">
            <RotateCcw size={18} /> Resetar
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Navigation Sidebar */}
        <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm flex flex-col gap-2 h-fit">
          <NavButton active={activeSection === 'Usuários'} icon={<Users size={20} />} label="Usuários" onClick={() => setActiveSection('Usuários')} />
          <NavButton active={activeSection === 'Permissões'} icon={<Shield size={20} />} label="Permissões" onClick={() => setActiveSection('Permissões')} />
          <NavButton active={activeSection === 'Integrações'} icon={<Share2 size={20} />} label="Integrações" onClick={() => setActiveSection('Integrações')} />
          <NavButton active={activeSection === 'KPIs'} icon={<Settings2 size={20} />} label="Metas Mensais" onClick={() => setActiveSection('KPIs')} />
        </div>

        {/* Main Content Area */}
        <div className="xl:col-span-3 flex flex-col gap-8">
          
          {/* Usuários Section */}
          {activeSection === 'Usuários' && (
            <section className="bg-white rounded-[40px] border border-gray-100 shadow-sm flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                <div>
                  <h3 className="font-black text-gray-800">Usuários</h3>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Gerencie os usuários que têm acesso ao sistema.</p>
                </div>
                <button 
                  onClick={handleAddUser}
                  className="flex items-center gap-2 bg-uniodonto-vinho text-white px-6 py-2.5 rounded-xl font-black text-xs shadow-md shadow-uniodonto-vinho/10 hover:scale-105 transition-all"
                >
                  <Plus size={16} /> Novo usuário
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-50">
                      <th className="text-left px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">Nome</th>
                      <th className="text-left px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">E-mail</th>
                      <th className="text-left px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">Perfil</th>
                      <th className="text-left px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="px-8 py-5 text-right text-[11px] font-black text-gray-400 uppercase tracking-wider">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {usuarios.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-8 py-4">
                          <div className="flex items-center gap-3">
                             <div className="w-9 h-9 rounded-lg overflow-hidden bg-uniodonto-vinho/5 flex items-center justify-center font-black text-[10px] text-uniodonto-vinho">
                               {user.avatar_url ? (
                                 <img src={user.avatar_url} alt={user.nome} className="w-full h-full object-cover" />
                               ) : (
                                 getInitials(user.nome)
                               )}
                             </div>
                             <span className="font-black text-gray-800 text-sm whitespace-nowrap">{user.nome}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-xs font-bold text-gray-400">{user.email}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-md text-[9px] font-black uppercase tracking-wider ${
                            user.perfil === 'Diretor' ? 'bg-uniodonto-vinho/10 text-uniodonto-vinho' :
                            user.perfil === 'Gerente' ? 'bg-uniodonto-roxo/10 text-uniodonto-roxo' :
                            user.perfil === 'Desenvolvedor' ? 'bg-uniodonto-ciano/10 text-uniodonto-ciano' :
                            'bg-uniodonto-lima/10 text-green-700'
                          }`}>
                            {user.perfil}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-md text-[9px] font-black uppercase ${
                            user.status === 'Ativo' ? 'bg-status-qualificado text-status-qualificado-text' : 'bg-status-perdido text-status-perdido-text'
                          }`}>
                            {user.status}
                          </span>
                        </td>
                        <td className="px-8 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              type="button"
                              onClick={() => handleEditUser(user)}
                              className="p-2 text-gray-300 hover:text-uniodonto-vinho transition-all"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button 
                              type="button"
                              onClick={() => setUserToDelete(user)}
                              className="px-3 py-1 bg-red-50 text-red-600 text-[10px] font-black rounded-lg hover:bg-red-600 hover:text-white transition-all"
                            >
                              EXCLUIR
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeSection === 'Permissões' && (
            <section className="bg-white rounded-[40px] border border-gray-100 shadow-sm flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                <div>
                  <h3 className="font-black text-gray-800">Permissões Rápidas</h3>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Selecione um usuário para ajustar o acesso aos módulos.</p>
                </div>
              </div>
              <div className="p-8">
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {usuarios.map(user => (
                      <button 
                        key={user.id}
                        onClick={() => handleEditUser(user)}
                        className="flex flex-col p-4 rounded-2xl border border-gray-100 bg-gray-50/50 hover:border-uniodonto-vinho/30 hover:bg-white transition-all text-left group"
                      >
                         <div className="flex items-center justify-between w-full mb-3">
                            <div className="w-8 h-8 rounded-lg bg-uniodonto-vinho/5 flex items-center justify-center font-black text-[10px] text-uniodonto-vinho">
                              {getInitials(user.nome)}
                            </div>
                            <Shield size={14} className="text-gray-200 group-hover:text-uniodonto-vinho transition-colors" />
                         </div>
                         <h4 className="font-black text-gray-800 text-sm">{user.nome}</h4>
                         <p className="text-[10px] font-bold text-gray-400 uppercase">{user.perfil}</p>
                         <div className="mt-3 flex flex-wrap gap-1">
                            {user.telas_permitidas?.includes('*') ? (
                              <span className="px-2 py-0.5 bg-green-50 text-green-600 text-[8px] font-black rounded uppercase">Acesso Total</span>
                            ) : (
                              <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[8px] font-black rounded uppercase">{user.telas_permitidas?.length || 0} Telas</span>
                            )}
                         </div>
                      </button>
                    ))}
                 </div>
              </div>
            </section>
          )}

          {activeSection === 'Integrações' && (
            <section className="bg-white rounded-[40px] border border-gray-100 shadow-sm flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="p-8 border-b border-gray-50">
                <h3 className="font-black text-gray-800">Integrações</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Conecte suas contas para sincronizar dados automaticamente.</p>
              </div>
              <div className="p-6 space-y-4">
                {INTEGRACOES_MOCK.map((integ) => (
                  <div key={integ.id} className="p-5 rounded-2xl border border-gray-100 bg-gray-50/30 flex items-center gap-6 group hover:border-uniodonto-vinho/20 transition-all">
                    <div className="w-14 h-14 bg-white rounded-xl shadow-sm border border-gray-50 flex items-center justify-center font-black text-uniodonto-vinho text-lg">
                       {integ.icon}
                    </div>
                    <div className="flex-1">
                       <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-black text-gray-800 text-sm">{integ.name}</h4>
                          <span className="px-2 py-0.5 rounded-md bg-green-50 text-green-600 text-[8px] font-black uppercase tracking-widest">Conectado</span>
                       </div>
                       <p className="text-[10px] font-bold text-gray-400 uppercase">Conta: {integ.account}</p>
                       <p className="text-[10px] font-bold text-gray-300 uppercase mt-0.5 italic">Sincronizado em: {integ.sync}</p>
                    </div>
                    <div className="flex items-center gap-2">
                       <button className="px-4 py-2 rounded-xl border border-gray-200 text-[10px] font-black text-gray-500 uppercase tracking-widest hover:bg-white transition-all">Configurar</button>
                       <button className="p-2 text-gray-300 hover:text-gray-600"><MoreVertical size={16} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeSection === 'KPIs' && (
            <section className="bg-white rounded-[40px] border border-gray-100 shadow-sm flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="p-8 border-b border-gray-50">
                <h3 className="font-black text-gray-800">Metas Mensais</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Configure as metas e parâmetros estratégicos para o dashboard.</p>
              </div>
              <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-6">
                    <h4 className="flex items-center gap-2 text-xs font-black text-uniodonto-vinho uppercase tracking-widest border-b border-gray-50 pb-2">
                      <Target size={16} /> Contratos & Vendas
                    </h4>
                    <ParamInput 
                      label="Meta de novos contratos PF / mês" 
                      value={configs.meta_contratos_pf || ''} 
                      onChange={(v: string) => updateConfig('meta_contratos_pf', v)}
                      icon={<Users size={14} />}
                    />
                    <ParamInput 
                      label="Meta de novos contratos PJ / mês" 
                      value={configs.meta_contratos_pj || ''} 
                      onChange={(v: string) => updateConfig('meta_contratos_pj', v)}
                      icon={<Briefcase size={14} />}
                    />
                    <ParamInput 
                      label="Investimento máximo em marketing / mês" 
                      value={configs.meta_investimento_marketing || ''} 
                      prefix="R$" 
                      onChange={(v: string) => updateConfig('meta_investimento_marketing', v)}
                    />
                 </div>

                 <div className="space-y-6">
                    <h4 className="flex items-center gap-2 text-xs font-black text-uniodonto-vinho uppercase tracking-widest border-b border-gray-50 pb-2">
                      <TrendingUp size={16} /> Eficiência & Retenção
                    </h4>
                    <ParamInput 
                      label="CAC máximo aceitável" 
                      value={configs.meta_cac_maximo || ''} 
                      prefix="R$" 
                      onChange={(v: string) => updateConfig('meta_cac_maximo', v)}
                    />
                    <ParamInput 
                      label="NPS mínimo de beneficiários (1-5)" 
                      value={configs.meta_nps_minimo || ''} 
                      onChange={(v: string) => updateConfig('meta_nps_minimo', v)}
                      icon={<Heart size={14} />}
                    />
                    <ParamInput 
                      label="Churn máximo aceitável (%)" 
                      value={configs.meta_churn_maximo || ''} 
                      suffix="%" 
                      onChange={(v: string) => updateConfig('meta_churn_maximo', v)}
                    />
                 </div>
              </div>
              
              <div className="px-8 pb-8">
                 <div className="bg-uniodonto-vinho/5 p-6 rounded-[24px] border border-uniodonto-vinho/10 flex items-center gap-6">
                    <div className="bg-white p-3 rounded-xl shadow-sm text-uniodonto-vinho">
                       <Info size={24} />
                    </div>
                    <div>
                       <h5 className="text-sm font-black text-gray-800">Por que definir metas?</h5>
                       <p className="text-xs text-gray-500 font-medium leading-relaxed">
                         As metas permitem que o sistema calcule automaticamente o atingimento dos objetivos estratégicos em cada KPICard do dashboard principal.
                       </p>
                    </div>
                 </div>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* User Management Modal */}
      {isModalOpen && (
        <UserModal 
          user={selectedUser} 
          onClose={() => setIsModalOpen(false)} 
          onSave={handleSaveUser}
        />
      )}

      {/* Delete Confirmation Modal */}
      {userToDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 p-8 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6">
              <Trash2 size={32} />
            </div>
            <h3 className="text-xl font-black text-gray-800 mb-2">Excluir Usuário?</h3>
            <p className="text-sm text-gray-400 font-medium mb-8">
              Tem certeza que deseja excluir <strong>{userToDelete.nome}</strong>? Esta ação não pode ser desfeita.
            </p>
            <div className="flex w-full gap-3">
              <button 
                type="button"
                onClick={() => setUserToDelete(null)}
                className="flex-1 px-6 py-3 font-black text-gray-400 text-xs uppercase tracking-widest hover:bg-gray-50 rounded-2xl transition-all"
              >
                Cancelar
              </button>
              <button 
                type="button"
                onClick={() => handleDeleteUser(userToDelete.id)}
                className="flex-1 bg-red-600 text-white px-6 py-3 rounded-2xl font-black text-xs shadow-lg shadow-red-200 hover:bg-red-700 transition-all"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function UserModal({ user, onClose, onSave }: any) {
  const [formData, setFormData] = useState({ ...user });
  const [showPass, setShowPass] = useState(false);

  const toggleTela = (telaId: string) => {
    const current = formData.telas_permitidas || [];
    if (telaId === '*') {
      setFormData({ ...formData, telas_permitidas: current.includes('*') ? [] : ['*'] });
      return;
    }
    
    if (current.includes('*')) return; // Se tem wildcard, não precisa marcar individualmente (ou desmarcar o wildcard primeiro)

    if (current.includes(telaId)) {
      setFormData({ ...formData, telas_permitidas: current.filter((id: string) => id !== telaId) });
    } else {
      setFormData({ ...formData, telas_permitidas: [...current, telaId] });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, avatar_url: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
          <div>
            <h3 className="text-xl font-black text-gray-800">{user.id ? 'Editar Usuário' : 'Novo Usuário'}</h3>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Configure os dados de acesso e permissões.</p>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-gray-200 rounded-full transition-colors">
            <X size={20} className="text-gray-400" />
          </button>
        </div>

        <div className="p-8 overflow-y-auto max-h-[70vh] grid grid-cols-1 md:grid-cols-2 gap-6">
           <div className="space-y-4">
              <h4 className="text-[10px] font-black text-uniodonto-vinho uppercase tracking-widest mb-4">Dados Principais</h4>
              <Input label="Nome Completo" value={formData.nome} onChange={(v: any) => setFormData({...formData, nome: v})} />
              <Input label="E-mail / Login" value={formData.email} onChange={(v: any) => setFormData({...formData, email: v})} />
              <div className="relative">
                <Input 
                  label="Senha" 
                  type={showPass ? 'text' : 'password'} 
                  value={formData.senha} 
                  onChange={(v: any) => setFormData({...formData, senha: v})} 
                  placeholder={user.id ? 'Deixe em branco para manter' : 'Senha inicial'}
                />
                <button 
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-9 text-gray-300 hover:text-gray-500"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Select 
                  label="Perfil" 
                  value={formData.perfil} 
                  onChange={(v: any) => setFormData({...formData, perfil: v})}
                  options={['Diretor', 'Gerente', 'Desenvolvedor', 'Secretária']}
                />
                <Select 
                  label="Status" 
                  value={formData.status} 
                  onChange={(v: any) => setFormData({...formData, status: v})}
                  options={['Ativo', 'Inativo']}
                />
              </div>

              <div className="space-y-4 pt-4 border-t border-gray-50">
                 <h4 className="text-[10px] font-black text-uniodonto-vinho uppercase tracking-widest">Foto de Perfil</h4>
                 <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 flex items-center justify-center relative group">
                       {formData.avatar_url ? (
                         <img src={formData.avatar_url} className="w-full h-full object-cover" />
                       ) : (
                         <Users className="text-gray-300" size={32} />
                       )}
                       {formData.avatar_url && (
                         <button 
                          onClick={() => setFormData({...formData, avatar_url: ''})}
                          className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                         >
                           <X size={20} />
                         </button>
                       )}
                    </div>
                    <div className="flex-1 space-y-2">
                       <input 
                        type="file" 
                        id="avatar-upload" 
                        className="hidden" 
                        accept="image/*"
                        onChange={handleFileUpload}
                       />
                       <label 
                        htmlFor="avatar-upload"
                        className="inline-block px-4 py-2 bg-white border border-gray-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-600 hover:bg-gray-50 cursor-pointer transition-all"
                       >
                         Subir Foto
                       </label>
                       <div className="flex flex-col gap-1">
                          <label className="text-[8px] font-black text-gray-400 uppercase tracking-widest ml-1">Ou cole o link da imagem</label>
                          <input 
                            type="text" 
                            value={formData.avatar_url || ''} 
                            onChange={(e) => setFormData({...formData, avatar_url: e.target.value})}
                            placeholder="https://..."
                            className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs font-bold text-gray-600 outline-none focus:ring-2 focus:ring-uniodonto-vinho/10"
                          />
                       </div>
                    </div>
                 </div>
              </div>
           </div>

           <div className="space-y-4">
              <h4 className="text-[10px] font-black text-uniodonto-vinho uppercase tracking-widest mb-4">Módulos Permitidos</h4>
              <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 max-h-[350px] overflow-y-auto">
                 <label className="flex items-center gap-3 p-2 hover:bg-white rounded-xl transition-all cursor-pointer group mb-2 border-b border-gray-100 pb-3">
                    <div onClick={() => toggleTela('*')} className={`w-5 h-5 rounded-md flex items-center justify-center border-2 transition-all ${formData.telas_permitidas?.includes('*') ? 'bg-uniodonto-vinho border-uniodonto-vinho text-white' : 'bg-white border-gray-200'}`}>
                       {formData.telas_permitidas?.includes('*') && <Check size={12} strokeWidth={4} />}
                    </div>
                    <span className="text-[11px] font-black text-uniodonto-vinho uppercase">Acesso Total (Admin Master)</span>
                 </label>

                 <div className="space-y-1">
                    {TELAS_SISTEMA.map(tela => (
                      <label key={tela.id} className={`flex items-center gap-3 p-2 hover:bg-white rounded-xl transition-all cursor-pointer group ${formData.telas_permitidas?.includes('*') ? 'opacity-40 pointer-events-none' : ''}`}>
                         <div onClick={() => toggleTela(tela.id)} className={`w-5 h-5 rounded-md flex items-center justify-center border-2 transition-all ${formData.telas_permitidas?.includes(tela.id) ? 'bg-uniodonto-vinho border-uniodonto-vinho text-white' : 'bg-white border-gray-200'}`}>
                            {formData.telas_permitidas?.includes(tela.id) && <Check size={12} strokeWidth={4} />}
                         </div>
                         <span className="text-xs font-bold text-gray-600">{tela.label}</span>
                      </label>
                    ))}
                 </div>
              </div>
           </div>
        </div>

        <div className="p-8 border-t border-gray-50 bg-gray-50/50 flex items-center justify-end gap-3">
           <button onClick={onClose} className="px-6 py-3 font-black text-gray-400 text-xs uppercase tracking-widest hover:text-gray-600 transition-all">Cancelar</button>
           <button 
            onClick={() => onSave(formData)}
            className="bg-uniodonto-vinho text-white px-10 py-3 rounded-2xl font-black text-xs shadow-lg shadow-uniodonto-vinho/20 hover:scale-105 transition-all"
           >
             Salvar Usuário
           </button>
        </div>
      </div>
    </div>
  );
}

function Input({ label, type = 'text', value, onChange, placeholder }: any) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[9px] font-black text-gray-400 uppercase ml-2 tracking-widest">{label}</label>
      <input 
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="px-4 py-3 bg-white border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-uniodonto-vinho/10 font-bold text-sm text-gray-700"
      />
    </div>
  );
}

function Select({ label, value, onChange, options }: any) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[9px] font-black text-gray-400 uppercase ml-2 tracking-widest">{label}</label>
      <select 
        value={value}
        onChange={e => onChange(e.target.value)}
        className="px-4 py-3 bg-white border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-uniodonto-vinho/10 font-bold text-sm text-gray-700 appearance-none"
      >
        {options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  );
}

function NavButton({ active, icon, label, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 group ${
        active 
          ? 'bg-uniodonto-vinho/5 text-uniodonto-vinho font-black shadow-inner border border-uniodonto-vinho/10' 
          : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50 font-bold'
      }`}
    >
      <div className={`transition-transform group-hover:scale-110 ${active ? 'text-uniodonto-vinho' : 'text-gray-300 group-hover:text-gray-400'}`}>
        {icon}
      </div>
      <span className="text-[13px]">{label}</span>
    </button>
  );
}

function ParamInput({ label, value, prefix, suffix, icon, onChange }: any) {
  return (
    <div className="flex flex-col gap-2 group">
      <label className="text-[10px] font-black text-gray-400 uppercase ml-2 tracking-widest flex items-center gap-1">
        {label}
      </label>
      <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus-within:bg-white focus-within:ring-2 focus-within:ring-uniodonto-vinho/10 transition-all">
         {icon && <div className="text-gray-400">{icon}</div>}
         {prefix && <span className="text-xs font-black text-gray-400">{prefix}</span>}
         <input 
            type="text" 
            value={value} 
            onChange={e => onChange(e.target.value)}
            className="flex-1 bg-transparent border-none p-0 outline-none font-black text-sm text-gray-800 placeholder-gray-300"
         />
         {suffix && <span className="text-xs font-black text-gray-400">{suffix}</span>}
      </div>
    </div>
  );
}
