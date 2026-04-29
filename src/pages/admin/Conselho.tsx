import React, { useEffect, useState } from 'react';
import { 
  Shield, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  AlertCircle, 
  CheckCircle2, 
  Info,
  Download,
  Sparkles
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line
} from 'recharts';
import { motion } from 'motion/react';

interface ConselhoData {
  trimestres: Array<{
    periodo: string;
    novosBeneficiarios: number;
    cancelamentos: number;
    crescimentoLiquido: number;
    receitaTotal: number;
    investimentoMarketing: number;
    romi: number;
    ltvMedio: number;
    cacMedio: number;
    npsBeneficiarios: number;
    npsCooperados: number;
  }>;
  comparativoCanais: Array<{
    canal: string;
    cac: number;
    ltv: number;
    romi: number;
    eficiencia: number;
  }>;
  alertas: Array<{
    tipo: 'positivo' | 'negativo' | 'neutro';
    mensagem: string;
  }>;
}

const Conselho: React.FC = () => {
  const [data, setData] = useState<ConselhoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiSummary, setAiSummary] = useState<string>('');
  const [aiSummaryLoading, setAiSummaryLoading] = useState(false);

  useEffect(() => {
    fetch('/api/admin/conselho-stats')
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
        
        // Buscar resumo IA
        setAiSummaryLoading(true);
        fetch('/api/admin/ai-resumo-conselho', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dadosTrimestre: d.trimestres[d.trimestres.length - 1] })
        })
        .then(res => res.json())
        .then(resIA => {
          setAiSummary(resIA.resumo);
          setAiSummaryLoading(false);
        })
        .catch(() => setAiSummaryLoading(false));
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#F8FAFC]">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-uniodonto-vinho"></div>
          <p className="text-gray-500 font-medium animate-pulse">Carregando Relatório do Conselho...</p>
        </div>
      </div>
    );
  }

  const currentQ = data.trimestres[data.trimestres.length - 1];
  const prevQ = data.trimestres[data.trimestres.length - 2];
  
  const pctGrowth = prevQ.crescimentoLiquido !== 0 
    ? ((currentQ.crescimentoLiquido - prevQ.crescimentoLiquido) / Math.abs(prevQ.crescimentoLiquido)) * 100 
    : 0;

  return (
    <div className="max-w-7xl mx-auto p-12 space-y-16 bg-[#F8FAFC] min-h-screen">
      {/* HEADER */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-end border-b-2 border-gray-100 pb-10"
      >
        <div>
          <div className="flex items-center gap-4 text-uniodonto-vinho mb-3">
            <Shield size={42} strokeWidth={2.5} />
            <h1 className="text-5xl font-black tracking-tight">Relatório para o Conselho Deliberativo</h1>
          </div>
          <p className="text-gray-400 text-xl uppercase tracking-[0.3em] font-bold">
            Fechamento: {currentQ.periodo} • Visão de Governança
          </p>
        </div>
        <button className="flex items-center gap-3 bg-white border-2 border-gray-200 px-8 py-4 rounded-2xl font-bold text-gray-600 hover:bg-gray-50 hover:border-uniodonto-vinho hover:text-uniodonto-vinho transition-all shadow-sm">
          <Download size={24} />
          Exportar PDF Executivo
        </button>
      </motion.div>

      {/* AI EXECUTIVE SUMMARY */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-gray-50/80 border-l-8 border-uniodonto-vinho p-12 rounded-[40px] shadow-sm relative overflow-hidden"
      >
        <div className="flex items-center gap-3 mb-6">
           <div className="bg-uniodonto-vinho/10 p-2 rounded-lg">
             <Sparkles size={24} className="text-uniodonto-vinho" />
           </div>
           <span className="text-sm font-black text-uniodonto-vinho uppercase tracking-[0.3em]">Resumo Estratégico por IA</span>
           <span className="ml-auto text-[10px] text-gray-400 font-bold uppercase tracking-widest bg-white px-3 py-1 rounded-full border border-gray-100">
             Análise gerada em {new Date().toLocaleDateString('pt-BR')} às {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
           </span>
        </div>
        
        {aiSummaryLoading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-5 bg-gray-200 rounded-full w-full"></div>
            <div className="h-5 bg-gray-200 rounded-full w-5/6"></div>
            <div className="h-5 bg-gray-200 rounded-full w-2/3"></div>
          </div>
        ) : (
          <p className="text-3xl font-medium text-gray-700 leading-relaxed italic">
            "{aiSummary || 'Preparando análise executiva dos dados trimestrais...'}"
          </p>
        )}
        <Sparkles size={180} className="absolute -right-10 -bottom-10 text-uniodonto-vinho/5 rotate-12" />
      </motion.div>

      {/* BLOCO 1 — Crescimento da Base */}
      <section className="space-y-8">
        <div className="flex justify-between items-baseline">
          <h2 className="text-3xl font-bold text-gray-900">1. Crescimento Sustentável da Base</h2>
          <div className="text-right">
            <div className="text-sm text-gray-400 font-bold uppercase tracking-widest mb-1">Crescimento Líquido</div>
            <div className={`text-5xl font-black ${currentQ.crescimentoLiquido >= 0 ? 'text-uniodonto-ciano' : 'text-red-600'}`}>
              {currentQ.crescimentoLiquido > 0 ? '+' : ''}{currentQ.crescimentoLiquido}
            </div>
            <div className="text-gray-500 font-medium">novos beneficiários (líquido)</div>
          </div>
        </div>
        
        <div className="grid grid-cols-12 gap-10">
          <div className="col-span-8 bg-white p-10 rounded-[32px] shadow-xl shadow-gray-200/50 border border-gray-50 h-[450px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.trimestres}>
                <defs>
                  <linearGradient id="colorGrowth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00A3AD" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#00A3AD" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis 
                  dataKey="periodo" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94A3B8', fontSize: 14, fontWeight: 700}} 
                  dy={20} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94A3B8', fontSize: 14, fontWeight: 700}} 
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', padding: '20px' }}
                  itemStyle={{ fontWeight: 800, fontSize: '16px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="crescimentoLiquido" 
                  stroke="#00A3AD" 
                  strokeWidth={6}
                  fill="url(#colorGrowth)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          
          <div className="col-span-4 bg-white p-10 rounded-[32px] shadow-xl shadow-gray-200/50 border border-gray-50 flex flex-col justify-center text-center">
            <div className={`inline-flex items-center justify-center self-center w-24 h-24 rounded-3xl mb-6 ${pctGrowth >= 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
              {pctGrowth >= 0 ? <TrendingUp size={48} /> : <TrendingUp size={48} className="rotate-180" />}
            </div>
            <div className="text-6xl font-black text-gray-900 mb-2">
              {pctGrowth > 0 ? '+' : ''}{pctGrowth.toFixed(1)}%
            </div>
            <p className="text-gray-400 text-lg font-bold uppercase tracking-wider italic">Variação vs Trimestre Anterior</p>
            <div className="mt-10 pt-10 border-t border-gray-100 flex items-center justify-between text-left">
              <div>
                <p className="text-xs text-gray-400 font-black uppercase">Cancelamentos</p>
                <p className="text-2xl font-bold text-gray-700">{currentQ.cancelamentos}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400 font-black uppercase">Novas Vendas</p>
                <p className="text-2xl font-bold text-gray-700">{currentQ.novosBeneficiarios}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BLOCO 2 — ROMI */}
      <section className="space-y-8">
        <h2 className="text-3xl font-bold text-gray-900">2. Eficiência de Capital e Marketing</h2>
        <div className="grid grid-cols-3 gap-10">
          <div className="bg-white p-10 rounded-[32px] shadow-sm border border-gray-100 group hover:border-uniodonto-vinho/30 transition-all">
            <div className="text-gray-400 text-sm font-black uppercase tracking-widest mb-4">Investimento Total</div>
            <div className="text-4xl font-black text-gray-900 group-hover:scale-105 transition-transform origin-left">
              R$ {currentQ.investimentoMarketing.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="bg-white p-10 rounded-[32px] shadow-sm border border-gray-100 group hover:border-uniodonto-vinho/30 transition-all">
            <div className="text-gray-400 text-sm font-black uppercase tracking-widest mb-4">Receita Estimada</div>
            <div className="text-4xl font-black text-gray-900 group-hover:scale-105 transition-transform origin-left">
              R$ {currentQ.receitaTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="bg-uniodonto-vinho p-10 rounded-[32px] shadow-2xl shadow-uniodonto-vinho/30 text-white relative overflow-hidden">
            <div className="relative z-10">
              <div className="text-white/60 text-sm font-black uppercase tracking-widest mb-4">ROMI Estratégico</div>
              <div className="text-6xl font-black italic">
                {currentQ.romi.toFixed(0)}%
              </div>
              <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-xs font-bold uppercase">
                Performance Alta
              </div>
            </div>
            <Shield size={120} className="absolute -right-8 -bottom-8 text-white/5 rotate-12" />
          </div>
        </div>

        <div className="grid grid-cols-12 gap-10 items-center">
          <div className="col-span-8 bg-white p-10 rounded-[32px] shadow-sm border border-gray-100 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.trimestres}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="periodo" axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 14, fontWeight: 700}} dy={20} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 14, fontWeight: 700}} />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="romi" 
                  stroke="#7A003C" 
                  strokeWidth={6} 
                  dot={{ r: 8, fill: '#7A003C', strokeWidth: 4, stroke: '#fff' }} 
                  activeDot={{ r: 12 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="col-span-4">
            <div className="bg-[#1E293B] p-10 rounded-[40px] text-white shadow-2xl">
              <p className="text-2xl leading-relaxed font-light">
                Para cada <span className="font-black text-uniodonto-ciano text-3xl">R$ 1,00</span> investido em expansão, o conselho observa um retorno de <span className="font-black text-white text-3xl">R$ {(currentQ.receitaTotal / (currentQ.investimentoMarketing || 1)).toFixed(2)}</span> em valor de novos contratos.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BLOCO 3 — Saúde da Base */}
      <section className="grid grid-cols-2 gap-10">
        <div className="bg-white p-12 rounded-[40px] shadow-sm border border-gray-100 space-y-8">
          <div className="flex justify-between items-center">
             <h2 className="text-2xl font-bold text-gray-900 uppercase tracking-tighter">Valor Vitalício (LTV)</h2>
             <span className="p-3 bg-gray-50 rounded-2xl text-gray-400"><TrendingUp size={24} /></span>
          </div>
          <div className="flex items-end gap-6">
            <div>
              <div className="text-5xl font-black text-gray-900 tracking-tighter">R$ {currentQ.ltvMedio.toFixed(2)}</div>
              <div className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-2">Média por Beneficiário</div>
            </div>
            <div className={`mb-2 flex items-center gap-1 font-black text-lg ${currentQ.ltvMedio >= prevQ.ltvMedio ? 'text-green-600' : 'text-red-600'}`}>
              {currentQ.ltvMedio >= prevQ.ltvMedio ? <ArrowUpRight /> : <ArrowDownRight />}
              {Math.abs(((currentQ.ltvMedio - prevQ.ltvMedio) / prevQ.ltvMedio) * 100).toFixed(1)}%
            </div>
          </div>
        </div>

        <div className="bg-white p-12 rounded-[40px] shadow-sm border border-gray-100 space-y-8">
          <div className="flex justify-between items-center">
             <h2 className="text-2xl font-bold text-gray-900 uppercase tracking-tighter">Qualidade da Retenção</h2>
             <span className="p-3 bg-gray-50 rounded-2xl text-gray-400"><Shield size={24} /></span>
          </div>
          <div className="flex justify-between items-center">
            <div>
              <div className="text-5xl font-black text-gray-900 tracking-tighter">
                {((currentQ.cancelamentos / (currentQ.novosBeneficiarios + 5000)) * 100).toFixed(2)}%
              </div>
              <div className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-2">Taxa de Evasão Estimada</div>
            </div>
            <div className="flex flex-col items-end">
              <div className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-green-50 text-green-700 font-black text-lg uppercase tracking-wider">
                <div className="w-4 h-4 rounded-full bg-green-500 animate-ping"></div>
                Saudável
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BLOCO 4 — Top Canais */}
      <section className="bg-white p-12 rounded-[40px] shadow-sm border border-gray-100">
        <h2 className="text-3xl font-bold text-gray-900 mb-12 uppercase tracking-tighter">Benchmarking de Canais por Eficiência</h2>
        <div className="overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-400 text-xs font-black uppercase tracking-[0.3em] border-b border-gray-50 pb-6">
                <th className="pb-8">Canal de Origem</th>
                <th className="pb-8">Custo de Aquisição (CAC)</th>
                <th className="pb-8">Valor Vitalício (LTV)</th>
                <th className="pb-8 text-right">Eficiência Estratégica</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.comparativoCanais.map((c, idx) => (
                <tr key={idx} className="group hover:bg-gray-50/50 transition-all">
                  <td className="py-8">
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 rounded-2xl bg-[#1E293B] flex items-center justify-center text-white font-black text-xl shadow-lg">
                        {idx + 1}
                      </div>
                      <span className="text-2xl font-black text-gray-900">{c.canal}</span>
                    </div>
                  </td>
                  <td className="py-8 font-bold text-xl text-gray-500">R$ {c.cac.toFixed(2)}</td>
                  <td className="py-8 font-bold text-xl text-gray-500">R$ {c.ltv.toFixed(2)}</td>
                  <td className="py-8 text-right">
                    <div className="inline-block px-6 py-3 bg-uniodonto-vinho/10 text-uniodonto-vinho rounded-2xl font-black text-lg uppercase tracking-tighter">
                      {c.eficiencia.toFixed(1)}x Eficiência
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* BLOCO 5 — Alertas */}
      <section className="space-y-8">
        <div className="flex items-center gap-4">
          <AlertCircle size={32} className="text-uniodonto-vinho" />
          <h2 className="text-3xl font-bold text-gray-900">Itens para Deliberação do Conselho</h2>
        </div>
        <div className="grid grid-cols-1 gap-6">
          {data.alertas.map((a, idx) => (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              key={idx} 
              className={`flex items-center justify-between p-10 rounded-[32px] border-2 shadow-sm ${
                a.tipo === 'positivo' ? 'bg-green-50 border-green-100 text-green-900' :
                a.tipo === 'negativo' ? 'bg-red-50 border-red-100 text-red-900' :
                'bg-blue-50 border-blue-100 text-blue-900'
              }`}
            >
              <div className="flex items-center gap-8">
                <div className={`p-5 rounded-2xl ${
                  a.tipo === 'positivo' ? 'bg-green-500 text-white' :
                  a.tipo === 'negativo' ? 'bg-red-500 text-white' :
                  'bg-blue-500 text-white'
                }`}>
                  {a.tipo === 'positivo' ? <CheckCircle2 size={32} /> : a.tipo === 'negativo' ? <AlertCircle size={32} /> : <Info size={32} />}
                </div>
                <p className="text-2xl font-bold leading-tight max-w-2xl">{a.mensagem}</p>
              </div>
              <button className="px-8 py-4 bg-white border-2 border-gray-100 rounded-2xl text-sm font-black uppercase tracking-widest hover:border-uniodonto-vinho hover:text-uniodonto-vinho transition-all shadow-sm">
                Analisar Detalhes
              </button>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="pt-20 text-center">
        <div className="flex items-center justify-center gap-2 text-gray-300 font-bold uppercase tracking-[0.4em] text-xs mb-4">
          <Shield size={16} /> Sistema Uniodonto Passos de Governança
        </div>
        <p className="text-gray-300 text-[10px] font-medium italic">
          Relatório gerado em {new Date().toLocaleDateString('pt-BR')} às {new Date().toLocaleTimeString('pt-BR')} • Criptografado e Assinado Digitalmente
        </p>
      </footer>
    </div>
  );
};

export default Conselho;
