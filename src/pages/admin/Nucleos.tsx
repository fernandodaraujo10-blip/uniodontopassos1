import React, { useState, useEffect } from 'react';
import { 
  MapPin, Trophy, Target, Sparkles, Plus, MoreVertical, 
  ChevronRight, Download, Calendar, RefreshCw,
  TrendingUp, Search, MessageCircle, Phone, X, ExternalLink,
  Edit2, AlertCircle, CheckCircle2, Zap
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, AreaChart, Area
} from 'recharts';

interface Nucleo {
  id: number;
  cidade: string;
  status: 'plena' | 'ativo' | 'lancamento' | 'planejamento';
  canais_ativos: string[];
  investimento_mensal: number;
  responsavel: string;
  populacao: number;
  data_abertura?: string;
  observacoes?: string;
  leads: number;
  contratos: number;
  receitaMes: number;
  cac: number;
}

const STATUS_CONFIG = {
  plena: { label: 'Operação Plena', color: 'bg-[#bf9cff] text-white', dot: 'bg-[#bf9cff]' },
  ativo: { label: 'Núcleo Ativo', color: 'bg-uniodonto-ciano text-white', dot: 'bg-uniodonto-ciano' },
  lancamento: { label: 'Lançamento', color: 'bg-uniodonto-lima text-[#7A003C]', dot: 'bg-uniodonto-lima' },
  planejamento: { label: 'Planejamento', color: 'bg-gray-200 text-gray-600', dot: 'bg-gray-400' },
};

const CANAIS_OPCOES = ['Rádio', 'Meta Ads', 'Google Ads', 'Jornal', 'RD CRM', 'Painel LED', 'Outdoor', 'Eventos'];

export default function Nucleos() {
  const [nucleos, setNucleos] = useState<Nucleo[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNucleo, setEditingNucleo] = useState<Nucleo | null>(null);

  const fetchNucleos = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/nucleos');
      const data = await res.json();
      setNucleos(data);
    } catch (error) {
      console.error('Erro ao buscar núcleos:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNucleos();
  }, []);

  const handleEdit = (nucleo: Nucleo) => {
    setEditingNucleo(nucleo);
    setIsModalOpen(true);
  };

  const handleSave = async (updatedData: Partial<Nucleo>) => {
    if (!editingNucleo) return;
    try {
      const res = await fetch(`/api/nucleos/${editingNucleo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
      });
      if (res.ok) {
        setIsModalOpen(false);
        fetchNucleos();
      }
    } catch (error) {
      console.error('Erro ao salvar núcleo:', error);
    }
  };

  // KPIs
  const totalNucleosAtivos = nucleos.filter(n => n.status !== 'planejamento').length;
  const cidadesMarketingAtivo = nucleos.filter(n => n.canais_ativos.length > 0).length;
  const topContratos = [...nucleos].sort((a, b) => b.contratos - a.contratos)[0];
  const bestCAC = [...nucleos].filter(n => n.cac > 0).sort((a, b) => a.cac - b.cac)[0];

  const oportunidadesExpansao = nucleos.filter(n => n.status === 'planejamento');
  const ativosSemMarketing = nucleos.filter(n => n.status === 'ativo' && n.canais_ativos.length === 0);

  return (
    <div className="flex flex-col gap-8 pb-12 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">Núcleos Regionais</h2>
          <p className="text-gray-400 font-medium mt-1">Gestão de expansão e performance por cidade</p>
          <div className="flex items-center gap-2 mt-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            <span>Home</span> <ChevronRight size={10} /> <span>Administração</span> <ChevronRight size={10} /> <span>Núcleos</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white border border-gray-100 shadow-sm rounded-2xl px-4 py-3 hover:border-uniodonto-vinho/30 transition-all cursor-pointer font-bold text-sm text-gray-600">
            <Calendar size={18} className="text-gray-400" />
            <span>Maio de 2026</span>
            <ChevronRight size={16} className="text-gray-400 rotate-90" />
          </div>
          <button 
            onClick={fetchNucleos}
            className={`p-3 bg-white border border-gray-100 rounded-2xl text-gray-400 hover:text-uniodonto-vinho transition-all ${loading ? 'animate-spin' : ''}`}
          >
            <RefreshCw size={18} />
          </button>
          <button className="flex items-center gap-2 bg-uniodonto-vinho text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-uniodonto-vinho/20 transition-all hover:scale-105">
            <Download size={18} /> Exportar
          </button>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard 
          title="Núcleos Ativos" 
          value={totalNucleosAtivos.toString()} 
          icon={<MapPin />} 
          color="bg-[#7A003C]" 
          sub={`${nucleos.length} cidades mapeadas`}
        />
        <KPICard 
          title="Marketing Ativo" 
          value={cidadesMarketingAtivo.toString()} 
          icon={<Zap />} 
          color="bg-[#00A3AD]" 
          sub="Cidades com investimento"
        />
        <KPICard 
          title="Top Performance" 
          value={topContratos?.cidade || '---'} 
          icon={<Trophy />} 
          color="bg-[#bf9cff]" 
          sub={`${topContratos?.contratos || 0} contratos no mês`}
        />
        <KPICard 
          title="Melhor CAC" 
          value={bestCAC ? `R$ ${bestCAC.cac.toFixed(2)}` : '---'} 
          icon={<Target />} 
          color="bg-[#e1ff7b]" 
          textColor="text-[#7A003C]"
          sub={bestCAC?.cidade || 'N/A'}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Main Grid */}
        <div className="xl:col-span-2 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-gray-800">Cidades & Performance</h3>
            <div className="flex gap-2">
               {['Todos', 'Ativo', 'Expansão', 'Planejamento'].map(f => (
                 <button key={f} className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider bg-white border border-gray-100 text-gray-400 hover:border-uniodonto-vinho/20 transition-all">
                   {f}
                 </button>
               ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {nucleos.map(nucleo => (
              <NucleoCard key={nucleo.id} nucleo={nucleo} onEdit={() => handleEdit(nucleo)} />
            ))}
          </div>
        </div>

        {/* Sidebar Opportunities */}
        <div className="flex flex-col gap-8">
           <section className="bg-white rounded-[32px] border border-gray-100 shadow-sm p-8 flex flex-col gap-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-uniodonto-vinho/5 rounded-xl flex items-center justify-center text-uniodonto-vinho">
                  <Sparkles size={20} />
                </div>
                <h3 className="font-black text-gray-800 uppercase text-xs tracking-widest">Oportunidades</h3>
              </div>

              <div className="space-y-4">
                {oportunidadesExpansao.map(n => (
                  <div key={n.id} className="p-5 rounded-2xl bg-gray-50 border border-dashed border-gray-200 flex flex-col gap-2 group hover:bg-white hover:border-uniodonto-vinho/20 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-gray-800">{n.cidade}</span>
                      <span className="text-[10px] font-black text-uniodonto-vinho uppercase tracking-tighter">📍 Expansão pendente</span>
                    </div>
                    <p className="text-[11px] text-gray-400 font-medium">Potencial de {n.populacao.toLocaleString()} habitantes. Sem estrutura ativa no momento.</p>
                    <button onClick={() => handleEdit(n)} className="mt-2 text-[10px] font-black text-uniodonto-ciano uppercase tracking-widest flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      Configurar ativação <ChevronRight size={12} />
                    </button>
                  </div>
                ))}

                {ativosSemMarketing.map(n => (
                  <div key={n.id} className="p-5 rounded-2xl bg-orange-50/50 border border-dashed border-orange-200 flex flex-col gap-2 group hover:bg-white hover:border-orange-300 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-gray-800">{n.cidade}</span>
                      <span className="text-[10px] font-black text-orange-600 uppercase tracking-tighter">⚠️ Sem Marketing</span>
                    </div>
                    <p className="text-[11px] text-gray-500 font-medium">Núcleo ativo mas sem canais de aquisição identificados. Risco de estagnação.</p>
                  </div>
                ))}

                {oportunidadesExpansao.length === 0 && ativosSemMarketing.length === 0 && (
                   <div className="py-8 text-center">
                     <CheckCircle2 size={32} className="mx-auto text-green-200 mb-3" />
                     <p className="text-xs font-bold text-gray-400 italic">Nenhuma oportunidade crítica detectada.</p>
                   </div>
                )}
              </div>
           </section>

           <section className="bg-uniodonto-vinho rounded-[32px] p-8 shadow-xl shadow-uniodonto-vinho/20 text-white overflow-hidden relative group">
              <div className="absolute -right-8 -bottom-8 opacity-10 group-hover:scale-110 transition-transform duration-700">
                <MapPin size={180} />
              </div>
              <h4 className="text-xl font-black mb-2 relative z-10">Expansão Regional</h4>
              <p className="text-sm text-white/70 font-medium mb-6 relative z-10 leading-relaxed">
                Nossa meta estratégica é atingir 100% das cidades da micro-região com operação plena até Dez/2026.
              </p>
              <div className="flex items-end justify-between relative z-10">
                <div>
                  <p className="text-[10px] font-black uppercase text-white/50 mb-1">Média de CAC Regional</p>
                  <p className="text-2xl font-black">R$ 145,20</p>
                </div>
                <div className="w-12 h-12 bg-white/20 rounded-2xl backdrop-blur-md flex items-center justify-center">
                  <TrendingUp size={20} />
                </div>
              </div>
           </section>
        </div>
      </div>

      {/* Modal de Edição */}
      {isModalOpen && editingNucleo && (
        <EditModal 
          nucleo={editingNucleo} 
          onClose={() => setIsModalOpen(false)} 
          onSave={handleSave} 
        />
      )}
    </div>
  );
}

function KPICard({ title, value, icon, color, sub, textColor = "text-white" }: any) {
  return (
    <div className="bg-white rounded-[32px] p-6 border border-gray-100 shadow-sm flex items-center gap-6 group hover:shadow-xl hover:translate-y-[-4px] transition-all duration-300">
      <div className={`w-14 h-14 ${color} ${textColor} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
        {React.cloneElement(icon, { size: 24, strokeWidth: 2.5 })}
      </div>
      <div>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{title}</p>
        <h4 className="text-2xl font-black text-gray-900 leading-none">{value}</h4>
        <p className="text-[10px] font-bold text-gray-300 mt-1.5">{sub}</p>
      </div>
    </div>
  );
}

function NucleoCard({ nucleo, onEdit }: { nucleo: Nucleo, onEdit: () => void }) {
  const config = STATUS_CONFIG[nucleo.status] || STATUS_CONFIG.ativo;

  return (
    <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500 overflow-hidden group">
      <div className="p-7">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${config.color} flex items-center justify-center`}>
              <MapPin size={20} />
            </div>
            <div>
              <h4 className="font-black text-gray-800 text-lg">{nucleo.cidade}</h4>
              <div className="flex items-center gap-2">
                <div className={`w-1.5 h-1.5 rounded-full ${config.dot}`}></div>
                <span className="text-[9px] font-black uppercase tracking-tighter text-gray-400">{config.label}</span>
              </div>
            </div>
          </div>
          <button onClick={onEdit} className="p-3 bg-gray-50 rounded-xl text-gray-400 hover:bg-uniodonto-vinho hover:text-white transition-all shadow-sm">
            <Edit2 size={16} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
             <p className="text-[9px] font-black text-gray-400 uppercase mb-1">Leads / Contratos</p>
             <p className="text-sm font-black text-gray-800">{nucleo.leads} <span className="text-gray-300 font-medium">/</span> {nucleo.contratos}</p>
          </div>
          <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
             <p className="text-[9px] font-black text-gray-400 uppercase mb-1">CAC Local</p>
             <p className="text-sm font-black text-uniodonto-vinho">
               {nucleo.investimento_mensal > 0 ? `R$ ${nucleo.cac.toFixed(2)}` : '---'}
             </p>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-[9px] font-black text-gray-400 uppercase mb-3 tracking-widest">Canais Ativos</p>
          <div className="flex flex-wrap gap-2">
            {nucleo.canais_ativos.length > 0 ? (
              nucleo.canais_ativos.map(canal => (
                <span key={canal} className="px-3 py-1 bg-uniodonto-ciano/5 border border-uniodonto-ciano/10 text-uniodonto-ciano text-[9px] font-black rounded-lg uppercase">
                  {canal}
                </span>
              ))
            ) : (
              <span className="text-[10px] font-bold text-gray-300 italic">Nenhum canal ativo</span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-gray-50">
           <div>
             <p className="text-[9px] font-black text-gray-300 uppercase">Investimento</p>
             <p className="text-sm font-black text-gray-800">R$ {nucleo.investimento_mensal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
           </div>
           <div className="text-right">
             <p className="text-[9px] font-black text-gray-300 uppercase">Responsável</p>
             <p className="text-sm font-black text-gray-600">{nucleo.responsavel || 'Não definido'}</p>
           </div>
        </div>
      </div>
      
      <div className="bg-gray-50/50 px-7 py-3 flex justify-between items-center group-hover:bg-uniodonto-vinho/5 transition-colors">
         <span className="text-[10px] font-bold text-gray-400 uppercase">População: {nucleo.populacao.toLocaleString()} hab.</span>
         <button className="text-[10px] font-black text-uniodonto-vinho uppercase tracking-widest flex items-center gap-1">
           DRE Regional <ChevronRight size={12} />
         </button>
      </div>
    </div>
  );
}

function EditModal({ nucleo, onClose, onSave }: { nucleo: Nucleo, onClose: () => void, onSave: (data: Partial<Nucleo>) => void }) {
  const [formData, setFormData] = useState({
    status: nucleo.status,
    canais_ativos: nucleo.canais_ativos,
    investimento_mensal: nucleo.investimento_mensal,
    responsavel: nucleo.responsavel || '',
    observacoes: nucleo.observacoes || '',
  });

  const toggleCanal = (canal: string) => {
    setFormData(prev => ({
      ...prev,
      canais_ativos: prev.canais_ativos.includes(canal)
        ? prev.canais_ativos.filter(c => c !== canal)
        : [...prev.canais_ativos, canal]
    }));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-[40px] w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
        <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-uniodonto-vinho text-white rounded-2xl flex items-center justify-center shadow-lg shadow-uniodonto-vinho/20">
              <MapPin size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-gray-900">Configurar Núcleo: {nucleo.cidade}</h3>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Ajuste de estratégia e investimentos</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-gray-100 rounded-2xl text-gray-300 hover:text-gray-500 transition-all">
            <X size={24} />
          </button>
        </div>

        <div className="p-10 overflow-y-auto max-h-[70vh] no-scrollbar grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Status da Operação</label>
              <select 
                value={formData.status}
                onChange={e => setFormData({...formData, status: e.target.value as any})}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 font-bold text-gray-700 outline-none focus:ring-4 focus:ring-uniodonto-vinho/5 transition-all appearance-none"
              >
                <option value="plena">Operação Plena</option>
                <option value="ativo">Núcleo Ativo</option>
                <option value="lancamento">Lançamento</option>
                <option value="planejamento">Planejamento</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Investimento Mensal (R$)</label>
              <div className="relative">
                <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-gray-400">R$</span>
                <input 
                  type="number" 
                  value={formData.investimento_mensal}
                  onChange={e => setFormData({...formData, investimento_mensal: parseFloat(e.target.value) || 0})}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl pl-14 pr-6 py-4 font-bold text-gray-700 outline-none focus:ring-4 focus:ring-uniodonto-vinho/5 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Responsável Regional</label>
              <input 
                type="text" 
                value={formData.responsavel}
                onChange={e => setFormData({...formData, responsavel: e.target.value})}
                placeholder="Ex: Dr. Carlos Mendes"
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 font-bold text-gray-700 outline-none focus:ring-4 focus:ring-uniodonto-vinho/5 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Canais de Marketing Ativos</label>
            <div className="grid grid-cols-2 gap-3">
               {CANAIS_OPCOES.map(canal => (
                 <button
                   key={canal}
                   onClick={() => toggleCanal(canal)}
                   className={`px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-tight transition-all border ${
                     formData.canais_ativos.includes(canal)
                     ? 'bg-uniodonto-ciano text-white border-uniodonto-ciano'
                     : 'bg-white text-gray-400 border-gray-100 hover:border-uniodonto-ciano/30'
                   }`}
                 >
                   {canal}
                 </button>
               ))}
            </div>

            <div className="mt-8">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Observações Estratégicas</label>
              <textarea 
                rows={4}
                value={formData.observacoes}
                onChange={e => setFormData({...formData, observacoes: e.target.value})}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 font-medium text-gray-600 outline-none focus:ring-4 focus:ring-uniodonto-vinho/5 transition-all resize-none text-sm"
              ></textarea>
            </div>
          </div>
        </div>

        <div className="p-8 border-t border-gray-50 flex gap-4 bg-gray-50/50">
          <button 
            onClick={onClose}
            className="flex-1 py-4 px-6 rounded-2xl border border-gray-200 font-black text-sm text-gray-400 hover:bg-white transition-all uppercase tracking-widest"
          >
            Cancelar
          </button>
          <button 
            onClick={() => onSave(formData)}
            className="flex-1 py-4 px-6 rounded-2xl bg-uniodonto-vinho text-white font-black text-sm shadow-xl shadow-uniodonto-vinho/20 hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-widest flex items-center justify-center gap-2"
          >
            Salvar Alterações <CheckCircle2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
