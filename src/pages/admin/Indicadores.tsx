import { useState, useEffect, useCallback } from 'react';
import { TrendingUp, DollarSign, Users, FileText, BarChart2, Percent, Target, Activity, Loader2, RefreshCw } from 'lucide-react';
import ROIDashboard from '../../components/ROIDashboard';

type Periodo = 'hoje' | '7d' | '30d' | '90d' | 'personalizado';

interface KPIs {
  investimentoTotal: number;
  totalLeads: number;
  totalVendas: number;
  receitaEstimada: number;
  leadsQualificados: number;
  cpl: number;
  taxaConversao: number;
  roi: number;
  paybackDias: number;
  chartData: any[];
  porCanal: any[];
}

export default function Indicadores() {
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState<KPIs | null>(null);
  const [periodo, setPeriodo] = useState<Periodo>('30d');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [canal, setCanal] = useState('');
  const CANAIS = ['Jornal', 'Rádio', 'Google Ads', 'Meta Ads', 'Instagram', 'Facebook', 'Evento', 'Indicação', 'WhatsApp', 'Site', 'Outros'];

  const fetchKPIs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (periodo !== 'personalizado') params.set('periodo', periodo);
      if (periodo === 'personalizado' && dataInicio) params.set('dataInicio', dataInicio);
      if (periodo === 'personalizado' && dataFim) params.set('dataFim', dataFim);
      if (canal) params.set('canal', canal);
      const res = await fetch(`/api/admin/kpis?${params}`);
      setKpis(await res.json());
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [periodo, dataInicio, dataFim, canal]);

  useEffect(() => { fetchKPIs(); }, [fetchKPIs]);

  const fmt = (v: number, prefix = '') =>
    `${prefix}${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const cards = kpis ? [
    { title: 'Total Investido', value: fmt(kpis.investimentoTotal, 'R$ '), icon: <DollarSign size={22} />, color: 'vinho', sub: 'em marketing' },
    { title: 'Total de Leads', value: kpis.totalLeads.toString(), icon: <Users size={22} />, color: 'roxo', sub: 'cadastrados' },
    { title: 'Contratos Fechados', value: kpis.totalVendas.toString(), icon: <FileText size={22} />, color: 'lima', sub: 'vendas realizadas' },
    { title: 'Receita Estimada', value: fmt(kpis.receitaEstimada, 'R$ '), icon: <TrendingUp size={22} />, color: 'ciano', sub: 'valor total contratos' },
    { title: 'CPL', value: fmt(kpis.cpl, 'R$ '), icon: <Target size={22} />, color: 'pessego', sub: 'custo por lead' },
    { title: 'Taxa de Conversão', value: `${kpis.taxaConversao.toFixed(1)}%`, icon: <Percent size={22} />, color: 'goiaba', sub: 'leads → contratos' },
    { title: 'ROI', value: `${kpis.roi.toFixed(1)}%`, icon: <BarChart2 size={22} />, color: kpis.roi >= 0 ? 'lima' : 'goiaba', sub: kpis.roi >= 0 ? '✅ Positivo' : '❌ Negativo' },
    { title: 'Payback', value: `${kpis.paybackDias} dias`, icon: <Activity size={22} />, color: 'roxo', sub: 'para recuperar invest.' },
  ] : [];

  const colorMap: Record<string, string> = {
    vinho: 'bg-uniodonto-vinho/10 text-uniodonto-vinho',
    roxo: 'bg-uniodonto-roxo/20 text-uniodonto-primary',
    lima: 'bg-uniodonto-lima/30 text-uniodonto-primary-dark',
    ciano: 'bg-uniodonto-ciano/20 text-uniodonto-primary',
    pessego: 'bg-uniodonto-pessego/30 text-uniodonto-vinho',
    goiaba: 'bg-uniodonto-goiaba/20 text-uniodonto-vinho-escuro',
  };

  return (
    <div className="min-h-full bg-uniodonto-bg pb-24">
      <div className="bg-gradient-to-br from-uniodonto-primary to-uniodonto-primary-dark text-white py-8 px-5 rounded-b-[40px] shadow-xl mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight">Indicadores</h1>
            <p className="text-uniodonto-pessego text-sm font-medium opacity-90">Métricas reais de performance</p>
          </div>
          <button onClick={fetchKPIs} className="p-3 rounded-2xl bg-white/10 backdrop-blur-md hover:bg-white/20 active:scale-95 transition-all border border-white/10">
            <RefreshCw size={20} />
          </button>
        </div>

        {/* Filtro de período */}
        <div className="flex gap-2 mt-6 overflow-x-auto pb-2 no-scrollbar">
          {(['hoje', '7d', '30d', '90d', 'personalizado'] as Periodo[]).map(p => (
            <button key={p} onClick={() => setPeriodo(p)}
              className={`px-4 py-2 rounded-2xl text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap shadow-sm ${periodo === p ? 'bg-white text-uniodonto-primary scale-105' : 'bg-white/10 text-white hover:bg-white/20'}`}>
              {p === 'hoje' ? 'Hoje' : p === '7d' ? '7 dias' : p === '30d' ? '30 dias' : p === '90d' ? '90 dias' : 'Personalizado'}
            </button>
          ))}
        </div>

        {periodo === 'personalizado' && (
          <div className="flex gap-3 mt-4 animate-in slide-in-from-top-2 duration-300">
            <input type="date" value={dataInicio} onChange={e => setDataInicio(e.target.value)}
              className="flex-1 bg-white/10 text-white rounded-2xl px-4 py-3 text-sm focus:bg-white/20 outline-none border border-white/5" />
            <input type="date" value={dataFim} onChange={e => setDataFim(e.target.value)}
              className="flex-1 bg-white/10 text-white rounded-2xl px-4 py-3 text-sm focus:bg-white/20 outline-none border border-white/5" />
          </div>
        )}

        {/* Filtro canal */}
        <div className="relative mt-4">
          <select value={canal} onChange={e => setCanal(e.target.value)}
            className="w-full bg-white/10 text-white rounded-2xl px-4 py-3 text-sm focus:bg-white/20 outline-none appearance-none border border-white/5">
            <option value="">Todos os canais de marketing</option>
            {CANAIS.map(c => <option key={c} value={c} className="text-gray-900">{c}</option>)}
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
            <Activity size={16} />
          </div>
        </div>
      </div>


      <div className="px-4 space-y-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="animate-spin text-purple-600 mb-3" size={32} />
            <p className="text-sm text-gray-500">Calculando indicadores...</p>
          </div>
        ) : (
          <>
            {/* Cards de KPIs */}
            <div className="grid grid-cols-2 gap-3">
              {cards.map((c, i) => (
                <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${colorMap[c.color]}`}>
                    {c.icon}
                  </div>
                  <p className="text-xs text-gray-500 font-medium">{c.title}</p>
                  <p className="text-xl font-black text-gray-800 mt-0.5">{c.value}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{c.sub}</p>
                </div>
              ))}
            </div>

            {/* Breakdown por canal */}
            {kpis && kpis.porCanal && kpis.porCanal.length > 0 && (
              <div className="bg-white rounded-[32px] shadow-sm border border-uniodonto-vinho/5 p-6">
                <h2 className="text-base font-bold text-uniodonto-primary mb-6 flex items-center gap-2">
                  <Target className="text-uniodonto-primary" size={20} /> Performance por Canal
                </h2>
                <div className="space-y-6">
                  {kpis.porCanal.map((c: any, i: number) => {
                    const totalInvest = kpis.porCanal.reduce((s: number, r: any) => s + r.total, 0);
                    const pctInvest = totalInvest > 0 ? (c.total / totalInvest) * 100 : 0;
                    return (
                      <div key={i} className="border-b border-uniodonto-bg pb-6 last:border-0 last:pb-0">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <span className="font-bold text-uniodonto-neutral">{c.canal}</span>
                            <div className="flex gap-2 mt-1">
                              <span className="text-[10px] bg-uniodonto-roxo/20 text-uniodonto-primary px-2 py-0.5 rounded-full font-bold uppercase">{c.leads} Leads</span>
                              <span className="text-[10px] bg-uniodonto-lima/20 text-uniodonto-primary-dark px-2 py-0.5 rounded-full font-bold uppercase">{c.vendas} Vendas</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-black text-uniodonto-primary">R$ {Number(c.total).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                            <p className="text-[10px] text-uniodonto-neutral/60 font-bold uppercase">{pctInvest.toFixed(0)}% do investimento</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mt-3">
                          <div>
                            <p className="text-[10px] text-uniodonto-neutral/40 font-black uppercase mb-1 tracking-widest">Conversão</p>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-gray-50 rounded-full h-2 shadow-inner">
                                <div className="bg-gradient-to-r from-uniodonto-ciano to-uniodonto-roxo rounded-full h-2 transition-all duration-1000" style={{ width: `${Math.min(c.conversao, 100)}%` }} />
                              </div>
                              <span className="text-xs font-black text-uniodonto-primary">{Number(c.conversao).toFixed(1)}%</span>
                            </div>
                          </div>
                          <div>
                            <p className="text-[10px] text-uniodonto-neutral/40 font-black uppercase mb-1 tracking-widest">ROI</p>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-gray-50 rounded-full h-2 shadow-inner">
                                <div className={`rounded-full h-2 transition-all duration-1000 ${c.roi >= 0 ? 'bg-uniodonto-lima' : 'bg-uniodonto-goiaba'}`} style={{ width: `${Math.min(Math.abs(c.roi) / 10, 100)}%` }} />
                              </div>
                              <span className={`text-xs font-black ${c.roi >= 0 ? 'text-uniodonto-primary-dark' : 'text-uniodonto-goiaba'}`}>{Number(c.roi).toFixed(0)}%</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}


            {/* ROI Dashboard com gráfico */}
            <ROIDashboard chartData={kpis?.chartData || []} kpis={kpis} />
          </>
        )}
      </div>
    </div>
  );
}
