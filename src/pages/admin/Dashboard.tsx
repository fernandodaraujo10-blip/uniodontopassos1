import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, TrendingUp, TrendingDown, Target, DollarSign, 
  ChevronUp, ChevronDown, Bell, ArrowUpRight, 
  MapPin, Briefcase, UserCheck, CreditCard, Info, Loader2, Heart
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, LineChart, Line, AreaChart, Area,
  PieChart, Pie, Cell, ComposedChart
} from 'recharts';

const COLORS = ['#a60069', '#bf9cff', '#ff9fad', '#60ebff', '#e1ff7b', '#ff637e'];

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [churnData, setChurnData] = useState<any>(null);
  const [ltvData, setLtvData] = useState<any>(null);
  const [configs, setConfigs] = useState<any>(null);
  const [pagamentosPendentes, setPagamentosPendentes] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resStats, resChurn, resLtv, resConfigs, resPagamentos] = await Promise.all([
          fetch('/api/admin/dashboard-stats'),
          fetch('/api/admin/churn-stats'),
          fetch('/api/admin/ltv-stats'),
          fetch('/api/configuracoes'),
          fetch('/api/admin/pagamentos-pendentes')
        ]);
        const statsJson = await resStats.json();
        const churnJson = await resChurn.json();
        const ltvJson = await resLtv.json();
        const configsJson = await resConfigs.json();
        const pagamentosJson = await resPagamentos.json();
        
        setData(statsJson);
        setChurnData(churnJson);
        setLtvData(ltvJson);
        setConfigs(configsJson);
        setPagamentosPendentes(pagamentosJson.count);
      } catch (error) {
        console.warn('Usando dados de demonstração (servidor offline)');
        // Mock data fallback
        setData({
          kpis: { totalLeads: 145, conversoes: "12.4%", novosBeneficiarios: 42, receitaEstimada: 125000 },
          evolucaoMensal: [
            { name: 'Jan', novos: 40, cancelamentos: 10, total: 10100 },
            { name: 'Fev', novos: 45, cancelamentos: 12, total: 10133 },
            { name: 'Mar', novos: 52, cancelamentos: 15, total: 10170 },
            { name: 'Abr', novos: 60, cancelamentos: 18, total: 10212 },
            { name: 'Mai', novos: 75, cancelamentos: 20, total: 10267 }
          ],
          origemLeads: [
            { name: 'Google Ads', value: 45, color: '#a60069' },
            { name: 'Instagram', value: 30, color: '#bf9cff' },
            { name: 'Indicação', value: 15, color: '#ff9fad' },
            { name: 'Outros', value: 10, color: '#60ebff' }
          ],
          funil: [
            { name: 'Visitantes', value: 100, color: '#a60069' },
            { name: 'Leads', value: 70, color: '#bf9cff' },
            { name: 'Oportunidades', value: 40, color: '#ff9fad' },
            { name: 'Vendas', value: 15, color: '#60ebff' }
          ],
          roiMensal: [
            { name: 'Jan', roi: 120 }, { name: 'Fev', roi: 135 }, { name: 'Mar', roi: 115 }, { name: 'Abr', roi: 150 }
          ]
        });
        setChurnData({ taxaChurn: 1.8, churnMes: 18, evolucao: [
          { name: 'Jan', novos: 40, cancelamentos: 10 },
          { name: 'Fev', novos: 45, cancelamentos: 12 },
          { name: 'Mar', novos: 52, cancelamentos: 15 },
          { name: 'Abr', novos: 60, cancelamentos: 18 }
        ]});
        setLtvData({ ltvMedio: 2450, ticketMedio: 185, mediaMesesPermanencia: 14, ltvPorPlano: [
          { plano: 'Empresarial', contratos: 120, ticketMedio: 210, permanenciaMedia: 18, ltv: 3780 },
          { plano: 'Familiar', contratos: 85, ticketMedio: 175, permanenciaMedia: 12, ltv: 2100 }
        ], ltvPorCanal: [
          { canal: 'Google', ltv: 2800 }, { canal: 'Indicação', ltv: 3200 }, { canal: 'Instagram', ltv: 2100 }
        ]});
        setConfigs({ meta_contratos_pf: 50, meta_contratos_pj: 30, meta_investimento_marketing: 15000, meta_churn_maximo: 3, meta_nps_minimo: 4 });
        setPagamentosPendentes(2);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <Loader2 className="animate-spin text-uniodonto-vinho" size={48} />
        <p className="text-gray-500 font-bold animate-pulse">Carregando dados estratégicos...</p>
      </div>
    );
  }

  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `R$ ${(value / 1000000).toFixed(2)}M`;
    if (value >= 1000) return `R$ ${(value / 1000).toFixed(1)}k`;
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const totalLeadsOrigem = data?.origemLeads?.reduce((acc: number, curr: any) => acc + curr.value, 0) || 0;

  // Cálculos de Metas
  const metaNovos = Number(configs?.meta_contratos_pf || 0) + Number(configs?.meta_contratos_pj || 0);
  const metaInvestimento = Number(configs?.meta_investimento_marketing || 0);
  const metaChurn = Number(configs?.meta_churn_maximo || 3);
  const metaNPS = Number(configs?.meta_nps_minimo || 4);

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KPICard 
          title="Total Beneficiários" 
          value="10.289" 
          change="+ 2.1%" 
          positive 
          icon={<Users className="text-uniodonto-vinho" size={20} />} 
          bgIcon="bg-uniodonto-vinho/10"
          explanation="Base total de clientes ativos. Reflete o tamanho atual da carteira da Uniodonto Passos."
          tooltipAlign="left"
        />
        <KPICard 
          title="Leads no período" 
          value={data?.kpis?.totalLeads || 0} 
          change="+ 0%" 
          positive 
          icon={<ArrowUpRight className="text-uniodonto-primary" size={20} />} 
          bgIcon="bg-uniodonto-roxo/20"
          explanation="Contatos qualificados captados via canais digitais e offline no intervalo selecionado."
        />
        <KPICard 
          title="Conversões" 
          value={data?.kpis?.conversoes || 0} 
          change="+ 0%" 
          positive 
          icon={<ArrowUpRight className="text-uniodonto-vinho" size={20} />} 
          bgIcon="bg-uniodonto-goiaba/10"
          explanation="Eficiência de vendas. Percentual de leads que assinaram contrato no período."
        />
        <KPICard 
          title="Novos beneficiários" 
          value={data?.kpis?.novosBeneficiarios || 0} 
          change="+ 0%" 
          positive 
          icon={<UserCheck className="text-uniodonto-ciano" size={20} />} 
          bgIcon="bg-uniodonto-ciano/10"
          goal={metaNovos}
          explanation="Contratos efetivados no mês atual. Crucial para o crescimento líquido."
        />
        <KPICard 
          title="Investimento Mensal" 
          value={formatCurrency(data?.kpis?.receitaEstimada * 0.1 || 0)} 
          change="+ 0%" 
          positive 
          icon={<DollarSign className="text-uniodonto-vinho-escuro" size={20} />} 
          bgIcon="bg-uniodonto-pessego/20"
          goal={metaInvestimento}
          invertGoal
          explanation="Soma da verba aplicada em anúncios (Google, Meta) e ações de rua no mês."
        />
        <KPICard 
          title="NPS Geral" 
          value="4.2" 
          change="+ 0.2" 
          positive 
          icon={<Heart size={20} className="text-uniodonto-vinho" />} 
          bgIcon="bg-uniodonto-vinho/10"
          goal={metaNPS}
          isNps
          explanation="Net Promoter Score. Média de satisfação e fidelidade medida após atendimentos."
        />
        <KPICard 
          title="Churn mensal" 
          value={(churnData?.taxaChurn || 0).toFixed(1) + "%"} 
          change={`${churnData?.churnMes || 0} cancelamentos`}
          positive={false}
          icon={<TrendingDown size={20} />} 
          iconColor={churnData?.taxaChurn > metaChurn ? 'text-red-500' : churnData?.taxaChurn >= (metaChurn * 0.7) ? 'text-yellow-500' : 'text-green-500'}
          bgIcon="bg-red-50"
          goal={metaChurn}
          invertGoal
          explanation="Taxa de evasão. Percentual de contratos cancelados em relação à base total."
          tooltipAlign="left"
        />
        <KPICard 
          title="Pagamentos Pendentes" 
          value={pagamentosPendentes} 
          change={`${pagamentosPendentes > 0 ? 'Atenção necessária' : 'Tudo em dia'}`} 
          positive={pagamentosPendentes === 0} 
          icon={<CreditCard className={pagamentosPendentes > 0 ? 'text-red-500' : 'text-green-500'} size={20} />} 
          bgIcon={pagamentosPendentes > 0 ? 'bg-red-50' : 'bg-green-50'}
          explanation="Controle de inadimplência. Boletos ou faturas com vencimento expirado no Asaas."
        />
      </div>


      {/* Middle Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Evolução Beneficiários */}
        <div className="lg:col-span-6 bg-white p-6 rounded-[32px] shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-black text-gray-800 tracking-tight">Evolução de Beneficiários</h2>
            <select className="bg-gray-50 border-none rounded-xl px-3 py-1.5 text-xs font-bold text-gray-500 outline-none">
              <option>Mensal</option>
            </select>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data?.evolucaoMensal || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} />
                <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} />
                <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} />
                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Bar yAxisId="left" dataKey="novos" fill="#a60069" radius={[4, 4, 0, 0]} barSize={25} />
                <Bar yAxisId="left" dataKey="cancelamentos" fill="#ff637e" radius={[4, 4, 0, 0]} barSize={25} />
                <Line yAxisId="right" type="monotone" dataKey="total" stroke="#bf9cff" strokeWidth={3} dot={{ r: 4, fill: '#bf9cff' }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            <LegendItem color="#a60069" label="Novos" />
            <LegendItem color="#ff637e" label="Cancelamentos" />
            <LegendItem color="#bf9cff" label="Total" isLine />
          </div>
        </div>

        {/* Funil de Vendas */}
        <div className="lg:col-span-3 bg-white p-6 rounded-[32px] shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-black text-gray-800 tracking-tight">Funil de Vendas</h2>
            <select className="bg-gray-50 border-none rounded-xl px-3 py-1.5 text-xs font-bold text-gray-500 outline-none">
              <option>Todo o período</option>
            </select>
          </div>
          <div className="space-y-3 pt-4">
            {data?.funil?.map((item: any, i: number) => (
              <div key={i} className="relative group">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-gray-500">{item.name}</span>
                  <span className="text-xs font-black text-gray-800">{item.value}%</span>
                </div>
                <div className="h-8 w-full bg-gray-50 rounded-lg overflow-hidden flex justify-center">
                  <div 
                    className="h-full opacity-80 group-hover:opacity-100 transition-opacity" 
                    style={{ 
                      backgroundColor: item.color, 
                      width: `${100 - i * 30}%`,
                      clipPath: 'polygon(0% 0%, 100% 0%, 90% 100%, 10% 100%)' 
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Leads por Origem */}
        <div className="lg:col-span-3 bg-white p-6 rounded-[32px] shadow-sm border border-gray-100">
          <h2 className="text-lg font-black text-gray-800 tracking-tight mb-6">Leads por origem</h2>
          <div className="h-52 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.origemLeads || []}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {data?.origemLeads?.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-gray-800">{totalLeadsOrigem}</span>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total</span>
            </div>
          </div>
          <div className="mt-6 space-y-2">
            {data?.origemLeads?.map((item: any, i: number) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-[10px] font-bold text-gray-500">{item.name}</span>
                </div>
                <span className="text-[10px] font-black text-gray-800">
                  {totalLeadsOrigem > 0 ? ((item.value / totalLeadsOrigem) * 100).toFixed(0) : 0}% ({item.value})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Retenção vs Aquisição Row */}
      <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-xl font-black text-gray-800 tracking-tight">Retenção vs Aquisição</h2>
            <p className="text-xs text-gray-400 font-medium">Comparativo de novos contratos e cancelamentos</p>
          </div>
          <button 
            onClick={() => navigate('/admin/cancelamentos')}
            className="text-xs font-black text-uniodonto-vinho hover:underline flex items-center gap-1"
          >
            Ver detalhes <ArrowUpRight size={14} />
          </button>
        </div>

        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={churnData?.evolucao || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }} />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                cursor={{ fill: '#f8fafc' }}
              />
              <Bar dataKey="novos" name="Novos Contratos" fill="#4ade80" radius={[6, 6, 0, 0]} barSize={32} />
              <Bar dataKey="cancelamentos" name="Cancelamentos" fill="#ff637e" radius={[6, 6, 0, 0]} barSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        
        <div className="flex justify-center gap-8 mt-6">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#4ade80]" />
            <span className="text-[11px] font-black text-gray-500 uppercase tracking-wider">Novos Contratos</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#ff637e]" />
            <span className="text-[11px] font-black text-gray-500 uppercase tracking-wider">Cancelamentos</span>
          </div>
        </div>
      </div>


      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-6">
        {/* Top Nucleos */}
        <div className="lg:col-span-4 bg-white p-6 rounded-[32px] shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-black text-gray-800 tracking-tight">Núcleos / Cidades (Top 5)</h2>
            <select className="bg-gray-50 border-none rounded-xl px-3 py-1.5 text-xs font-bold text-gray-500 outline-none">
              <option>Por beneficiários</option>
            </select>
          </div>
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                <th className="pb-4">Núcleo / Cidade</th>
                <th className="pb-4 text-right">Beneficiários</th>
                <th className="pb-4 text-right">Crescimento</th>
              </tr>
            </thead>
            <tbody className="text-xs font-bold text-gray-600">
              <CityRow name="Passos" value="8.125" growth="+ 12,4%" />
              <CityRow name="Itaú de Minas" value="6.732" growth="+ 9,8%" />
              <CityRow name="São Seb. Paraíso" value="5.921" growth="+ 14,2%" />
              <CityRow name="Cássia" value="4.812" growth="+ 7,1%" />
              <CityRow name="Alpinópolis" value="4.256" growth="+ 18,7%" />
            </tbody>
          </table>
        </div>

        {/* Receita por Produto */}
        <div className="lg:col-span-4 bg-white p-6 rounded-[32px] shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-black text-gray-800 tracking-tight">Receita por produto</h2>
            <select className="bg-gray-50 border-none rounded-xl px-3 py-1.5 text-xs font-bold text-gray-500 outline-none">
              <option>Todo o período</option>
            </select>
          </div>
          <div className="flex items-center gap-6">
            <div className="w-1/2 h-40 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Empresarial', value: 45, color: '#a60069' },
                      { name: 'Familiar', value: 30, color: '#ff9fad' },
                      { name: 'Individual', value: 15, color: '#bf9cff' },
                      { name: 'Adesão', value: 10, color: '#60ebff' },
                    ]}
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {[
                      { color: '#a60069' }, { color: '#ff9fad' }, { color: '#bf9cff' }, { color: '#60ebff' }
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-sm font-black text-gray-800 leading-tight">R$ 2,48M</span>
                <span className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">Total</span>
              </div>
            </div>
            <div className="flex-1 space-y-3">
              <ProductLegend color="#a60069" label="Empresarial" pct="45%" val="R$ 1,12M" />
              <ProductLegend color="#ff9fad" label="Familiar" pct="30%" val="R$ 0,74M" />
              <ProductLegend color="#bf9cff" label="Individual" pct="15%" val="R$ 0,37M" />
              <ProductLegend color="#60ebff" label="Adesão" pct="10%" val="R$ 0,25M" />
            </div>
          </div>
        </div>

        {/* Investimentos ROI */}
        <div className="lg:col-span-4 bg-white p-6 rounded-[32px] shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-black text-gray-800 tracking-tight">Investimentos (ROI)</h2>
            <select className="bg-gray-50 border-none rounded-xl px-3 py-1.5 text-xs font-bold text-gray-500 outline-none">
              <option>Todo o período</option>
            </select>
          </div>
          <div className="h-48 relative">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.roiMensal || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#94a3b8', fontWeight: 600 }} />
                <YAxis hide domain={[0, 'auto']} />
                <Tooltip />
                <Line type="monotone" dataKey="roi" stroke="#a60069" strokeWidth={3} dot={{ r: 4, fill: '#a60069', strokeWidth: 2, stroke: '#fff' }} />
              </LineChart>
            </ResponsiveContainer>
            <div className="absolute top-2 right-4 bg-uniodonto-vinho text-white p-2 rounded-xl shadow-lg animate-pulse">
              <p className="text-[8px] font-bold uppercase opacity-70">ROI Atual</p>
              <p className="text-sm font-black">
                {data?.roiMensal?.length > 0 ? `${data.roiMensal[data.roiMensal.length - 1].roi}%` : '0%'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Seção LTV (Lifetime Value) */}
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-8 w-1.5 bg-uniodonto-vinho rounded-full" />
          <h2 className="text-2xl font-black text-gray-800 tracking-tight">Valor do Cliente (LTV)</h2>
        </div>

        {/* LTV Highlight Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#FAF5FF] p-8 rounded-[32px] border border-purple-100 shadow-sm group hover:scale-[1.02] transition-transform">
            <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest mb-2">LTV Médio</p>
            <h3 className="text-3xl font-black text-purple-900 mb-1">R$ {ltvData?.ltvMedio?.toLocaleString('pt-BR')}</h3>
            <p className="text-xs text-purple-400 font-medium italic">Valor total gerado por cliente</p>
          </div>
          <div className="bg-[#F0FDF4] p-8 rounded-[32px] border border-green-100 shadow-sm group hover:scale-[1.02] transition-transform">
            <p className="text-[10px] font-black text-green-500 uppercase tracking-widest mb-2">Ticket Médio</p>
            <h3 className="text-3xl font-black text-green-900 mb-1">R$ {ltvData?.ticketMedio?.toLocaleString('pt-BR')}</h3>
            <p className="text-xs text-green-500 font-medium italic">Faturamento mensal por contrato</p>
          </div>
          <div className="bg-[#F0F9FF] p-8 rounded-[32px] border border-blue-100 shadow-sm group hover:scale-[1.02] transition-transform">
            <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-2">Permanência Média</p>
            <h3 className="text-3xl font-black text-blue-900 mb-1">{ltvData?.mediaMesesPermanencia} meses</h3>
            <p className="text-xs text-blue-500 font-medium italic">Tempo médio de retenção</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Tabela LTV por Plano */}
          <div className="lg:col-span-7 bg-white p-8 rounded-[32px] shadow-sm border border-gray-100">
            <h3 className="text-lg font-black text-gray-800 mb-6 tracking-tight">LTV por Plano</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50">
                    <th className="pb-4">Plano</th>
                    <th className="pb-4">Contratos</th>
                    <th className="pb-4">Ticket</th>
                    <th className="pb-4">Permanência</th>
                    <th className="pb-4 text-right">LTV</th>
                  </tr>
                </thead>
                <tbody className="text-xs font-bold text-gray-600">
                  {ltvData?.ltvPorPlano?.map((item: any, idx: number) => (
                    <tr key={idx} className="border-b border-gray-50 last:border-0 group hover:bg-gray-50/50 transition-colors">
                      <td className="py-4 flex items-center gap-2">
                        <span className="font-black text-gray-800">{item.plano}</span>
                        {idx === 0 && <span className="bg-uniodonto-vinho/10 text-uniodonto-vinho text-[8px] px-1.5 py-0.5 rounded-full uppercase font-black">⭐ Melhor</span>}
                      </td>
                      <td className="py-4">{item.contratos}</td>
                      <td className="py-4 text-gray-400">R$ {item.ticketMedio.toFixed(2)}</td>
                      <td className="py-4">{Math.round(item.permanenciaMedia)} meses</td>
                      <td className="py-4 text-right font-black text-uniodonto-vinho">R$ {item.ltv.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Gráfico LTV por Canal */}
          <div className="lg:col-span-5 bg-white p-8 rounded-[32px] shadow-sm border border-gray-100">
            <h3 className="text-lg font-black text-gray-800 mb-6 tracking-tight">LTV por Canal de Aquisição</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ltvData?.ltvPorCanal || []} layout="vertical" margin={{ left: -20, right: 20 }}>
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="canal" 
                    type="category" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 700, fill: '#64748b' }}
                    width={80}
                  />
                  <Tooltip 
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    formatter={(val: number) => [`R$ ${val.toFixed(2)}`, 'LTV']}
                  />
                  <Bar dataKey="ltv" radius={[0, 6, 6, 0]} barSize={20}>
                    {ltvData?.ltvPorCanal?.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Insight Card LTV */}
        <div className="bg-gradient-to-r from-uniodonto-vinho to-uniodonto-vinho-escuro p-6 rounded-[32px] shadow-lg shadow-uniodonto-vinho/20 text-white flex items-center gap-6">
          <div className="bg-white/20 p-4 rounded-2xl">
            <Info size={32} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-black uppercase tracking-widest opacity-70 mb-1">Estratégia de Aquisição</p>
            <h4 className="text-lg font-bold">
              💡 Um cliente com LTV de <span className="text-uniodonto-ciano font-black">R$ {ltvData?.ltvMedio?.toFixed(2)}</span> justifica investir até <span className="text-uniodonto-ciano font-black">R$ {(ltvData?.ltvMedio * 0.3).toFixed(2)}</span> para adquiri-lo.
            </h4>
            <p className="text-[10px] opacity-60 font-medium">Referência: CAC ≤ 30% do LTV para manutenção de margem saudável.</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
        <h2 className="text-xl font-black text-gray-800 mb-8 tracking-tight">Alertas e Notificações</h2>
        <div className="space-y-4">
          <AlertItem 
            icon={<Info className="text-uniodonto-vinho" size={18} />} 
            bg="bg-red-50"
            title="3 campanhas com baixo desempenho" 
            desc="Revise as campanhas ativas com ROI abaixo de 100%." 
            action="Ver campanhas"
            actionBg="text-uniodonto-vinho border-uniodonto-vinho"
            onClick={() => navigate('/admin/marketing')}
          />
          <AlertItem 
            icon={<Target className="text-uniodonto-vinho" size={18} />} 
            bg="bg-orange-50"
            title="Núcleo de Passos com alta taxa de cancelamento" 
            desc="Taxa atual: 8,7% (acima da média)." 
            action="Ver detalhes"
            actionBg="text-uniodonto-vinho border-uniodonto-vinho"
            onClick={() => navigate('/admin/nucleos')}
          />
          <AlertItem 
            icon={<Bell className="text-uniodonto-ciano" size={18} />} 
            bg="bg-blue-50"
            title="Meta mensal de beneficiários próxima de ser atingida" 
            desc={`Faltam ${Math.max(0, metaNovos - (data?.kpis?.novosBeneficiarios || 0))} para atingir 100% da meta.`} 
            action="Acompanhar meta"
            actionBg="bg-uniodonto-ciano/10 text-uniodonto-primary border-uniodonto-primary/10"
            onClick={() => navigate('/admin/alertas')}
          />
        </div>
      </div>
    </div>
  );
}

function KPICard({ title, value, change, positive, icon, bgIcon, iconColor, goal, invertGoal, isNps, explanation, tooltipAlign = 'center' }: any) {
  const [showTooltip, setShowTooltip] = useState(false);
  const numericValue = typeof value === 'string' ? parseFloat(value.replace(/[^0-9,.-]/g, '').replace(',', '.')) : value;
  const progress = goal ? Math.min(100, (numericValue / goal) * 100) : 0;
  
  let barColor = 'bg-red-500';
  if (invertGoal) {
    barColor = numericValue <= goal ? 'bg-green-500' : numericValue <= goal * 1.2 ? 'bg-yellow-500' : 'bg-red-500';
  } else {
    barColor = progress >= 100 ? 'bg-green-500' : progress >= 70 ? 'bg-yellow-500' : 'bg-red-500';
  }

  const tooltipClasses = {
    left: 'left-0 translate-x-0',
    center: 'left-1/2 -translate-x-1/2',
    right: 'right-0 translate-x-0'
  };

  const arrowClasses = {
    left: 'left-5',
    center: 'left-1/2 -translate-x-1/2',
    right: 'right-5'
  };

  return (
    <div className="bg-white p-5 rounded-[28px] shadow-sm border border-gray-50 group hover:shadow-md transition-all relative">
      <div className="flex items-center justify-between mb-4">
        <div 
          className={`${bgIcon} p-2.5 rounded-xl transition-transform group-hover:scale-110 ${iconColor || ''} relative cursor-help`}
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        >
          {icon}
          <AnimatePresence>
            {showTooltip && explanation && (
              <motion.div 
                initial={{ opacity: 0, y: -10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.9 }}
                className={`absolute top-full mt-3 w-56 bg-gray-900 text-white text-[10px] p-3 rounded-2xl shadow-2xl z-[100] font-medium leading-relaxed pointer-events-none ${tooltipClasses[tooltipAlign as keyof typeof tooltipClasses]}`}
              >
                <div className={`absolute top-0 transform -translate-y-1/2 rotate-45 w-2.5 h-2.5 bg-gray-900 ${arrowClasses[tooltipAlign as keyof typeof arrowClasses]}`} />
                {explanation}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className={`flex items-center gap-1 text-[10px] font-black ${positive ? 'text-green-500' : 'text-red-500'}`}>
          {positive && <ChevronUp size={12} />}
          {!positive && !change.toString().includes('cancelamentos') && <ChevronDown size={12} />}
          {change}
        </div>
      </div>
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">{title}</p>
      <p className="text-2xl font-black text-gray-800">{value}</p>
      
      {goal && (
        <div className="mt-3 space-y-1">
          <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-tighter">
            <span className="text-gray-400">Meta: {isNps ? goal : goal.toLocaleString('pt-BR')}</span>
            <span className={barColor.replace('bg-', 'text-')}>{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ${barColor}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
      
      {!goal && <p className="text-[10px] text-gray-300 font-medium mt-1">{change.toString().includes('cancelamentos') ? 'Status atual' : 'vs período anterior'}</p>}
    </div>
  );
}

function LegendItem({ color, label, isLine }: any) {
  return (
    <div className="flex items-center gap-2">
      <div className={isLine ? 'w-4 h-1 rounded-full' : 'w-2.5 h-2.5 rounded-full'} style={{ backgroundColor: color }} />
      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{label}</span>
    </div>
  );
}

function CityRow({ name, value, growth }: any) {
  return (
    <tr className="border-t border-gray-50 group">
      <td className="py-4 text-gray-800 font-black">{name}</td>
      <td className="py-4 text-right font-black text-gray-600">{value}</td>
      <td className="py-4 text-right">
        <span className="text-green-500 bg-green-50 px-2 py-1 rounded-lg text-[10px] font-black group-hover:scale-105 transition-transform inline-block">
          {growth}
        </span>
      </td>
    </tr>
  );
}

function ProductLegend({ color, label, pct, val }: any) {
  return (
    <div className="flex justify-between items-center group">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">{label}</span>
      </div>
      <div className="text-right">
        <span className="text-[10px] font-black text-gray-800 block leading-none">{pct}</span>
        <span className="text-[8px] font-bold text-gray-400">({val})</span>
      </div>
    </div>
  );
}

function AlertItem({ icon, bg, title, desc, action, actionBg, onClick }: any) {
  return (
    <div className={`${bg} p-4 rounded-[24px] flex items-center justify-between group hover:shadow-sm transition-all`}>
      <div className="flex items-center gap-4">
        <div className="bg-white p-3 rounded-2xl shadow-sm text-uniodonto-vinho group-hover:rotate-12 transition-transform">
          {icon}
        </div>
        <div>
          <h4 className="text-sm font-black text-gray-800">{title}</h4>
          <p className="text-xs text-gray-500 font-medium">{desc}</p>
        </div>
      </div>
      <button 
        onClick={onClick}
        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all hover:scale-105 active:scale-95 ${actionBg}`}
      >
        {action}
      </button>
    </div>
  );
}
