import React, { useState, useMemo, useEffect } from 'react';
import { 
  TrendingUp, Download, RefreshCw, ChevronRight, 
  Info, Target, DollarSign, PieChart as PieIcon, 
  BarChart as BarIcon, ArrowUpRight, LayoutGrid, List,
  Edit2, X, Save, Calendar, Plus, Trash2
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Cell, PieChart, Pie
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';



export default function Marketing() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editData, setEditData] = useState<any[]>([]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/marketing-stats');
      const result = await res.json();
      
      // Garantir que result seja sempre um array para evitar crash no .reduce()
      const safeData = Array.isArray(result) ? result : [];
      setData(safeData);
      setEditData(safeData);
    } catch (error) {
      console.error('Erro ao carregar dados de marketing:', error);
    } finally {
      setLoading(false);
    }
  };

  const totals = useMemo(() => {
    return data.reduce((acc, curr) => ({
      investimento: acc.investimento + curr.investimento,
      leads: acc.leads + curr.leads,
      vendas: acc.vendas + curr.vendas,
    }), { investimento: 0, leads: 0, vendas: 0 });
  }, [data]);

  const totalCac = totals.vendas > 0 ? totals.investimento / totals.vendas : 0;
  const totalRoi = totals.investimento > 0 ? (data.reduce((acc, curr) => acc + (curr.roi || 0), 0) / data.length) : 0;

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/marketing-stats/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editData),
      });
      
      if (response.ok) {
        setIsEditModalOpen(false);
        await fetchStats(); // Recarregar dados reais do banco
      } else {
        alert('Erro ao salvar no servidor. Verifique o console.');
      }
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Falha na conexão com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  const formatBRL = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
            <span>Home</span>
            <ChevronRight size={10} />
            <span className="text-uniodonto-vinho">Marketing</span>
          </div>
          <h1 className="text-3xl font-black text-gray-800 tracking-tight">Análise de Performance</h1>
          <p className="text-sm text-gray-400 font-medium">Gestão estratégica de canais e investimentos</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 bg-white border border-gray-100 shadow-sm rounded-2xl px-4 py-2.5 hover:border-uniodonto-vinho/30 transition-all cursor-pointer group font-bold text-sm text-gray-600">
            <Calendar size={18} className="text-gray-400 group-hover:text-uniodonto-vinho" />
            <select className="bg-transparent border-none outline-none cursor-pointer">
              <option>Abril 2026</option>
              <option>Março 2026</option>
              <option>Fevereiro 2026</option>
              <option>Janeiro 2026</option>
            </select>
          </div>
          <button 
            onClick={() => setIsEditModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-gray-100 text-uniodonto-vinho font-black text-xs hover:shadow-md transition-all"
          >
            <Edit2 size={16} /> EDITAR VALORES
          </button>
          <button 
            onClick={() => {
              setEditData([...data, { canal: 'Novo Canal', investimento: 0, leads: 0, vendas: 0, color: '#d1d5db', isNew: true }]);
              setIsEditModalOpen(true);
            }}
            className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-uniodonto-ciano text-white font-bold text-sm shadow-lg shadow-uniodonto-ciano/20 hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={18} />
            <span>Adicionar Canal</span>
          </button>
          <button 
            onClick={fetchStats}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-uniodonto-vinho text-white font-bold text-sm shadow-lg shadow-uniodonto-vinho/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            <span>{loading ? 'Carregando...' : 'Atualizar'}</span>
          </button>
        </div>
      </div>

      {/* 1. SEÇÃO DE PERFORMANCE (Charts Horizontais) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <HorizontalChartCard 
          id="1"
          title="Investimento por canal" 
          totalLabel="Total investido"
          totalValue={formatBRL(totals.investimento)}
          data={data}
          dataKey="investimento"
          formatter={(v: number) => `R$ ${(v / 1000).toFixed(0)}k`}
        />
        <HorizontalChartCard 
          id="2"
          title="Leads por canal" 
          totalLabel="Total de leads"
          totalValue={totals.leads.toString()}
          data={data}
          dataKey="leads"
        />
        <HorizontalChartCard 
          id="3"
          title="CAC por canal" 
          totalLabel="Custo por aquisição"
          totalValue={formatBRL(totalCac)}
          data={data}
          dataKey="cac"
          formatter={(v: number) => `R$ ${v.toFixed(2)}`}
        />
        <HorizontalChartCard 
          id="4"
          title="ROI por canal" 
          totalLabel="Retorno sobre investimento"
          totalValue={`${totalRoi}%`}
          data={data}
          dataKey="roi"
          formatter={(v: number) => `${v}%`}
          isRoi
        />
      </div>

      {/* 2. SEÇÃO EXECUTIVA (RD STATION) - Abaixo como solicitado */}
      <div className="space-y-6 pt-10 border-t border-gray-100">
        <div className="flex items-center gap-3">
          <div className="h-8 w-1.5 bg-uniodonto-vinho rounded-full" />
          <h2 className="text-2xl font-black text-gray-800 tracking-tight">Visão Executiva RD Station</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
           <div className="lg:col-span-4 bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-8">
              <PieIcon className="text-uniodonto-vinho" size={20} />
              <h3 className="text-lg font-black text-gray-800 tracking-tight">Canais Digitais</h3>
            </div>
            <div className="h-64 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.slice(0, 3)}
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={8}
                    dataKey="investimento"
                    stroke="none"
                  >
                    {data.slice(0, 3).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Digital</span>
                <span className="text-lg font-black text-gray-800">100%</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
            <h3 className="text-lg font-black text-gray-800 mb-8 tracking-tight">Detalhamento RD Station</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[
                  { name: 'Conversas', value: 2087, color: '#A594FF' },
                  { name: 'Marketing', value: 1121, color: '#7B61FF' },
                  { name: 'CRM', value: 786, color: '#563ACC' }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 700, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 600, fill: '#94a3b8' }} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '20px', border: 'none' }} />
                  <Bar dataKey="value" radius={[12, 12, 0, 0]} barSize={50}>
                    <Cell fill="#A594FF" />
                    <Cell fill="#7B61FF" />
                    <Cell fill="#563ACC" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* 3. TABELA DE PERFORMANCE */}
      <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
        <h2 className="text-xl font-black text-gray-800 mb-8 tracking-tight">Performance Detalhada por Canal</h2>
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <RefreshCw className="text-uniodonto-vinho animate-spin" size={40} />
            <p className="text-sm font-black text-gray-400 uppercase tracking-widest">Sincronizando com SQLite...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50">
                  <th className="pb-4">Canal</th>
                  <th className="pb-4">Investimento</th>
                  <th className="pb-4">Leads</th>
                  <th className="pb-4">Vendas</th>
                  <th className="pb-4">CAC</th>
                  <th className="pb-4">ROI</th>
                  <th className="pb-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="text-xs font-bold text-gray-600">
                {data.map((item, i) => (
                  <tr key={i} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 font-black text-gray-800">{item.canal}</td>
                    <td className="py-4 text-gray-400">{formatBRL(item.investimento)}</td>
                    <td className="py-4">{item.leads}</td>
                    <td className="py-4">{item.vendas || '-'}</td>
                    <td className="py-4">{item.cac > 0 ? formatBRL(item.cac) : '-'}</td>
                    <td className={`py-4 text-right font-black ${item.roi >= 200 ? 'text-green-500' : 'text-gray-400'}`}>
                      {item.roi > 0 ? `${item.roi}%` : '-'}
                    </td>
                    <td className="py-4 text-right">
                      <button 
                        onClick={() => {
                          setEditData([item]);
                          setIsEditModalOpen(true);
                        }}
                        className="p-2 hover:bg-uniodonto-vinho/10 rounded-lg text-gray-400 hover:text-uniodonto-vinho transition-all"
                      >
                        <Edit2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal de Edição */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-[40px] shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <div>
                  <h2 className="text-2xl font-black text-gray-800 tracking-tight">Editar Dados de Marketing</h2>
                  <p className="text-xs text-gray-400 font-medium">Ajuste os valores para simulação de performance</p>
                </div>
                <button onClick={() => setIsEditModalOpen(false)} className="p-2 hover:bg-gray-200 rounded-xl transition-colors">
                  <X size={24} className="text-gray-400" />
                </button>
              </div>

              <div className="p-8 overflow-y-auto flex-1 space-y-6">
                 {editData.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-1 md:grid-cols-5 gap-4 p-6 bg-gray-50/50 rounded-3xl border border-gray-100">
                    <div className="md:col-span-1">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Canal</p>
                      <input 
                        type="text" 
                        value={item.canal}
                        readOnly={!item.isNew}
                        onChange={(e) => {
                          const newData = [...editData];
                          newData[idx].canal = e.target.value;
                          setEditData(newData);
                        }}
                        className={`w-full bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-uniodonto-vinho/20 ${!item.isNew ? 'text-uniodonto-vinho' : ''}`}
                      />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Investimento (R$)</p>
                      <input 
                        type="number" 
                        value={item.investimento}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          const newData = [...editData];
                          newData[idx].investimento = val;
                          
                          // Simulação automática (Lead = 5% do invest, Venda = 1% do invest)
                          if (val > 0) {
                            if (!newData[idx].leads || newData[idx].leads === 0) newData[idx].leads = Math.round(val * 0.05);
                            if (!newData[idx].vendas || newData[idx].vendas === 0) newData[idx].vendas = Math.round(val * 0.01);
                            
                            // Recalcula CAC e ROI simulado (ROI = (Vendas * 600 - Invest) / Invest * 100)
                            const receita = (newData[idx].vendas || 0) * 600;
                            newData[idx].cac = newData[idx].vendas > 0 ? val / newData[idx].vendas : 0;
                            newData[idx].roi = val > 0 ? Math.round(((receita - val) / val) * 100) : 0;
                          }
                          setEditData(newData);
                        }}
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-uniodonto-vinho/20"
                      />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Leads (Simulado)</p>
                      <input 
                        type="number" 
                        value={item.leads}
                        onChange={(e) => {
                          const newData = [...editData];
                          newData[idx].leads = Number(e.target.value);
                          setEditData(newData);
                        }}
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-uniodonto-vinho/20"
                      />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Vendas</p>
                      <input 
                        type="number" 
                        value={item.vendas}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          const newData = [...editData];
                          newData[idx].vendas = v;
                          
                          // Recalcula CAC e ROI
                          const receita = v * 600;
                          newData[idx].cac = v > 0 ? newData[idx].investimento / v : 0;
                          newData[idx].roi = newData[idx].investimento > 0 ? Math.round(((receita - newData[idx].investimento) / newData[idx].investimento) * 100) : 0;
                          setEditData(newData);
                        }}
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-uniodonto-vinho/20"
                      />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Ações</p>
                      <button 
                        onClick={() => {
                          const newData = editData.filter((_, i) => i !== idx);
                          setEditData(newData);
                        }}
                        className="p-2 hover:bg-red-50 text-red-400 rounded-xl transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-8 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
                <button 
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-6 py-3 rounded-2xl font-black text-gray-500 text-xs uppercase tracking-widest hover:bg-gray-200 transition-all"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleSave}
                  className="flex items-center gap-2 px-8 py-3 rounded-2xl bg-uniodonto-vinho text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-uniodonto-vinho/20 hover:scale-105 transition-all"
                >
                  <Save size={18} /> Salvar Alterações
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function HorizontalChartCard({ id, title, totalLabel, totalValue, data, dataKey, formatter, isRoi }: any) {
  return (
    <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-50 group hover:shadow-md transition-all">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-[10px] font-black text-gray-800 uppercase tracking-tight">{id}. {title}</h3>
        <Info size={14} className="text-gray-300" />
      </div>
      <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-4">{totalLabel}</p>
      <p className="text-2xl font-black text-gray-800 mb-6">{totalValue}</p>
      
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: -30, right: 30 }}>
            <XAxis type="number" hide domain={[0, isRoi ? 400 : 'auto']} />
            <YAxis 
              dataKey="canal" 
              type="category" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 9, fontWeight: 700, fill: '#64748b' }}
              width={80}
            />
            <Tooltip 
              cursor={{ fill: 'transparent' }}
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              formatter={(v: any) => [formatter ? formatter(v) : v, title]}
            />
            <Bar dataKey={dataKey} radius={[0, 4, 4, 0]} barSize={8}>
              {data.map((entry: any, index: number) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
