import { useState } from 'react';
import { 
  TrendingUp, Clock, DollarSign, Plus, MoreVertical, 
  MapPin, User, ChevronRight, Filter, Calendar, GripVertical
} from 'lucide-react';

interface Opportunity {
  id: number;
  name: string;
  plan: string;
  city: string;
  responsible: string;
  value: string;
  status?: 'Ganho' | 'Perdido';
  initials: string;
}

interface Column {
  id: string;
  title: string;
  color: string;
  opportunities: Opportunity[];
}

const INITIAL_COLUMNS: Column[] = [
  {
    id: 'lead',
    title: 'Lead',
    color: 'border-t-purple-400',
    opportunities: [
      { id: 1, name: 'Ana Paula Souza', plan: 'Plano Essencial', city: 'Joinville / SC', responsible: 'Carla Mendes', value: 'R$ 12.500', initials: 'CM' },
      { id: 2, name: 'João Pedro Lima', plan: 'Plano Essencial', city: 'Blumenau / SC', responsible: 'Lucas Carvalho', value: 'R$ 8.900', initials: 'LC' },
      { id: 3, name: 'Mariana Oliveira', plan: 'Plano Plus', city: 'Itajaí / SC', responsible: 'Carla Mendes', value: 'R$ 15.300', initials: 'CM' },
    ]
  },
  {
    id: 'atendimento',
    title: 'Atendimento',
    color: 'border-t-pink-400',
    opportunities: [
      { id: 4, name: 'Carlos Eduardo', plan: 'Plano Plus', city: 'Itajaí / SC', responsible: 'Lucas Carvalho', value: 'R$ 18.900', initials: 'LC' },
      { id: 5, name: 'Juliana Martins', plan: 'Plano Essencial', city: 'Florianópolis / SC', responsible: 'Carla Mendes', value: 'R$ 11.200', initials: 'CM' },
      { id: 6, name: 'Fernanda Costa', plan: 'Plano Empresarial', city: 'Blumenau / SC', responsible: 'Lucas Carvalho', value: 'R$ 22.400', initials: 'LC' },
    ]
  },
  {
    id: 'proposta',
    title: 'Proposta',
    color: 'border-t-orange-400',
    opportunities: [
      { id: 7, name: 'Roberto Almeida', plan: 'Plano Plus', city: 'Joinville / SC', responsible: 'Lucas Carvalho', value: 'R$ 25.600', initials: 'LC' },
      { id: 8, name: 'Patrícia Lima', plan: 'Plano Empresarial', city: 'Itajaí / SC', responsible: 'Carla Mendes', value: 'R$ 32.800', initials: 'CM' },
      { id: 9, name: 'Ricardo Santos', plan: 'Plano Essencial', city: 'Chapecó / SC', responsible: 'Lucas Carvalho', value: 'R$ 16.900', initials: 'LC' },
    ]
  },
  {
    id: 'negociacao',
    title: 'Negociação',
    color: 'border-t-lime-400',
    opportunities: [
      { id: 10, name: 'Henrique Oliveira', plan: 'Plano Plus', city: 'Florianópolis / SC', responsible: 'Lucas Carvalho', value: 'R$ 28.700', initials: 'LC' },
      { id: 11, name: 'Beatriz Souza', plan: 'Plano Empresarial', city: 'Joinville / SC', responsible: 'Carla Mendes', value: 'R$ 41.600', initials: 'CM' },
      { id: 12, name: 'Gabriel Pereira', plan: 'Plano Plus', city: 'Itajaí / SC', responsible: 'Lucas Carvalho', value: 'R$ 23.150', initials: 'LC' },
    ]
  },
  {
    id: 'fechado',
    title: 'Fechado',
    color: 'border-t-cyan-400',
    opportunities: [
      { id: 13, name: 'Lucas Ferreira', plan: 'Plano Empresarial', city: 'Joinville / SC', responsible: 'Carla Mendes', value: 'R$ 52.000', status: 'Ganho', initials: 'CM' },
      { id: 14, name: 'Amanda Silva', plan: 'Plano Plus', city: 'Blumenau / SC', responsible: 'Lucas Carvalho', value: 'R$ 34.800', status: 'Ganho', initials: 'LC' },
      { id: 15, name: 'Thiago Mendes', plan: 'Plano Empresarial', city: 'Florianópolis / SC', responsible: 'Carla Mendes', value: 'R$ 61.300', status: 'Ganho', initials: 'CM' },
    ]
  },
  {
    id: 'perdido',
    title: 'Perdido',
    color: 'border-t-red-400',
    opportunities: [
      { id: 16, name: 'Daniela Rocha', plan: 'Plano Essencial', city: 'Joinville / SC', responsible: 'Lucas Carvalho', value: 'R$ 12.400', status: 'Perdido', initials: 'LC' },
      { id: 17, name: 'Vinícius Castro', plan: 'Plano Plus', city: 'Itajaí / SC', responsible: 'Carla Mendes', value: 'R$ 18.700', status: 'Perdido', initials: 'CM' },
      { id: 18, name: 'Larissa Gomes', plan: 'Plano Essencial', city: 'Chapecó / SC', responsible: 'Lucas Carvalho', value: 'R$ 14.500', status: 'Perdido', initials: 'LC' },
    ]
  }
];

export default function Vendas() {
  const [columns] = useState<Column[]>(INITIAL_COLUMNS);

  return (
    <div className="flex flex-col gap-8 h-full">
      {/* Header Section */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-black text-gray-900">Funil de Vendas</h2>
          <p className="text-gray-400 font-medium mt-1">Acompanhe o progresso das oportunidades em cada etapa do funil.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white border border-gray-100 shadow-sm rounded-2xl px-4 py-3 hover:border-uniodonto-vinho/30 transition-all cursor-pointer group">
            <Calendar className="text-gray-400 group-hover:text-uniodonto-vinho" size={18} />
            <span className="text-sm font-bold text-gray-600">01/05/2024 - 31/05/2024</span>
            <ChevronRight className="text-gray-400 rotate-90" size={16} />
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <KPICard 
          title="Taxa de conversão" 
          value="18,7%" 
          trend="+ 3,2%" 
          trendColor="text-green-500"
          icon={<TrendingUp size={24} className="text-purple-500" />}
          iconBg="bg-purple-100"
        />
        <KPICard 
          title="Tempo médio de fechamento" 
          value="24 dias" 
          trend="- 4 dias" 
          trendColor="text-green-500"
          icon={<Clock size={24} className="text-pink-500" />}
          iconBg="bg-pink-100"
        />
        <KPICard 
          title="Total fechado" 
          value="R$ 2.480.350,00" 
          trend="+ 28,4%" 
          trendColor="text-green-500"
          icon={<DollarSign size={24} className="text-cyan-500" />}
          iconBg="bg-cyan-100"
        />
      </div>

      {/* Filter and Action Bar */}
      <div className="flex justify-between items-center bg-white p-4 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-6">
          <div className="min-w-[180px]">
            <label className="text-[10px] font-black text-gray-400 uppercase ml-2 mb-1 block">Responsável</label>
            <select className="w-full bg-gray-50 border-none rounded-xl px-4 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-uniodonto-vinho/10">
              <option>Todos</option>
            </select>
          </div>
          <div className="min-w-[180px]">
            <label className="text-[10px] font-black text-gray-400 uppercase ml-2 mb-1 block">Cidade</label>
            <select className="w-full bg-gray-50 border-none rounded-xl px-4 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-uniodonto-vinho/10">
              <option>Todas</option>
            </select>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-6 py-2.5 rounded-xl border border-gray-100 text-gray-500 font-bold text-sm hover:bg-gray-50 transition-all">
            <Filter size={16} />
            Filtros
          </button>
          <button className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-uniodonto-vinho text-white font-bold text-sm hover:bg-uniodonto-vinho-escuro shadow-lg shadow-uniodonto-vinho/20 transition-all">
            <Plus size={16} />
            Nova oportunidade
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto no-scrollbar pb-8">
        <div className="flex gap-6 min-w-max h-full">
          {columns.map((column) => (
            <div key={column.id} className="w-72 flex flex-col gap-4">
              <div className={`bg-white p-4 rounded-2xl shadow-sm border-t-4 ${column.color} flex items-center justify-between`}>
                <h3 className="font-black text-gray-800 text-sm">{column.title}</h3>
                <span className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-black text-gray-400">
                  {column.opportunities.length}
                </span>
              </div>
              <div className="flex flex-col gap-4 overflow-y-auto no-scrollbar">
                {column.opportunities.map((opp) => (
                  <OpportunityCard key={opp.id} opportunity={opp} />
                ))}
                <button className="w-full py-4 rounded-2xl border-2 border-dashed border-gray-100 text-[10px] font-black text-gray-300 hover:border-uniodonto-vinho/20 hover:text-uniodonto-vinho transition-all uppercase tracking-widest">
                  + {column.opportunities.length} oportunidades
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Info */}
      <div className="bg-white/50 border border-gray-100 rounded-2xl p-4 flex items-center gap-4">
        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-gray-300">
          <GripVertical size={20} />
        </div>
        <p className="text-xs font-bold text-gray-400 italic">Arraste os cards entre as etapas para atualizar o status da oportunidade.</p>
      </div>
    </div>
  );
}

function KPICard({ title, value, trend, trendColor, icon, iconBg }: any) {
  return (
    <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 flex items-center gap-6 group hover:shadow-xl hover:scale-[1.02] transition-all">
      <div className={`w-16 h-16 ${iconBg} rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{title}</p>
        <div className="flex items-baseline gap-3">
          <h4 className="text-2xl font-black text-gray-900">{value}</h4>
          <span className={`text-xs font-black ${trendColor}`}>{trend}</span>
        </div>
        <p className="text-[10px] text-gray-300 font-bold mt-1">vs período anterior</p>
      </div>
    </div>
  );
}

function OpportunityCard({ opportunity }: { opportunity: Opportunity }) {
  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-50 hover:shadow-md transition-all cursor-pointer group relative overflow-hidden">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h4 className="font-black text-gray-900 text-sm group-hover:text-uniodonto-vinho transition-colors">{opportunity.name}</h4>
          <p className="text-[10px] font-bold text-gray-400 mt-0.5">{opportunity.plan}</p>
        </div>
        <button className="text-gray-300 hover:text-gray-600 transition-colors">
          <MoreVertical size={16} />
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2 text-gray-400">
          <MapPin size={12} />
          <span className="text-[10px] font-bold">{opportunity.city}</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gray-100 rounded-lg flex items-center justify-center text-[8px] font-black text-gray-500 uppercase">
              {opportunity.initials}
            </div>
            <span className="text-[10px] font-bold text-gray-500">{opportunity.responsible}</span>
          </div>
          <span className="text-xs font-black text-gray-900">{opportunity.value}</span>
        </div>
      </div>

      {opportunity.status && (
        <div className={`mt-3 pt-3 border-t border-gray-50 flex justify-center`}>
          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
            opportunity.status === 'Ganho' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
          }`}>
            {opportunity.status}
          </span>
        </div>
      )}
    </div>
  );
}
