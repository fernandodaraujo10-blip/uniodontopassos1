import React, { useState } from 'react';
import { 
  TrendingUp, Download, ChevronRight, DollarSign, 
  PieChart as PieChartIcon, Activity, AlertTriangle, 
  Search, Filter, MoreVertical, Radio, Facebook, 
  Instagram, Globe, Monitor, MoreHorizontal, Info, Clock
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell
} from 'recharts';

const dataDistribuicao = [
  { name: 'Google Ads', value: 87420, pct: '35,6%', color: '#60ebff' },
  { name: 'Instagram', value: 54210, pct: '22,1%', color: '#bf9cff' },
  { name: 'Facebook Ads', value: 44920, pct: '18,3%', color: '#e1ff7b' },
  { name: 'Rádio', value: 31180, pct: '12,7%', color: '#ff637e' },
  { name: 'Outdoor', value: 15950, pct: '6,3%', color: '#ff9fad' },
  { name: 'Outros', value: 12000, pct: '5,0%', color: '#cbd5e1' },
];

const dataEvolucao = [
  { name: 'Dez/25', investimento: 120, retorno: 40 },
  { name: 'Jan/26', investimento: 140, retorno: 55 },
  { name: 'Fev/26', investimento: 135, retorno: 60 },
  { name: 'Mar/26', investimento: 200, retorno: 85 },
  { name: 'Abr/26', investimento: 220, retorno: 115 },
  { name: 'Mai/26', investimento: 245, retorno: 140 },
];

const dataTabela = [
  { canal: 'Google Ads', icon: <Globe size={14} />, investimento: 87420, pctReceita: '4,5%', leads: 1250, vendas: 245, cac: 356, roi: '5,21x', status: 'Bom' },
  { canal: 'Instagram', icon: <Instagram size={14} />, investimento: 54210, pctReceita: '2,8%', leads: 980, vendas: 180, cac: 301.17, roi: '4,02x', status: 'Bom' },
  { canal: 'Facebook Ads', icon: <Facebook size={14} />, investimento: 44920, pctReceita: '2,3%', leads: 760, vendas: 145, cac: 309.79, roi: '3,18x', status: 'Atenção' },
  { canal: 'Rádio', icon: <Radio size={14} />, investimento: 31180, pctReceita: '1,6%', leads: 220, vendas: 20, cac: 1559, roi: '0,64x', status: 'Crítico' },
  { canal: 'Outdoor', icon: <Monitor size={14} />, investimento: 15950, pctReceita: '0,8%', leads: 180, vendas: 28, cac: 569.64, roi: '1,12x', status: 'Atenção' },
  { canal: 'Outros', icon: <MoreHorizontal size={14} />, investimento: 12000, pctReceita: '0,6%', leads: 140, vendas: 18, cac: 666.67, roi: '0,95x', status: 'Atenção' },
];

export default function Investimentos() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-800 tracking-tight">Investimentos</h1>
          <p className="text-sm text-gray-400 font-medium">Acompanhe a performance dos investimentos por canal e período.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-col">
            <div className="bg-white border border-gray-100 rounded-2xl px-4 py-2.5 flex items-center gap-3 shadow-sm hover:border-uniodonto-vinho/30 transition-all cursor-pointer">
              <Clock size={16} className="text-gray-400" />
              <span className="text-sm font-bold text-gray-600">01/04/2026 - 28/04/2026</span>
              <ChevronRight className="rotate-90 text-gray-400" size={14} />
            </div>
          </div>
          <div className="flex flex-col">
            <div className="bg-white border border-gray-100 rounded-2xl px-4 py-2.5 flex items-center justify-between min-w-[180px] shadow-sm hover:border-uniodonto-vinho/30 transition-all cursor-pointer group">
              <span className="text-[10px] absolute -top-2 left-3 bg-white px-1 text-gray-400 font-bold uppercase tracking-widest">Comparar com</span>
              <span className="text-sm font-bold text-gray-600">Período anterior</span>
              <ChevronRight className="rotate-90 text-gray-400 group-hover:text-uniodonto-vinho" size={14} />
            </div>
          </div>
          <button className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-uniodonto-vinho text-white font-black text-sm shadow-lg shadow-uniodonto-vinho/20 hover:scale-105 active:scale-95 transition-all">
            <Download size={18} />
            <span>Exportar relatório</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <KPICard 
          title="Total investido" 
          value="R$ 245.680,00" 
          change="↑ 12,4%" 
          subChange="vs período anterior"
          positive 
          icon={<DollarSign size={24} />} 
          iconColor="text-uniodonto-primary" 
          bgColor="bg-uniodonto-roxo/10"
        />
        <KPICard 
          title="% da receita" 
          value="12,6%" 
          change="↑ 1,8 p.p." 
          subChange="vs período anterior"
          positive 
          icon={<PieChartIcon size={24} />} 
          iconColor="text-uniodonto-primary" 
          bgColor="bg-uniodonto-ciano/10"
        />
        <KPICard 
          title="ROI (Retorno sobre investimento)" 
          value="4,32x" 
          change="↑ 0,75x" 
          subChange="vs período anterior"
          positive 
          icon={<TrendingUp size={24} />} 
          iconColor="text-uniodonto-primary" 
          bgColor="bg-uniodonto-lima/10"
        />
      </div>

      {/* Charts & Alert Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Distribuição por canal */}
        <div className="lg:col-span-4 bg-white p-8 rounded-[40px] shadow-sm border border-gray-100 relative group">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-lg font-black text-gray-800 tracking-tight">Distribuição do investimento por canal</h2>
            <select className="text-[10px] font-black text-gray-400 bg-gray-50 rounded-xl px-3 py-1.5 border-none outline-none uppercase tracking-widest cursor-pointer">
              <option>Por valor</option>
            </select>
          </div>
          <div className="h-56 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dataDistribuicao}
                  innerRadius={70}
                  outerRadius={95}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {dataDistribuicao.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-gray-800 tracking-tighter">R$ 245.680</span>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total</span>
            </div>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4">
            {dataDistribuicao.map((item, i) => (
              <div key={i} className="flex items-center gap-2 group/item">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-gray-400 uppercase truncate">{item.name}</span>
                  <span className="text-[10px] font-black text-gray-800 leading-none">{item.pct} <span className="text-[8px] font-medium opacity-40">(R$ {(item.value/1000).toFixed(1)}k)</span></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Evolução investimento x retorno */}
        <div className="lg:col-span-5 bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-gray-800 tracking-tight">Evolução do investimento x retorno</h2>
              <Info size={14} className="text-gray-300" />
            </div>
            <select className="text-[10px] font-black text-gray-400 bg-gray-50 rounded-xl px-3 py-1.5 border-none outline-none uppercase tracking-widest cursor-pointer">
              <option>Mensal</option>
            </select>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dataEvolucao}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                <YAxis hide domain={[0, 300]} />
                <Tooltip 
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.1)' }}
                  cursor={{ stroke: '#f1f5f9', strokeWidth: 2 }}
                />
                <Line type="monotone" dataKey="investimento" stroke="#60ebff" strokeWidth={4} dot={{ r: 5, fill: '#60ebff', strokeWidth: 3, stroke: '#fff' }} activeDot={{ r: 7, strokeWidth: 0 }} />
                <Line type="monotone" dataKey="retorno" stroke="#bf9cff" strokeWidth={4} dot={{ r: 5, fill: '#bf9cff', strokeWidth: 3, stroke: '#fff' }} activeDot={{ r: 7, strokeWidth: 0 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-8 mt-6">
            <div className="flex items-center gap-2">
              <div className="w-4 h-1.5 bg-[#60ebff] rounded-full" />
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Investimento (R$)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-1.5 bg-[#bf9cff] rounded-full" />
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Retorno (R$)</span>
            </div>
          </div>
        </div>

        {/* Alerta de desempenho */}
        <div className="lg:col-span-3 bg-red-50/50 p-8 rounded-[40px] border border-red-100 flex flex-col relative overflow-hidden group">
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-red-100/50 rounded-full blur-3xl group-hover:bg-red-200/50 transition-colors duration-700" />
          
          <div className="flex items-center gap-3 text-red-600 mb-6 relative">
            <AlertTriangle size={24} />
            <h3 className="font-black text-[11px] uppercase tracking-widest leading-none">Alerta de desempenho</h3>
          </div>
          
          <div className="space-y-4 relative flex-1">
            <h4 className="font-black text-gray-800 text-base tracking-tight leading-tight">Alto custo sem retorno detectado</h4>
            <p className="text-xs text-gray-500 font-medium leading-relaxed">
              O canal Rádio está com alto investimento e baixo retorno. Recomendamos revisão de estratégia.
            </p>
          </div>
          
          <button className="w-full mt-8 py-4 rounded-2xl border border-red-200 text-red-600 text-xs font-black uppercase tracking-widest bg-white hover:bg-red-600 hover:text-white hover:border-red-600 transition-all duration-300 relative z-10 shadow-sm">
            Ver detalhes do alerta
          </button>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
        <div className="flex flex-wrap items-center gap-4 mb-8">
          <TableFilter label="Canal" />
          <TableFilter label="Cidade" />
          <TableFilter label="Tipo" />
          <TableFilter label="Status" />
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50">
                <th className="pb-5 px-3">Canal</th>
                <th className="pb-5 px-3">Investimento (R$)</th>
                <th className="pb-5 px-3 text-center">% da Receita</th>
                <th className="pb-5 px-3 text-center">Leads</th>
                <th className="pb-5 px-3 text-center">Vendas</th>
                <th className="pb-5 px-3 text-center">CAC (R$)</th>
                <th className="pb-5 px-3 text-center">ROI</th>
                <th className="pb-5 px-3 text-center">Status</th>
                <th className="pb-5 px-3"></th>
              </tr>
            </thead>
            <tbody className="text-[13px] font-bold text-gray-600">
              {dataTabela.map((row, i) => (
                <tr key={i} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-all duration-300 group">
                  <td className="py-5 px-3">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-uniodonto-vinho group-hover:scale-110 transition-transform shadow-inner">
                        {row.icon}
                      </div>
                      <span className="font-black text-gray-800">{row.canal}</span>
                    </div>
                  </td>
                  <td className="py-5 px-3 font-black text-gray-800">R$ {row.investimento.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                  <td className="py-5 px-3 text-center text-gray-400">{row.pctReceita}</td>
                  <td className="py-5 px-3 text-center">{row.leads.toLocaleString('pt-BR')}</td>
                  <td className="py-5 px-3 text-center">{row.vendas}</td>
                  <td className="py-5 px-3 text-center text-gray-400">R$ {row.cac.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                  <td className="py-5 px-3 text-center font-black text-gray-800">{row.roi}</td>
                  <td className="py-5 px-3 text-center">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="py-5 px-3 text-right">
                    <button className="p-2 text-gray-300 hover:text-uniodonto-vinho hover:bg-uniodonto-vinho/5 rounded-xl transition-all">
                      <MoreVertical size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer / Pagination */}
        <div className="mt-10 pt-8 border-t border-gray-100 flex items-center justify-between">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Mostrando 1 a 6 de 6 canais</p>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <button className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-gray-300 hover:bg-gray-100 transition-all"><ChevronRight className="rotate-180" size={18} /></button>
              <button className="w-9 h-9 rounded-xl bg-uniodonto-vinho text-white font-black text-xs shadow-lg shadow-uniodonto-vinho/30">1</button>
              <button className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-gray-300 hover:bg-gray-100 transition-all"><ChevronRight size={18} /></button>
            </div>
            <div className="relative group">
              <select className="bg-white border border-gray-100 rounded-xl px-4 py-2 text-[11px] font-black text-gray-500 appearance-none outline-none pr-10 cursor-pointer shadow-sm group-hover:border-uniodonto-vinho/30 transition-all">
                <option>10 por página</option>
              </select>
              <ChevronRight className="rotate-90 absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none group-hover:text-uniodonto-vinho transition-colors" size={14} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function KPICard({ title, value, change, subChange, positive, icon, iconColor, bgColor }: any) {
  return (
    <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-50 flex items-center gap-8 group hover:shadow-xl hover:-translate-y-1 transition-all duration-500">
      <div className={`${bgColor} ${iconColor} w-16 h-16 rounded-[24px] flex items-center justify-center flex-shrink-0 shadow-inner group-hover:rotate-6 transition-all duration-500`}>
        {icon}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1.5">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{title}</p>
          <Info size={12} className="text-gray-200" />
        </div>
        <p className="text-3xl font-black text-gray-800 tracking-tighter mb-2 leading-none">{value}</p>
        <div className="flex items-center gap-1.5">
          <span className={`text-[11px] font-black ${positive ? 'text-green-500' : 'text-red-500'}`}>{change}</span>
          <span className="text-[10px] font-bold text-gray-300 uppercase tracking-tight">{subChange}</span>
        </div>
      </div>
    </div>
  );
}

function TableFilter({ label }: any) {
  const options: any = {
    'Cidade': ['Todas', 'Passos', 'Itaú de Minas', 'São Seb. Paraíso', 'Cássia', 'Alpinópolis'],
    'Canal': ['Todos', 'Google Ads', 'Instagram', 'Facebook', 'Rádio', 'Outdoor'],
    'Tipo': ['Todos', 'Online', 'Offline'],
    'Status': ['Todos', 'Bom', 'Atenção', 'Crítico']
  };
  return (
    <div className="flex flex-col min-w-[120px]">
      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">{label}</span>
      <select className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-2 text-xs font-bold text-gray-600 outline-none cursor-pointer">
        {(options[label] || ['Todos']).map((opt: string) => <option key={opt}>{opt}</option>)}
      </select>
    </div>
  );
}

function StatusBadge({ status }: any) {
  const styles: any = {
    'Bom': 'bg-green-50 text-green-600 border-green-100',
    'Atenção': 'bg-orange-50 text-orange-500 border-orange-100',
    'Crítico': 'bg-red-50 text-red-500 border-red-100',
  };
  return (
    <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border shadow-sm ${styles[status]}`}>
      {status}
    </span>
  );
}
