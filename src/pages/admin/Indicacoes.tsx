import React, { useState, useEffect } from 'react';
import { 
  Users, Share2, Target, TrendingUp, DollarSign, 
  Search, Filter, ArrowUpRight, CheckCircle2, 
  Clock, UserCheck, AlertCircle, Calendar,
  BarChart2, MoreVertical, Copy, MessageCircle
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, LineChart, Line, AreaChart, Area,
  ComposedChart
} from 'recharts';

export default function Indicacoes() {
  const [indicacoes, setIndicacoes] = useState([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resInd, resStats] = await Promise.all([
          fetch('/api/admin/indicacoes'),
          fetch('/api/admin/indicacoes-stats')
        ]);
        const dataInd = await resInd.json();
        const dataStats = await resStats.json();
        setIndicacoes(dataInd);
        setStats(dataStats);
      } catch (error) {
        console.error('Erro ao buscar indicações:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredIndicacoes = indicacoes.filter((ind: any) => 
    ind.indicador_nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ind.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (ind.indicado_nome && ind.indicado_nome.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-uniodonto-vinho"></div>
    </div>
  );

  return (
    <div className="space-y-8 pb-20">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Canal de Indicações</h1>
          <p className="text-gray-400 font-medium mt-1">Gestão de leads e conversões por indicação direta.</p>
        </div>
        <button className="flex items-center gap-2 bg-uniodonto-vinho text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-uniodonto-vinho/20 hover:scale-105 transition-all">
          <Share2 size={20} /> Exportar Relatório
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <KPIItem title="Total Indicações" value={stats?.totalIndicacoes} icon={<Share2 size={20} />} color="bg-uniodonto-vinho/10 text-uniodonto-vinho" />
        <KPIItem title="Pendentes" value={stats?.pendentes} icon={<Clock size={20} />} color="bg-gray-100 text-gray-500" />
        <KPIItem title="Convertidas" value={stats?.convertidas} icon={<UserCheck size={20} />} color="bg-green-50 text-green-600" />
        <KPIItem title="Taxa de Conversão" value={`${stats?.taxaConversao.toFixed(1)}%`} icon={<Target size={20} />} color="bg-uniodonto-ciano/10 text-uniodonto-primary" />
        <KPIItem title="CAC Médio" value={`R$ ${stats?.cacMedioIndicacao.toFixed(2)}`} icon={<DollarSign size={20} />} color="bg-uniodonto-roxo/10 text-uniodonto-roxo" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Gráfico de Evolução */}
        <div className="lg:col-span-8 bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-xl font-black text-gray-800 tracking-tight">Evolução de Indicações</h2>
            <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-gray-400">
              <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-uniodonto-vinho"></div> Indicações</div>
              <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500"></div> Conversões</div>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.evolucaoMensal || []}>
                <defs>
                  <linearGradient id="colorInd" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a60069" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#a60069" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorConv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="mes" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Area type="monotone" dataKey="indicacoes" stroke="#a60069" strokeWidth={3} fillOpacity={1} fill="url(#colorInd)" />
                <Area type="monotone" dataKey="conversoes" stroke="#22c55e" strokeWidth={3} fillOpacity={1} fill="url(#colorConv)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Indicadores */}
        <div className="lg:col-span-4 bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm">
          <h2 className="text-xl font-black text-gray-800 tracking-tight mb-6">Top Indicadores</h2>
          <div className="space-y-4">
            {stats?.topIndicadores.map((ind: any, i: number) => (
              <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 group hover:border-uniodonto-vinho/20 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center font-black text-uniodonto-vinho">
                    {i + 1}
                  </div>
                  <div>
                    <p className="text-sm font-black text-gray-800">{ind.nome}</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{ind.totalIndicacoes} Indicações</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-green-600">{ind.convertidas} Conversões</p>
                  <p className="text-[10px] text-gray-300 font-bold uppercase">{ind.totalIndicacoes > 0 ? Math.round((ind.convertidas/ind.totalIndicacoes)*100) : 0}% Conv.</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabela de Indicações */}
      <div className="bg-white rounded-[40px] border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h3 className="font-black text-gray-800">Listagem Completa</h3>
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Buscar indicador ou código..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-uniodonto-vinho/10 transition-all"
              />
            </div>
            <button className="p-3 bg-gray-50 border border-gray-100 rounded-2xl text-gray-400 hover:text-uniodonto-vinho transition-colors">
              <Filter size={20} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50/50 text-[11px] font-black text-gray-400 uppercase tracking-widest text-left">
                <th className="px-8 py-5">Código</th>
                <th className="px-6 py-5">Indicador</th>
                <th className="px-6 py-5">Indicado</th>
                <th className="px-6 py-5">Status</th>
                <th className="px-6 py-5">Data Indicação</th>
                <th className="px-8 py-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredIndicacoes.map((ind: any) => (
                <tr key={ind.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-8 py-5">
                    <span className="font-black text-uniodonto-vinho bg-uniodonto-vinho/5 px-3 py-1 rounded-lg text-xs">
                      {ind.codigo}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col">
                      <span className="font-black text-gray-800 text-sm">{ind.indicador_nome}</span>
                      <span className="text-[10px] text-gray-400 font-bold">{ind.indicador_telefone}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col">
                      <span className="font-bold text-gray-700 text-sm">{ind.indicado_nome || '---'}</span>
                      <span className="text-[10px] text-gray-400 font-bold">{ind.indicado_telefone || '---'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <StatusBadge status={ind.status} />
                  </td>
                  <td className="px-6 py-5 text-xs font-bold text-gray-400">
                    {new Date(ind.data_indicacao).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button className="p-2 text-gray-300 hover:text-gray-600 transition-colors">
                      <MoreVertical size={20} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function KPIItem({ title, value, icon, color }: any) {
  return (
    <div className="bg-white p-6 rounded-[32px] border border-gray-50 shadow-sm group hover:shadow-md transition-all">
      <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110`}>
        {icon}
      </div>
      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{title}</p>
      <p className="text-2xl font-black text-gray-800">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: any = {
    pendente: 'bg-gray-100 text-gray-500',
    cadastrado: 'bg-uniodonto-ciano/10 text-uniodonto-primary',
    convertido: 'bg-green-100 text-green-700'
  };
  
  const labels: any = {
    pendente: 'Pendente',
    cadastrado: 'Cadastrado',
    convertido: 'Convertido'
  };

  return (
    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}
