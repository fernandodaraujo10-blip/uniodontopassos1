import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, Download, RefreshCw, ChevronRight, 
  Info, Sparkles, Target, AlertCircle, Clock, Lightbulb
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Cell
} from 'recharts';
import { AlertTriangle } from 'lucide-react';

const CANAIS_OFFLINE = ['Rádio', 'Jornal', 'Painel LED', 'TV', 'Outdoor'];
const CANAIS_ONLINE = ['Google Ads', 'Meta Ads', 'Instagram', 'Facebook', 'WhatsApp', 'Site', 'App', 'Indicação', 'Evento'];

export default function Marketing() {

  const [dataMarketing, setDataMarketing] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiInsights, setAiInsights] = useState<any[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  const [cidade, setCidade] = useState('Todas');
  const [tipo, setTipo] = useState('Todos');


  const fetchStats = async (start: string, end: string, cid: string = cidade, t: string = tipo) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/marketing-stats?startDate=${start}&endDate=${end}&cidade=${cid}&tipo=${t}`);
      const data = await res.json();
      setDataMarketing(data);
      fetchAIInsights(start, end);
    } catch (error) {
      console.error('Erro ao buscar stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAIInsights = async (start: string, end: string, force: boolean = false) => {
    setAiLoading(true);
    try {
      const res = await fetch('/api/admin/ai-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startDate: start, endDate: end, forceRefresh: force })
      });
      const data = await res.json();
      if (data.insights) {
        setAiInsights(data.insights);
      }
    } catch (error) {
      console.error('Erro ao buscar insights IA:', error);
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStats(dateRange.startDate, dateRange.endDate, cidade, tipo);
    }, 500);
    return () => clearTimeout(timer);
  }, [dateRange, cidade, tipo]);


  const handleUpdate = () => {
    fetchStats(dateRange.startDate, dateRange.endDate, cidade, tipo);
  };


  const totals = dataMarketing.reduce((acc, curr) => ({
    investimento: acc.investimento + curr.investimento,
    leads: acc.leads + curr.leads,
    vendas: acc.vendas + curr.vendas,
  }), { investimento: 0, leads: 0, vendas: 0 });

  const totalCac = totals.vendas > 0 ? totals.investimento / totals.vendas : 0;
  
  // ROI Total: (Receita Total - Investimento Total) / Investimento Total
  // Como não temos a receita total direta aqui, vamos usar a mesma lógica do backend se possível,
  // ou simplesmente ponderar o ROI? Melhor calcular baseado nos totais.
  // No backend o ROI usa ticketMedio. Aqui não temos o ticketMedio global fácil.
  // Vou assumir que o ROI total pode ser a média ponderada ou recalcular se eu tivesse o ticket médio.
  // Na ausência do ticket médio exato, vou fazer a média ponderada pelo investimento.
  const totalRoi = totals.investimento > 0 
    ? dataMarketing.reduce((acc, curr) => acc + (curr.roi * curr.investimento), 0) / totals.investimento 
    : 0;

  // Distribuição Digital vs Offline
  const digitalData = dataMarketing.filter(d => CANAIS_ONLINE.includes(d.canal));
  const offlineData = dataMarketing.filter(d => CANAIS_OFFLINE.includes(d.canal));

  const digitalInvest = digitalData.reduce((acc, d) => acc + d.investimento, 0);
  const offlineInvest = offlineData.reduce((acc, d) => acc + d.investimento, 0);
  
  const digitalPct = totals.investimento > 0 ? (digitalInvest / totals.investimento) * 100 : 0;
  const offlinePct = totals.investimento > 0 ? (offlineInvest / totals.investimento) * 100 : 0;



  return (
    <div className="space-y-6">
      {/* Header & Breadcrumbs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
            <span>Home</span>
            <ChevronRight size={10} />
            <span className="text-uniodonto-vinho">Marketing</span>
          </div>
          <h1 className="text-3xl font-black text-gray-800 tracking-tight">Marketing</h1>
          <p className="text-sm text-gray-400 font-medium">Análise de performance por canal</p>
        </div>

        {/* Filters Row */}
        <div className="flex flex-wrap items-center gap-3">
          <FilterSelect 
            label="Cidade" 
            options={['Todas', 'Passos', 'Itaú de Minas', 'São Seb. Paraíso', 'Cássia', 'Alpinópolis']} 
            value={cidade}
            onChange={(e: any) => setCidade(e.target.value)}
          />
          <FilterSelect 
            label="Tipo" 
            options={['Todos', 'Online', 'Offline']} 
            value={tipo}
            onChange={(e: any) => setTipo(e.target.value)}
          />
          
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Período</span>
            <div className="flex items-center gap-3">
              <div className="flex items-center bg-white border border-gray-100 rounded-2xl px-4 py-2 shadow-sm focus-within:ring-2 focus-within:ring-uniodonto-vinho/10 transition-all">
                <input 
                  type="date" 
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                  className="bg-transparent text-xs font-bold text-gray-600 outline-none"
                />
                <span className="mx-2 text-gray-300 font-bold">–</span>
                <input 
                  type="date" 
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                  className="bg-transparent text-xs font-bold text-gray-600 outline-none"
                />
              </div>

              {/* Atalhos Rápidos */}
              <div className="flex gap-2">
                <button 
                  onClick={() => setDateRange({
                    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
                    endDate: new Date().toISOString().split('T')[0]
                  })}
                  className="px-3 py-2 rounded-xl bg-gray-50 text-[10px] font-black text-gray-400 uppercase hover:bg-uniodonto-vinho/5 hover:text-uniodonto-vinho transition-all"
                >
                  Este mês
                </button>
                <button 
                  onClick={() => {
                    const d = new Date();
                    d.setMonth(d.getMonth() - 3);
                    setDateRange({
                      startDate: d.toISOString().split('T')[0],
                      endDate: new Date().toISOString().split('T')[0]
                    });
                  }}
                  className="px-3 py-2 rounded-xl bg-gray-50 text-[10px] font-black text-gray-400 uppercase hover:bg-uniodonto-vinho/5 hover:text-uniodonto-vinho transition-all"
                >
                  Últimos 3 meses
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Actions Row */}
      <div className="flex justify-end gap-3">
        <button className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-gray-100 text-gray-500 font-bold text-sm hover:shadow-md transition-all">
          <Download size={18} />
          <span>Exportar</span>
        </button>
        <button 
          onClick={handleUpdate}
          className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-uniodonto-vinho text-white font-bold text-sm shadow-lg shadow-uniodonto-vinho/20 hover:scale-105 active:scale-95 transition-all"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          <span>Atualizar</span>
        </button>
      </div>

      {/* KPI Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MarketingChartCard 
          title="1. Investimento por canal" 
          subtitle="Total investido" 
          value={`R$ ${totals.investimento.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} 
          data={dataMarketing} 
          dataKey="investimento" 
          formatter={(v: number) => `R$ ${(v / 1000).toFixed(0)}k`}
          loading={loading}
        />
        <MarketingChartCard 
          title="2. Leads por canal" 
          subtitle="Total de leads" 
          value={totals.leads.toString()} 
          data={dataMarketing} 
          dataKey="leads" 
          loading={loading}
        />
        <MarketingChartCard 
          title="3. CAC por canal" 
          subtitle="Custo por aquisição" 
          value={`R$ ${totalCac.toFixed(2)}`} 
          data={dataMarketing} 
          dataKey="cac" 
          formatter={(v: number) => `R$ ${v.toFixed(2)}`}
          color="#60ebff"
          loading={loading}
        />
        <MarketingChartCard 
          title="4. ROI por canal" 
          subtitle="Retorno sobre investimento" 
          value={`${totalRoi.toFixed(0)}%`} 
          data={dataMarketing} 
          dataKey="roi" 
          formatter={(v: number) => `${v}%`}
          color="#e1ff7b"
          loading={loading}
        />

      </div>
      
      {/* Digital vs Offline Distribution */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-gray-800 tracking-tight">Distribuição: Digital vs Offline</h2>
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1 rounded-full">Auditoria de Mensuração</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm flex items-center justify-between group hover:border-green-500/30 transition-all">
            <div className="flex gap-4 items-center">
              <div className="w-12 h-12 rounded-2xl bg-green-50 flex items-center justify-center text-green-500 font-black">DIG</div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Investimento Digital 🟢</p>
                <p className="text-xl font-black text-gray-800">R$ {digitalInvest.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-black text-green-500">{digitalPct.toFixed(0)}%</p>
              <p className="text-[10px] font-bold text-gray-400 uppercase">{digitalData.length} canais mensuráveis</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm flex items-center justify-between group hover:border-red-500/30 transition-all">
            <div className="flex gap-4 items-center">
              <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center text-red-500 font-black">OFF</div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Investimento Offline 🔴</p>
                <p className="text-xl font-black text-gray-800">R$ {offlineInvest.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-black text-red-500">{offlinePct.toFixed(0)}%</p>
              <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest">Sem rastreamento</p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-white p-4 rounded-[24px] border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Proporção de Mensuração</span>
            <span className="text-xs font-black text-gray-600">{digitalPct.toFixed(1)}% mensurável / {offlinePct.toFixed(1)}% sem rastreamento</span>
          </div>
          <div className="h-3 w-full bg-red-100 rounded-full overflow-hidden flex">
            <div className="h-full bg-green-500 transition-all duration-1000" style={{ width: `${digitalPct}%` }}></div>
            <div className="h-full bg-red-500 transition-all duration-1000" style={{ width: `${offlinePct}%` }}></div>
          </div>
        </div>

        {/* Offline Warning Alert */}
        {offlinePct > 25 && (
          <div className="bg-yellow-50 border border-yellow-100 p-6 rounded-[32px] flex items-start gap-4">
            <div className="bg-yellow-400 p-2.5 rounded-xl text-white shadow-lg shadow-yellow-400/20">
              <AlertTriangle size={20} />
            </div>
            <div>
              <p className="text-sm font-black text-yellow-800 mb-1">
                ⚠️ R$ {offlineInvest.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} do investimento mensal está em canais sem mensuração de retorno.
              </p>
              <p className="text-xs text-yellow-700 font-medium">
                Considere perguntar <strong className="font-black">"Como nos conheceu?"</strong> para todos os novos clientes para mitigar o impacto da falta de dados offline.
              </p>
            </div>
          </div>
        )}
      </div>


      {/* Bottom Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8">
        {/* Performance Table */}
        <div className="lg:col-span-8 bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
          <h2 className="text-xl font-black text-gray-800 mb-8 tracking-tight">Performance por canal</h2>
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50">
                  <th className="pb-4 px-2">Canal</th>
                  <th className="pb-4 px-2">Investimento</th>
                  <th className="pb-4 px-2">Leads</th>
                  <th className="pb-4 px-2">Vendas</th>
                  <th className="pb-4 px-2">CAC</th>
                  <th className="pb-4 px-2">Rastreável?</th>
                  <th className="pb-4 px-2 text-right">ROI</th>

                </tr>
              </thead>
              <tbody className="text-xs font-bold text-gray-600">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-400">Carregando dados...</td>
                  </tr>
                ) : dataMarketing.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-400">Nenhum dado encontrado no período.</td>
                  </tr>
                ) : (
                  <>
                    {dataMarketing.map((item, i) => (
                      <tr key={i} className="border-b border-gray-50 last:border-0 group hover:bg-gray-50/50 transition-colors">
                        <td className="py-4 px-2 text-gray-800 font-black">{item.canal}</td>
                        <td className="py-4 px-2 text-gray-400">R$ {item.investimento.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                        <td className="py-4 px-2">{item.leads}</td>
                        <td className="py-4 px-2">{item.vendas || '-'}</td>
                        <td className="py-4 px-2">{item.cac > 0 ? `R$ ${item.cac.toFixed(2)}` : '-'}</td>
                        <td className="py-4 px-2">
                          {CANAIS_ONLINE.includes(item.canal) ? (
                            <span className="px-2 py-1 rounded-lg bg-green-50 text-green-600 text-[10px] font-black">✅ Sim</span>
                          ) : (
                            <span className="px-2 py-1 rounded-lg bg-red-50 text-red-600 text-[10px] font-black">⚠️ Não</span>
                          )}
                        </td>
                        <td className={`py-4 px-2 text-right font-black ${item.roi >= 200 ? 'text-green-500' : item.roi >= 100 ? 'text-uniodonto-primary' : 'text-gray-400'}`}>
                          {item.roi !== 0 ? `${item.roi}%` : '-'}
                        </td>

                      </tr>
                    ))}
                    {/* Total Row */}
                    <tr className="bg-gray-50/30 rounded-2xl">
                      <td className="py-5 px-2 text-uniodonto-vinho font-black">Total</td>
                      <td className="py-5 px-2 text-uniodonto-vinho font-black">R$ {totals.investimento.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                      <td className="py-5 px-2 text-uniodonto-vinho font-black">{totals.leads}</td>
                      <td className="py-5 px-2 text-uniodonto-vinho font-black">{totals.vendas}</td>
                      <td className="py-5 px-2 text-uniodonto-vinho font-black">R$ {totalCac.toFixed(2)}</td>
                      <td className="py-5 px-2"></td>
                      <td className="py-5 px-2 text-right text-uniodonto-vinho font-black">{totalRoi.toFixed(0)}%</td>
                    </tr>

                  </>
                )}
              </tbody>

            </table>
          </div>
          <div className="mt-8 flex items-center gap-2 text-[10px] text-gray-400 font-medium">
            <Info size={14} />
            <span>Os dados apresentados são referentes ao período selecionado nos filtros.</span>
          </div>
        </div>

        {/* Insight IA Section */}
        <div className="lg:col-span-4 bg-gradient-to-br from-white to-[#F0F9FF] p-8 rounded-[40px] shadow-sm border border-gray-100 flex flex-col min-h-[500px]">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="bg-uniodonto-ciano/20 p-2.5 rounded-xl text-uniodonto-primary">
                <Sparkles size={20} />
              </div>
              <div>
                <h2 className="text-lg font-black text-gray-800 tracking-tight">Insight IA</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Análise inteligente</p>
              </div>
            </div>
            <button 
              onClick={() => fetchAIInsights(dateRange.startDate, dateRange.endDate, true)}
              className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors"
              title="Regenerar análise"
            >
              <RefreshCw size={14} className={aiLoading ? 'animate-spin' : ''} />
            </button>
          </div>

          <div className="space-y-6 flex-1">
            {aiLoading ? (
              <>
                <InsightSkeleton />
                <InsightSkeleton />
                <InsightSkeleton />
              </>
            ) : aiInsights.length > 0 ? (
              aiInsights.map((insight: any, idx: number) => (
                <InsightCard 
                  key={idx}
                  icon={
                    insight.tipo === 'positivo' ? <TrendingUp size={18} /> :
                    insight.tipo === 'negativo' ? <AlertCircle size={18} /> :
                    <Lightbulb size={18} />
                  } 
                  iconBg={
                    insight.tipo === 'positivo' ? 'bg-green-500' :
                    insight.tipo === 'negativo' ? 'bg-red-500' :
                    'bg-yellow-500'
                  }
                  title={insight.titulo}
                  desc={insight.descricao}
                />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-center opacity-40">
                <Sparkles size={40} className="mb-4 text-gray-300" />
                <p className="text-xs font-bold text-gray-400 uppercase">Selecione um período para análise</p>
              </div>
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-[10px] font-bold text-gray-300 uppercase tracking-widest italic">
              <Sparkles size={12} />
              <span>Processado por Gemini IA</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterSelect({ label, options, value, onChange }: any) {
  return (
    <div className="flex flex-col min-w-[140px]">
      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">{label}</span>
      <select 
        value={value}
        onChange={onChange}
        className="bg-white border border-gray-100 rounded-2xl px-4 py-2.5 text-sm font-bold text-gray-600 shadow-sm focus:ring-2 focus:ring-uniodonto-vinho/10 outline-none appearance-none cursor-pointer"
      >
        {options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  );
}

function MarketingChartCard({ title, subtitle, value, data, dataKey, formatter, color, loading }: any) {
  return (
    <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-50 group hover:shadow-md transition-all">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-xs font-black text-gray-800 uppercase tracking-tight">{title}</h3>
        <Info size={14} className="text-gray-300" />
      </div>
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">{subtitle}</p>
      {loading ? (
        <div className="h-8 w-32 bg-gray-100 animate-pulse rounded-lg mb-6"></div>
      ) : (
        <p className="text-2xl font-black text-uniodonto-vinho mb-6">{value}</p>
      )}
      
      <div className="h-40">
        {loading ? (
          <div className="w-full h-full bg-gray-50 animate-pulse rounded-2xl"></div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ left: -30, right: 30 }}>
              <XAxis type="number" hide />
              <YAxis 
                dataKey="canal" 
                type="category" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 9, fontWeight: 700, fill: '#64748b' }}
                width={70}
              />
              <Tooltip 
                cursor={{ fill: 'transparent' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey={dataKey} radius={[0, 4, 4, 0]} barSize={8}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={color || entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}


function InsightCard({ icon, iconBg, title, desc }: any) {
  return (
    <div className="flex gap-4 group animate-in fade-in slide-in-from-right-4 duration-500">
      <div className={`${iconBg} w-10 h-10 rounded-2xl flex items-center justify-center text-white flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <div>
        <h4 className="text-sm font-black text-gray-800 mb-1">{title}</h4>
        <p className="text-xs text-gray-400 font-medium leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function InsightSkeleton() {
  return (
    <div className="flex gap-4 animate-pulse">
      <div className="w-10 h-10 bg-gray-100 rounded-2xl flex-shrink-0"></div>
      <div className="flex-1 space-y-2">
        <div className="h-3 bg-gray-100 rounded w-1/2"></div>
        <div className="h-2 bg-gray-100 rounded w-full"></div>
        <div className="h-2 bg-gray-100 rounded w-3/4"></div>
      </div>
    </div>
  );
}
