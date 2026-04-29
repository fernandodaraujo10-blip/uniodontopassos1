import React from 'react';
import { BarChart2, DollarSign, TrendingUp, Clock, Lightbulb, Loader2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useState, useEffect } from 'react';

interface ROIDashboardProps {
    chartData: any[];
    kpis: {
        investimentoTotal: number;
        receitaEstimada: number;
        roi: number;
        paybackDias: number;
    } | null;
}

export default function ROIDashboard({ chartData, kpis }: ROIDashboardProps) {
    const [insights, setInsights] = useState<string[]>([]);
    const [loadingInsights, setLoadingInsights] = useState(true);

    useEffect(() => {
        setLoadingInsights(true);
        fetch('/api/admin/ai-insights')
            .then(r => r.json())
            .then(d => setInsights(d.insights || []))
            .catch(() => setInsights(['Erro ao carregar insights.']))
            .finally(() => setLoadingInsights(false));
    }, []);

    const fmt = (v: number, prefix = '') =>
        `${prefix}${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const isPositiveROI = (kpis?.roi ?? 0) >= 0;

    return (
        <div className="space-y-4">
            {/* Cards ROI */}
            {kpis && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                    <h2 className="text-base font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <span className="bg-green-100 p-1.5 rounded-lg text-green-600"><DollarSign size={16} /></span>
                        Análise de ROI
                    </h2>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="bg-purple-50 rounded-xl p-3">
                            <p className="text-xs text-purple-600 font-medium">Investimento</p>
                            <p className="text-lg font-black text-purple-800">{fmt(kpis.investimentoTotal, 'R$ ')}</p>
                        </div>
                        <div className="bg-emerald-50 rounded-xl p-3">
                            <p className="text-xs text-emerald-600 font-medium">Receita Estimada</p>
                            <p className="text-lg font-black text-emerald-800">{fmt(kpis.receitaEstimada, 'R$ ')}</p>
                        </div>
                        <div className={`rounded-xl p-3 ${isPositiveROI ? 'bg-green-50' : 'bg-red-50'}`}>
                            <p className={`text-xs font-medium ${isPositiveROI ? 'text-green-600' : 'text-red-600'}`}>ROI</p>
                            <p className={`text-lg font-black ${isPositiveROI ? 'text-green-800' : 'text-red-800'}`}>{kpis.roi.toFixed(1)}%</p>
                            <p className="text-xs mt-0.5">{isPositiveROI ? '✅ Positivo' : '❌ Negativo'}</p>
                        </div>
                        <div className="bg-indigo-50 rounded-xl p-3">
                            <p className="text-xs text-indigo-600 font-medium">Payback</p>
                            <p className="text-lg font-black text-indigo-800">{kpis.paybackDias} dias</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Gráfico */}
            {chartData && chartData.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                    <h3 className="text-base font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <BarChart2 size={18} className="text-purple-600" /> Evolução de Receita e Investimento
                    </h3>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false}
                                    tick={{ fill: '#6B7280', fontSize: 10 }}
                                    tickFormatter={v => { try { const d = new Date(v + 'T12:00:00'); return `${d.getDate()}/${d.getMonth() + 1}`; } catch { return v; } }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 10 }}
                                    tickFormatter={v => `R$${(v / 1000).toFixed(0)}k`} />
                                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    formatter={(v: number, name: string) => [`R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, name === 'investimento' ? 'Investimento' : 'Receita']} />
                                <Legend />
                                <Line type="monotone" dataKey="receita" stroke="#10B981" strokeWidth={2.5} dot={{ r: 4 }} name="Receita" />
                                <Line type="monotone" dataKey="investimento" stroke="#8B5CF6" strokeWidth={2.5} dot={{ r: 4 }} name="Investimento" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {/* AI Insights */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <h3 className="text-base font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Lightbulb size={18} className="text-yellow-500" /> Análise Automática
                </h3>
                {loadingInsights ? (
                    <div className="flex items-center gap-2 text-gray-400">
                        <Loader2 size={16} className="animate-spin" />
                        <span className="text-sm">Gerando insights...</span>
                    </div>
                ) : insights.length === 0 ? (
                    <p className="text-sm text-gray-400">Nenhum dado disponível para análise ainda.</p>
                ) : (
                    <div className="space-y-3">
                        {insights.map((ins, i) => (
                            <div key={i} className="bg-purple-50 rounded-xl px-4 py-3 border border-purple-100">
                                <p className="text-sm text-purple-900 leading-relaxed">{ins}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
