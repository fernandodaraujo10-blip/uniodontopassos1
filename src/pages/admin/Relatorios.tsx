import React from 'react';
import { 
  FileText, Download, Filter, Calendar, ChevronDown, 
  TrendingUp, BarChart3, PieChart as PieChartIcon, 
  Sparkles, Target, DollarSign, Users, MousePointer2,
  MoreVertical, FileSpreadsheet, FileIcon, Trophy
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';
import { RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import html2pdf from 'html2pdf.js';
import { motion, AnimatePresence } from 'motion/react';

export default function Relatorios() {
  const [statsData, setStatsData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [generatingPDF, setGeneratingPDF] = React.useState(false);
  const [showToast, setShowToast] = React.useState(false);
  const [dateRange, setDateRange] = React.useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  const fetchStats = async (start: string, end: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/relatorio-stats?startDate=${start}&endDate=${end}`);
      const data = await res.json();
      setStatsData(data);
    } catch (error) {
      console.error('Erro ao buscar relatórios:', error);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchStats(dateRange.startDate, dateRange.endDate);
  }, []);

  const handleGenerateMonthly = async () => {
    const start = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
    const end = new Date().toISOString().split('T')[0];
    setDateRange({ startDate: start, endDate: end });
    await fetchStats(start, end);
    // Aciona o PDF após carregar os dados se necessário, ou podemos deixar o usuário clicar no botão de PDF
    generatePDF();
  };

  const generatePDF = async () => {
    if (!statsData) return;
    setGeneratingPDF(true);
    try {
      // 1. Buscar alertas reais para as recomendações
      const alertsRes = await fetch('/api/admin/alertas');
      const alertsData = await alertsRes.json();
      const activeAlerts = alertsData.alertas.filter((a: any) => a.tipo === 'critico' || a.tipo === 'atencao');

      const now = new Date();
      const dateStr = now.toLocaleDateString('pt-BR');
      const timeStr = now.toLocaleTimeString('pt-BR');
      const mesReferencia = new Date(dateRange.startDate).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).toUpperCase();

      // Cálculos baseados no statsData atual
      const investTotal = (statsData?.detalheCanal || []).reduce((acc: number, c: any) => acc + parseFloat(c.invest.replace('R$ ', '').replace('.', '').replace(',', '.')), 0);
      const leadsTotal = (statsData?.detalheCanal || []).reduce((acc: number, c: any) => acc + c.leads, 0);
      const salesTotal = (statsData?.detalheCanal || []).reduce((acc: number, c: any) => acc + c.sales, 0);
      const roiMedio = statsData?.roiBar?.length ? (statsData.roiBar.reduce((acc: number, r: any) => acc + r.roi, 0) / statsData.roiBar.length).toFixed(2) : '0.00';

      const offlineChannels = ['Rádio', 'Jornal', 'Painel LED', 'TV', 'Outdoor'];
      const offlineInvest = (statsData?.detalheCanal || []).filter((c: any) => offlineChannels.includes(c.channel)).reduce((acc: number, c: any) => acc + parseFloat(c.invest.replace('R$ ', '').replace('.', '').replace(',', '.')), 0);
      const pctOffline = (offlineInvest / (investTotal || 1)) * 100;

      // 2. Criar Estrutura HTML para o PDF (Invisível)
      const reportElement = document.createElement('div');
      reportElement.style.padding = '40px';
      reportElement.style.backgroundColor = '#fff';
      reportElement.style.fontFamily = 'Arial, sans-serif';
      reportElement.style.color = '#333';

      reportElement.innerHTML = `
        <div style="max-width: 800px; margin: 0 auto; position: relative; min-height: 1000px;">
          <!-- CAPA -->
          <div style="text-align: center; margin-bottom: 60px; border-bottom: 4px solid #7A003C; padding-bottom: 40px;">
            <img src="/logo.png" style="height: 60px; margin-bottom: 25px;" />
            <h1 style="color: #7A003C; font-size: 32px; font-weight: 900; margin: 0; text-transform: uppercase;">RELATÓRIO DE MARKETING</h1>
            <h2 style="color: #666; font-size: 20px; font-weight: 700; margin: 10px 0;">${mesReferencia}</h2>
            <p style="color: #888; font-size: 14px; margin-top: 5px;">Relatório Executivo para Presidência e Conselho</p>
            <div style="margin-top: 30px; font-size: 12px; color: #999;">
              Gerado em ${dateStr} às ${timeStr}
            </div>
            <div style="margin-top: 15px; display: inline-block; background-color: #7A003C; color: #fff; padding: 6px 15px; border-radius: 6px; font-size: 10px; font-weight: 900; letter-spacing: 1px;">
              DOCUMENTO CONFIDENCIAL — USO EXCLUSIVO DA DIRETORIA
            </div>
          </div>

          <!-- BLOCO 1 — Resumo Executivo -->
          <div style="margin-bottom: 40px;">
            <h3 style="background-color: #fcfcfc; padding: 12px; border-left: 6px solid #7A003C; color: #7A003C; font-size: 18px; font-weight: 900; margin-bottom: 15px;">1. RESUMO EXECUTIVO</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr style="border-bottom: 1px solid #eee;">
                <td style="padding: 12px; font-weight: 700; color: #666;">Investimento Total</td>
                <td style="padding: 12px; text-align: right; font-weight: 900;">R$ ${investTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
              </tr>
              <tr style="border-bottom: 1px solid #eee;">
                <td style="padding: 12px; font-weight: 700; color: #666;">Receita Estimada</td>
                <td style="padding: 12px; text-align: right; font-weight: 900;">R$ ${(investTotal * parseFloat(roiMedio)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
              </tr>
              <tr style="border-bottom: 1px solid #eee;">
                <td style="padding: 12px; font-weight: 700; color: #666;">ROI Estratégico</td>
                <td style="padding: 12px; text-align: right; font-weight: 900; color: #7A003C;">${roiMedio}x</td>
              </tr>
              <tr style="border-bottom: 1px solid #eee;">
                <td style="padding: 12px; font-weight: 700; color: #666;">Novos Contratos</td>
                <td style="padding: 12px; text-align: right; font-weight: 900;">${salesTotal}</td>
              </tr>
              <tr style="border-bottom: 1px solid #eee;">
                <td style="padding: 12px; font-weight: 700; color: #666;">Churn Mensal</td>
                <td style="padding: 12px; text-align: right; font-weight: 900;">Estável</td>
              </tr>
              <tr style="border-bottom: 1px solid #eee;">
                <td style="padding: 12px; font-weight: 700; color: #666;">NPS Médio</td>
                <td style="padding: 12px; text-align: right; font-weight: 900;">8.4 / 10</td>
              </tr>
            </table>
          </div>

          <!-- BLOCO 2 — Performance por Canal -->
          <div style="margin-bottom: 40px;">
            <h3 style="background-color: #fcfcfc; padding: 12px; border-left: 6px solid #7A003C; color: #7A003C; font-size: 18px; font-weight: 900; margin-bottom: 15px;">2. PERFORMANCE POR CANAL</h3>
            <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
              <thead>
                <tr style="background-color: #7A003C; color: #fff;">
                  <th style="padding: 10px; text-align: left; text-transform: uppercase;">Canal</th>
                  <th style="padding: 10px; text-align: right; text-transform: uppercase;">Investimento</th>
                  <th style="padding: 10px; text-align: right; text-transform: uppercase;">Leads</th>
                  <th style="padding: 10px; text-align: right; text-transform: uppercase;">Vendas</th>
                  <th style="padding: 10px; text-align: right; text-transform: uppercase;">CAC</th>
                  <th style="padding: 10px; text-align: right; text-transform: uppercase;">ROI</th>
                </tr>
              </thead>
              <tbody>
                ${(statsData?.detalheCanal || []).map((row: any, idx: number) => `
                  <tr style="background-color: ${idx % 2 === 0 ? '#fff' : '#f9f9f9'}; border-bottom: 1px solid #eee;">
                    <td style="padding: 10px; font-weight: 700; color: #333;">${row.channel}</td>
                    <td style="padding: 10px; text-align: right;">${row.invest}</td>
                    <td style="padding: 10px; text-align: right;">${row.leads}</td>
                    <td style="padding: 10px; text-align: right;">${row.sales}</td>
                    <td style="padding: 10px; text-align: right;">${row.cac}</td>
                    <td style="padding: 10px; text-align: right; font-weight: 900; color: #7A003C;">${row.roi}</td>
                  </tr>
                `).join('')}
                <tr style="background-color: #eee; font-weight: 900;">
                  <td style="padding: 10px;">TOTAL GERAL</td>
                  <td style="padding: 10px; text-align: right;">R$ ${investTotal.toLocaleString('pt-BR')}</td>
                  <td style="padding: 10px; text-align: right;">${leadsTotal}</td>
                  <td style="padding: 10px; text-align: right;">${salesTotal}</td>
                  <td style="padding: 10px; text-align: right;">-</td>
                  <td style="padding: 10px; text-align: right; color: #7A003C;">${roiMedio}x</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- BLOCO 3 — Análise Digital vs Offline -->
          <div style="margin-bottom: 40px;">
            <h3 style="background-color: #fcfcfc; padding: 12px; border-left: 6px solid #7A003C; color: #7A003C; font-size: 18px; font-weight: 900; margin-bottom: 15px;">3. ANÁLISE DIGITAL VS OFFLINE</h3>
            <div style="display: flex; gap: 30px;">
              <div style="flex: 1; border: 2px solid #00A3AD; padding: 20px; border-radius: 15px; text-align: center;">
                 <p style="font-size: 11px; font-weight: 900; color: #00A3AD; text-transform: uppercase; margin-bottom: 10px;">MIX DIGITAL</p>
                 <p style="font-size: 32px; font-weight: 900; color: #333; margin: 0;">${(100 - pctOffline).toFixed(1)}%</p>
              </div>
              <div style="flex: 1; border: 2px solid ${pctOffline > 25 ? '#ef4444' : '#eee'}; padding: 20px; border-radius: 15px; text-align: center;">
                 <p style="font-size: 11px; font-weight: 900; color: ${pctOffline > 25 ? '#ef4444' : '#999'}; text-transform: uppercase; margin-bottom: 10px;">MIX OFFLINE</p>
                 <p style="font-size: 32px; font-weight: 900; color: #333; margin: 0;">${pctOffline.toFixed(1)}%</p>
                 ${pctOffline > 25 ? '<p style="color: #ef4444; font-size: 9px; font-weight: 900; margin-top: 10px;">RECOMENDAÇÃO: ALTO RISCO DE RASTREAMENTO</p>' : ''}
              </div>
            </div>
          </div>

          <!-- BLOCO 4 — Recomendações Automáticas -->
          <div style="margin-bottom: 60px;">
            <h3 style="background-color: #fcfcfc; padding: 12px; border-left: 6px solid #00A3AD; color: #00A3AD; font-size: 18px; font-weight: 900; margin-bottom: 15px;">4. RECOMENDAÇÕES E ITENS DE AÇÃO</h3>
            <div style="padding: 10px;">
              ${activeAlerts.length > 0 ? activeAlerts.map((a: any, idx: number) => `
                <div style="margin-bottom: 15px; display: flex; gap: 15px;">
                  <div style="width: 25px; height: 25px; background-color: #00A3AD; color: #fff; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 14px; flex-shrink: 0;">${idx + 1}</div>
                  <div>
                    <p style="font-size: 14px; font-weight: 900; color: #333; margin: 0;">${a.titulo}</p>
                    <p style="font-size: 12px; color: #666; margin: 3px 0;">${a.mensagem}</p>
                  </div>
                </div>
              `).join('') : `
                <div style="padding: 20px; text-align: center; color: #10b981; font-weight: 700; border: 2px dashed #10b981; border-radius: 15px;">
                  ✓ Nenhuma anomalia crítica detectada. A operação segue conforme planejado.
                </div>
              `}
            </div>
          </div>

          <!-- RODAPÉ -->
          <div style="position: absolute; bottom: 0; left: 0; right: 0; border-top: 1px solid #eee; padding-top: 15px; display: flex; justify-content: space-between; font-size: 10px; color: #999; font-weight: 700;">
            <span>UNIODONTO PASSOS — RELATÓRIO CONFIDENCIAL</span>
            <span>PÁGINA 1 DE 1</span>
            <span>${dateStr}</span>
          </div>
        </div>
      `;

      // 3. Configurar e gerar PDF
      const opt = {
        margin: [15, 15, 15, 15],
        filename: `Relatorio_Marketing_Uniodonto_${mesReferencia.replace(' ', '_')}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };

      await html2pdf().from(reportElement).set(opt).save();
      
      // Feedback Toast
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);

    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
    } finally {
      setGeneratingPDF(false);
    }
  };

  return (
    <div className="flex flex-col gap-10 h-full pb-20">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-black text-gray-900">Relatórios</h2>
          <p className="text-gray-400 font-medium mt-1">Gere relatórios personalizados e acompanhe os principais indicadores.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleGenerateMonthly}
            disabled={generatingPDF}
            className="flex items-center gap-2 bg-uniodonto-vinho text-white px-6 py-3.5 rounded-2xl font-black shadow-lg shadow-uniodonto-vinho/20 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {generatingPDF ? (
              <>
                <RefreshCw size={18} className="animate-spin" />
                Gerando PDF...
              </>
            ) : (
              <>
                <Calendar size={18} />
                Gerar relatório mensal
              </>
            )}
          </button>

          <button 
            onClick={generatePDF}
            disabled={!statsData || generatingPDF}
            className="flex items-center gap-2 bg-white border border-gray-100 text-gray-500 px-6 py-3.5 rounded-2xl font-black shadow-sm transition-all hover:bg-gray-50 disabled:opacity-30"
          >
            <FileIcon size={18} className="text-red-500" /> Exportar PDF
          </button>
          <button className="flex items-center gap-2 bg-white border border-gray-100 text-gray-500 px-6 py-3.5 rounded-2xl font-black shadow-sm transition-all hover:bg-gray-50">
            <FileSpreadsheet size={18} className="text-green-500" /> Exportar Excel
          </button>
        </div>
      </div>

      {/* Advanced Filters */}
      <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm flex items-center gap-6">
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-gray-400 uppercase ml-2 mb-1.5 tracking-widest">Período</span>
          <div className="flex items-center bg-gray-50 border border-gray-100 rounded-2xl px-4 py-2.5 shadow-sm focus-within:ring-2 focus-within:ring-uniodonto-vinho/10 transition-all">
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
        </div>

        <FilterSelect label="Comparar com" value="Mês anterior" />
        <FilterSelect label="Tipo" value="Todos" />
        <FilterSelect label="Cidade" value="Todas" />
        <button 
          onClick={() => fetchStats(dateRange.startDate, dateRange.endDate)}
          className="ml-auto flex items-center gap-2 px-6 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-xs font-black text-gray-500 hover:bg-gray-100 transition-all uppercase tracking-widest"
        >
          {loading ? <RefreshCw size={16} className="animate-spin" /> : <Filter size={16} />} 
          Aplicar filtros
        </button>

      </div>

      {/* IA Insight Section */}
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-2">
          <Sparkles className="text-uniodonto-ciano" size={20} />
          <h3 className="font-black text-gray-800">Resumo automático (IA)</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <IACard 
            title="Crescimento" 
            value={statsData?.evolucao?.length > 1 ? `+${(((statsData.evolucao[5].vendas - statsData.evolucao[4].vendas) / (statsData.evolucao[4].vendas || 1)) * 100).toFixed(1)}%` : "0%"} 
            sub="vs mês anterior" 
            desc="Crescimento baseado na receita total gerada por contratos nos últimos meses."
            icon={<TrendingUp size={20} className="text-uniodonto-ciano" />}
            color="border-l-uniodonto-ciano"
          />
          <IACard 
            title="Melhor canal" 
            value={statsData?.roiBar?.[0]?.name || "-"} 
            desc="Canal com maior retorno sobre investimento (ROI) no período selecionado."
            icon={<Trophy size={20} className="text-uniodonto-roxo" />}
            color="border-l-uniodonto-roxo"
          />
          <IACard 
            title="Custo de Aquisição" 
            value={statsData?.detalheCanal?.length ? (statsData.detalheCanal.reduce((acc: number, c: any) => acc + (c.sales > 0 ? parseFloat(c.invest.replace('R$ ', '').replace('.', '').replace(',', '.')) : 0), 0) / (statsData.detalheCanal.reduce((acc: number, c: any) => acc + c.sales, 0) || 1)).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : "R$ 0,00"} 
            desc="Média de investimento necessário para converter um novo cliente (CAC)."
            icon={<Target size={20} className="text-uniodonto-roxo" />}
            color="border-l-uniodonto-roxo"
          />
          <IACard 
            title="Recomendação" 
            value={statsData?.roiBar?.[0] ? `Focar em ${statsData.roiBar[0].name}` : "Aguardando dados"} 
            desc={statsData?.roiBar?.[statsData.roiBar.length-1] ? `Avaliar performance do canal ${statsData.roiBar[statsData.roiBar.length-1].name}.` : "Inicie investimentos para receber recomendações."}
            icon={<Sparkles size={20} className="text-uniodonto-roxo" />}
            color="border-l-uniodonto-roxo"
          />
        </div>
      </div>


      {/* Quick Stats */}
      <div className="flex flex-col gap-6">
        <h3 className="font-black text-gray-800">Visão geral do período</h3>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
          <StatCard 
            title="Investimento total" 
            value={(statsData?.detalheCanal || []).reduce((acc: number, c: any) => acc + parseFloat(c.invest.replace('R$ ', '').replace('.', '').replace(',', '.')), 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} 
            trend="..." 
            trendUp 
            icon={<DollarSign className="text-uniodonto-roxo" />} 
          />
          <StatCard 
            title="Leads gerados" 
            value={(statsData?.detalheCanal || []).reduce((acc: number, c: any) => acc + c.leads, 0).toString()} 
            trend="..." 
            trendUp 
            icon={<Users className="text-uniodonto-ciano" />} 
          />
          <StatCard 
            title="Vendas realizadas" 
            value={(statsData?.detalheCanal || []).reduce((acc: number, c: any) => acc + c.sales, 0).toString()} 
            trend="..." 
            trendUp 
            icon={<Target className="text-green-500" />} 
          />
          <StatCard 
            title="ROI (Médio)" 
            value={statsData?.roiBar?.length ? (statsData.roiBar.reduce((acc: number, r: any) => acc + r.roi, 0) / statsData.roiBar.length).toFixed(2) + 'x' : '0x'} 
            trend="..." 
            trendUp 
            icon={<TrendingUp className="text-uniodonto-lima" />} 
          />
          <StatCard 
            title="Taxa de conversão" 
            value={statsData?.detalheCanal?.length ? (((statsData.detalheCanal.reduce((acc: number, c: any) => acc + c.sales, 0) || 0) / (statsData.detalheCanal.reduce((acc: number, c: any) => acc + c.leads, 0) || 1)) * 100).toFixed(1) + '%' : '0%'} 
            trend="..." 
            trendUp 
            icon={<MousePointer2 className="text-uniodonto-roxo" />} 
          />
        </div>
      </div>


      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
        {/* Sales Evolution */}
        <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <h3 className="font-black text-gray-800 text-sm">Evolução de vendas</h3>
            <select className="bg-gray-50 border-none rounded-xl px-3 py-1.5 text-[10px] font-black outline-none uppercase tracking-widest">
              <option>Mensal</option>
            </select>
          </div>
          <div className="h-64 w-full flex items-center justify-center">
            {loading ? (
              <RefreshCw className="animate-spin text-uniodonto-vinho" size={32} />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={statsData?.evolucao || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af', fontWeight: 600 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af', fontWeight: 600 }} tickFormatter={(val) => `R$ ${val/1000}k`} />
                  <Tooltip />
                  <Line type="monotone" dataKey="vendas" stroke="#ff637e" strokeWidth={4} dot={{ r: 4, fill: '#ff637e', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-uniodonto-goiaba"></div>
            <span className="text-[10px] font-black text-gray-400 uppercase">Vendas (R$)</span>
          </div>
        </div>

        {/* Sales by Channel */}
        <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <h3 className="font-black text-gray-800 text-sm">Vendas por canal</h3>
            <select className="bg-gray-50 border-none rounded-xl px-3 py-1.5 text-[10px] font-black outline-none uppercase tracking-widest">
              <option>Por valor</option>
            </select>
          </div>
          <div className="h-64 w-full relative flex items-center justify-center">
            {loading ? (
              <RefreshCw className="animate-spin text-uniodonto-vinho" size={32} />
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statsData?.canalPie || []} cx="50%" cy="50%" innerRadius={60} outerRadius={85} paddingAngle={5} dataKey="value">
                      {(statsData?.canalPie || []).map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                  <p className="text-lg font-black text-gray-900">
                    R$ {(statsData?.canalPie || []).reduce((acc: number, curr: any) => acc + parseFloat(curr.label.replace('R$ ', '').replace('.', '').replace(',', '.')), 0).toLocaleString('pt-BR')}
                  </p>
                  <p className="text-[10px] font-black text-gray-400 uppercase">Total</p>
                </div>
              </>
            )}
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2">
            {(statsData?.canalPie || []).map((item: any, idx: number) => (

              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-[9px] font-black text-gray-500 uppercase truncate">{item.name}</span>
                </div>
                <span className="text-[9px] font-black text-gray-400">{item.value}% ({item.label})</span>
              </div>
            ))}
          </div>
        </div>

        {/* ROI by Channel */}
        <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <h3 className="font-black text-gray-800 text-sm">ROI por canal</h3>
            <select className="bg-gray-50 border-none rounded-xl px-3 py-1.5 text-[10px] font-black outline-none uppercase tracking-widest">
              <option>Por ROI</option>
            </select>
          </div>
          <div className="h-64 w-full flex items-center justify-center">
            {loading ? (
              <RefreshCw className="animate-spin text-uniodonto-vinho" size={32} />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statsData?.roiBar || []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af', fontWeight: 600 }} unit="x" />
                  <YAxis type="category" dataKey="name" hide />
                  <Tooltip />
                  <Bar dataKey="roi" radius={[0, 4, 4, 0]} barSize={12}>
                    {(statsData?.roiBar || []).map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="space-y-2">
            {(statsData?.roiBar || []).map((item: any, idx: number) => (

              <div key={idx} className="flex items-center justify-between">
                <span className="text-[9px] font-black text-gray-500 uppercase">{item.name}</span>
                <div className="flex items-center gap-4 flex-1 mx-4">
                  <div className="h-1 bg-gray-50 flex-1 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${(item.roi/6)*100}%`, backgroundColor: item.color }}></div>
                  </div>
                </div>
                <span className="text-[9px] font-black text-gray-900">{item.roi}x</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed Table */}
      <div className="bg-white rounded-[40px] border border-gray-100 shadow-sm flex flex-col">
        <div className="p-8 border-b border-gray-50">
          <h3 className="font-black text-gray-800">Detalhamento por canal</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-50">
                <th className="text-left px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">Canal</th>
                <th className="text-left px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">Investimento (R$)</th>
                <th className="text-left px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">% da Receita</th>
                <th className="text-left px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">Leads</th>
                <th className="text-left px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">Vendas</th>
                <th className="text-left px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">CAC (R$)</th>
                <th className="text-left px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">ROI</th>
                <th className="text-left px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-20 text-center">
                    <RefreshCw className="animate-spin text-uniodonto-vinho mx-auto mb-4" size={32} />
                    <p className="text-sm font-black text-gray-400 uppercase tracking-widest">Carregando dados reais...</p>
                  </td>
                </tr>
              ) : (statsData?.detalheCanal || []).length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-20 text-center">
                    <AlertTriangle className="text-yellow-500 mx-auto mb-4" size={32} />
                    <p className="text-sm font-black text-gray-400 uppercase tracking-widest">Nenhum dado para o período selecionado</p>
                  </td>
                </tr>
              ) : (statsData?.detalheCanal || []).map((row: any, idx: number) => (
                <tr key={idx} className="hover:bg-gray-50/50 transition-colors cursor-pointer group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                       <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center font-black text-[10px] text-gray-400">
                         {row.channel[0]}
                       </div>
                       <span className="font-black text-gray-800 text-sm">{row.channel}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-sm font-medium text-gray-600">{row.invest}</td>
                  <td className="px-6 py-5 text-sm font-medium text-gray-500">{((parseFloat(row.invest.replace('R$ ', '').replace('.', '').replace(',', '.')) / ((statsData?.canalPie || []).reduce((acc: number, curr: any) => acc + parseFloat(curr.label.replace('R$ ', '').replace('.', '').replace(',', '.')), 0) || 1)) * 100).toFixed(1)}%</td>
                  <td className="px-6 py-5 text-sm font-medium text-gray-500">{row.leads}</td>
                  <td className="px-6 py-5 text-sm font-medium text-gray-500">{row.sales}</td>
                  <td className="px-6 py-5 text-sm font-black text-gray-700">{row.cac}</td>
                  <td className="px-6 py-5 text-sm font-black text-uniodonto-vinho">{row.roi}</td>
                  <td className="px-6 py-5">
                    <span className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase ${row.statusColor}`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <button className="p-2 text-gray-300 hover:text-gray-600">
                      <MoreVertical size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      </div>

      {/* Toast Feedback */}
      <AnimatePresence>
        {showToast && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-8 py-4 rounded-2xl shadow-2xl z-[100] flex items-center gap-3 border border-white/10"
          >
            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
              <CheckCircle2 size={16} />
            </div>
            <span className="font-bold">PDF gerado com sucesso!</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FilterSelect({ label, value, icon }: any) {
  return (
    <div className="flex flex-col min-w-[150px]">
      <span className="text-[10px] font-black text-gray-400 uppercase ml-2 mb-1 tracking-widest">{label}</span>
      <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 rounded-2xl cursor-pointer hover:bg-gray-100 transition-all group">
        <div className="flex items-center gap-2">
          {icon && <span className="text-gray-400 group-hover:text-uniodonto-vinho transition-colors">{icon}</span>}
          <span className="text-xs font-black text-gray-700">{value}</span>
        </div>
        <ChevronDown size={14} className="text-gray-400" />
      </div>
    </div>
  );
}

function IACard({ title, value, sub, desc, icon, color }: any) {
  return (
    <div className={`bg-white p-6 rounded-3xl border border-gray-100 shadow-sm border-l-4 ${color} flex flex-col gap-3 group hover:shadow-md transition-all`}>
      <div className="flex items-center justify-between">
        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{title}</h4>
        <div className="w-8 h-8 rounded-xl bg-gray-50 flex items-center justify-center group-hover:scale-110 transition-transform">{icon}</div>
      </div>
      <div>
        <p className="text-lg font-black text-gray-900 leading-tight">{value}</p>
        {sub && <p className="text-[10px] font-bold text-green-500 mt-0.5">{sub}</p>}
      </div>
      <p className="text-[11px] font-medium text-gray-500 leading-relaxed italic">{desc}</p>
    </div>
  );
}

function StatCard({ title, value, trend, trendUp, icon }: any) {
  return (
    <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm flex flex-col gap-4 group hover:shadow-xl hover:-translate-y-1 transition-all">
      <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center group-hover:scale-110 transition-transform">{icon}</div>
      <div>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{title}</p>
        <h4 className="text-xl font-black text-gray-900">{value}</h4>
        <div className="flex items-center gap-2 mt-1">
          <span className={`text-[10px] font-black ${trendUp ? 'text-green-500' : 'text-red-500'}`}>{trend}</span>
          <span className="text-[9px] font-bold text-gray-300 uppercase tracking-tighter whitespace-nowrap">vs período anterior</span>
        </div>
      </div>
    </div>
  );
}
