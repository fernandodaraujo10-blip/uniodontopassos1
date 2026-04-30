import React, { useState } from 'react';
import { 
  Users, UserPlus, UserMinus, Filter, Download, 
  MoreVertical, ChevronLeft, ChevronRight, Calendar,
  PieChart as PieChartIcon, TrendingUp
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';

const GROWTH_DATA = [
  { name: 'Dez/25', ativos: 18000, novos: 500 },
  { name: 'Jan/26', ativos: 19500, novos: 650 },
  { name: 'Fev/26', ativos: 21000, novos: 720 },
  { name: 'Mar/26', ativos: 22500, novos: 600 },
  { name: 'Abr/26', ativos: 24000, novos: 950 },
  { name: 'Mai/26', ativos: 24560, novos: 1250 },
];

const CONTRACT_DATA = [
  { name: 'PJ - Pessoa Jurídica (95%)', value: 9774, color: '#bf9cff' },
  { name: 'PF - Pessoa Física (5%)', value: 515, color: '#60ebff' },
];

const BENEFICIARIOS_MOCK = [
  { id: 1, name: 'Ana Paula Souza', plan: 'Essencial Plus', city: 'Passos / MG', date: '15/03/2023', status: 'Ativo', initials: 'AP' },
  { id: 2, name: 'João Lucas Lima', plan: 'Plano Empresarial', city: 'São Seb. Paraíso / MG', date: '22/02/2023', status: 'Ativo', initials: 'JL' },
  { id: 3, name: 'Mariana Oliveira', plan: 'Essencial', city: 'Itaú de Minas / MG', date: '10/01/2024', status: 'Ativo', initials: 'MO' },
  { id: 4, name: 'Carlos Roberto', plan: 'Plano Plus', city: 'Cássia / MG', date: '05/12/2022', status: 'Cancelado', initials: 'CR' },
  { id: 5, name: 'Fernanda Silveira', plan: 'Essencial Plus', city: 'Alpinópolis / MG', date: '18/04/2023', status: 'Ativo', initials: 'FS' },
];

export default function Beneficiarios() {
  const [currentPage, setCurrentPage] = useState(1);

  return (
    <div className="flex flex-col gap-8 h-full">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-black text-gray-900">Beneficiários</h2>
          <p className="text-gray-400 font-medium mt-1">Acompanhe o crescimento e a gestão da base de beneficiários.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white border border-gray-100 shadow-sm rounded-2xl px-4 py-3 hover:border-uniodonto-vinho/30 transition-all cursor-pointer group font-bold text-sm text-gray-600">
            <Calendar size={18} className="text-gray-400 group-hover:text-uniodonto-vinho" />
            <span>01/04/2026 - 28/04/2026</span>
            <ChevronRight size={16} className="text-gray-400 rotate-90" />
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <KPICard 
          title="Total de ativos" 
          value="10.289" 
          trend="+ 2,1%" 
          trendColor="text-green-500"
          icon={<Users size={24} className="text-uniodonto-ciano" />}
          iconBg="bg-uniodonto-ciano/10"
        />
        <KPICard 
          title="Novos no mês" 
          value="1.250" 
          trend="+ 18,7%" 
          trendColor="text-green-500"
          icon={<UserPlus size={24} className="text-green-500" />}
          iconBg="bg-green-50"
        />
        <KPICard 
          title="Cancelamentos" 
          value="320" 
          trend="+ 6,3%" 
          trendColor="text-red-500"
          icon={<UserMinus size={24} className="text-uniodonto-goiaba" />}
          iconBg="bg-uniodonto-goiaba/10"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <h3 className="font-black text-gray-800">Crescimento de beneficiários</h3>
            <select className="bg-gray-50 border-none rounded-xl px-4 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-uniodonto-vinho/10">
              <option>Últimos 6 meses</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={GROWTH_DATA}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 600 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 600 }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="ativos" 
                  stroke="#60ebff" 
                  strokeWidth={4} 
                  dot={{ r: 6, fill: '#60ebff', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 8, strokeWidth: 0 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="novos" 
                  stroke="#bf9cff" 
                  strokeWidth={4} 
                  dot={{ r: 6, fill: '#bf9cff', strokeWidth: 2, stroke: '#fff' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-6 mt-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-uniodonto-ciano"></div>
              <span className="text-xs font-bold text-gray-500">Total de ativos</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-uniodonto-roxo"></div>
              <span className="text-xs font-bold text-gray-500">Novos</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex flex-col gap-6">
          <h3 className="font-black text-gray-800">Distribuição por tipo de contrato</h3>
          <div className="h-[250px] w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={CONTRACT_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {CONTRACT_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
              <p className="text-2xl font-black text-gray-900">10.289</p>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Total</p>
            </div>
          </div>
          <div className="space-y-4 mt-auto">
            {CONTRACT_DATA.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-xs font-bold text-gray-500">{item.name}</span>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-gray-700">{item.value.toLocaleString('pt-BR')}</p>
                  <p className="text-[10px] font-bold text-gray-400">({item.name.includes('95%') ? '95%' : '5%'})</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 flex flex-col">
        <div className="p-8 border-b border-gray-50 flex items-center justify-between">
          <h3 className="font-black text-gray-800">Lista de beneficiários</h3>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-6 py-2.5 rounded-xl border border-gray-100 text-gray-500 font-bold text-sm hover:bg-gray-50 transition-all">
              <Filter size={18} />
              Filtros
            </button>
            <button className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-uniodonto-vinho text-white font-bold text-sm hover:bg-uniodonto-vinho-escuro shadow-lg shadow-uniodonto-vinho/20 transition-all">
              <Download size={18} />
              Exportar
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-50">
                <th className="text-left px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">Nome</th>
                <th className="text-left px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">Plano</th>
                <th className="text-left px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">Cidade</th>
                <th className="text-left px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">Data de entrada</th>
                <th className="text-left px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {BENEFICIARIOS_MOCK.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/50 transition-colors cursor-pointer group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-uniodonto-vinho/5 flex items-center justify-center text-uniodonto-vinho font-black text-xs">
                        {item.initials}
                      </div>
                      <span className="font-bold text-gray-700 text-sm">{item.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-sm font-medium text-gray-500">{item.plan}</span>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-sm font-medium text-gray-500">{item.city}</span>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-sm font-medium text-gray-500">{item.date}</span>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase ${
                      item.status === 'Ativo' ? 'bg-status-qualificado text-status-qualificado-text' : 'bg-status-perdido text-status-perdido-text'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <button className="p-2 text-gray-300 hover:text-gray-600 transition-colors">
                      <MoreVertical size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-8 py-6 border-t border-gray-50 flex items-center justify-between">
          <span className="text-xs font-bold text-gray-400">Mostrando 1 a 5 de 125 registros</span>
          <div className="flex items-center gap-2">
            <button className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 transition-colors"><ChevronLeft size={18} /></button>
            <button className="w-8 h-8 rounded-xl bg-uniodonto-vinho text-white text-xs font-black">1</button>
            <button className="w-8 h-8 rounded-xl hover:bg-gray-100 text-gray-500 text-xs font-bold">2</button>
            <button className="w-8 h-8 rounded-xl hover:bg-gray-100 text-gray-500 text-xs font-bold">3</button>
            <span className="text-gray-300 font-bold px-1">...</span>
            <button className="w-8 h-8 rounded-xl hover:bg-gray-100 text-gray-500 text-xs font-bold">25</button>
            <button className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 transition-colors"><ChevronRight size={18} /></button>
          </div>
          <select className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-600 outline-none">
            <option>5 por página</option>
          </select>
        </div>
      </div>
    </div>
  );
}

function KPICard({ title, value, trend, trendColor, icon, iconBg }: any) {
  return (
    <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex items-center gap-6 group hover:shadow-xl hover:scale-[1.02] transition-all">
      <div className={`w-16 h-16 ${iconBg} rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <div>
        <div className="flex items-center gap-2 mb-1">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{title}</p>
          <div className="w-4 h-4 rounded-full border border-gray-200 flex items-center justify-center text-[10px] text-gray-300 font-black cursor-help">i</div>
        </div>
        <div className="flex items-baseline gap-3">
          <h4 className="text-2xl font-black text-gray-900">{value}</h4>
          <span className={`text-xs font-black ${trendColor}`}>{trend}</span>
        </div>
        <p className="text-[10px] text-gray-300 font-bold mt-1">vs mês anterior</p>
      </div>
    </div>
  );
}
