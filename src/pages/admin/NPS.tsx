import React, { useState, useEffect } from 'react';
import { 
  Star, TrendingUp, Users, MessageSquare, 
  Send, ChevronRight, Info, Award, 
  ThumbsUp, ThumbsDown, UserCheck, RefreshCw, Loader2 
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, LineChart, Line, Cell
} from 'recharts';

export default function NPS() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    
    // Estado para o formulário manual
    const [manualForm, setManualForm] = useState({
        publico: 'beneficiario',
        nota: 5,
        comentario: ''
    });

    const fetchData = async () => {
        try {
            const res = await fetch('/api/admin/nps-stats');
            const json = await res.json();
            setData(json);
        } catch (error) {
            console.error('Erro ao buscar NPS:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSaveManual = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await fetch('/api/nps', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(manualForm)
            });
            setManualForm({ ...manualForm, comentario: '' });
            fetchData();
        } catch (error) {
            alert('Erro ao salvar resposta');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                <Loader2 className="animate-spin text-uniodonto-vinho" size={48} />
                <p className="text-gray-500 font-bold">Carregando indicadores de satisfação...</p>
            </div>
        );
    }

    const getStatusBadge = (media: number) => {
        if (media >= 4.5) return { label: 'Excelente', color: 'bg-green-100 text-green-700' };
        if (media >= 3.5) return { label: 'Bom', color: 'bg-blue-100 text-blue-700' };
        if (media >= 2.5) return { label: 'Regular', color: 'bg-yellow-100 text-yellow-700' };
        return { label: 'Crítico', color: 'bg-red-100 text-red-700' };
    };

    const statusB = getStatusBadge(data?.beneficiarios?.mediaMes || 0);

    return (
        <div className="space-y-6 pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                        <span>Admin</span>
                        <ChevronRight size={10} />
                        <span className="text-uniodonto-vinho">NPS & Satisfação</span>
                    </div>
                    <h1 className="text-3xl font-black text-gray-800 tracking-tight">Voz do Cliente</h1>
                    <p className="text-sm text-gray-400 font-medium italic">Monitoramento contínuo de satisfação e indicação</p>
                </div>
                <button 
                    onClick={() => { setLoading(true); fetchData(); }}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-white border border-gray-100 text-gray-500 font-bold text-sm hover:shadow-md transition-all active:scale-95"
                >
                    <RefreshCw size={18} />
                    <span>Sincronizar</span>
                </button>
            </div>

            {/* SEÇÃO 1: BENEFICIÁRIOS */}
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
                <div className="flex items-center gap-3 mb-8">
                    <div className="bg-purple-100 p-3 rounded-2xl text-purple-600">
                        <Users size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-gray-800">Satisfação dos Beneficiários</h2>
                        <p className="text-xs text-gray-400 font-medium uppercase tracking-widest">Escala 1 a 5 estrelas</p>
                    </div>
                    <div className={`ml-auto px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${statusB.color}`}>
                        {statusB.label}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Resumo */}
                    <div className="lg:col-span-3 space-y-6">
                        <div className="bg-gray-50 p-6 rounded-[32px] text-center group hover:bg-purple-50 transition-colors">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Média do Mês</p>
                            <div className="flex items-center justify-center gap-2 mb-1">
                                <span className="text-5xl font-black text-gray-800">{(data?.beneficiarios?.mediaMes || 0).toFixed(1)}</span>
                                <Star size={24} className="fill-yellow-400 text-yellow-400" />
                            </div>
                            <p className="text-xs text-gray-400 font-bold">{data?.beneficiarios?.totalRespostas} respostas</p>
                        </div>
                    </div>

                    {/* Distribuição */}
                    <div className="lg:col-span-4">
                        <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6 ml-1">Distribuição de Notas</h3>
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data?.beneficiarios?.distribuicao || []} layout="vertical" margin={{ left: -30 }}>
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="nota" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 700 }} />
                                    <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={12}>
                                        {data?.beneficiarios?.distribuicao?.map((entry: any, index: number) => (
                                            <Cell key={index} fill={entry.nota >= 4 ? '#a60069' : '#cbd5e1'} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Evolução */}
                    <div className="lg:col-span-5">
                        <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6 ml-1">Linha de Tendência (6 meses)</h3>
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={data?.beneficiarios?.evolucao || []}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="mes" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                                    <YAxis domain={[1, 5]} hide />
                                    <Tooltip />
                                    <Line type="monotone" dataKey="media" stroke="#a60069" strokeWidth={3} dot={{ r: 4, fill: '#a60069' }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>

            {/* SEÇÃO 2: COOPERADOS (NPS 0-10) */}
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
                <div className="flex items-center gap-3 mb-8">
                    <div className="bg-uniodonto-ciano/20 p-3 rounded-2xl text-uniodonto-primary">
                        <Award size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-gray-800">NPS Cooperados & Dentistas</h2>
                        <p className="text-xs text-gray-400 font-medium uppercase tracking-widest">Escala 0 a 10 "Indicaria a Uniodonto?"</p>
                    </div>
                    <div className="ml-auto text-[10px] text-gray-300 font-bold uppercase italic">
                        NPS = % Promotores − % Detratores
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Score NPS */}
                    <div className="lg:col-span-4 flex flex-col justify-center items-center bg-gray-50 rounded-[32px] p-8 border border-gray-100">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Score NPS</p>
                        <div className={`text-7xl font-black mb-4 ${
                            data?.cooperados?.npsScore >= 70 ? 'text-green-500' : 
                            data?.cooperados?.npsScore >= 50 ? 'text-yellow-500' : 'text-red-500'
                        }`}>
                            {data?.cooperados?.npsScore}
                        </div>
                        <div className="flex gap-4 w-full">
                            <div className="flex-1 text-center">
                                <p className="text-[10px] font-black text-green-500 uppercase">Promotores</p>
                                <p className="text-lg font-black">{data?.cooperados?.promotores}%</p>
                            </div>
                            <div className="flex-1 text-center border-x border-gray-200 px-2">
                                <p className="text-[10px] font-black text-gray-400 uppercase">Neutros</p>
                                <p className="text-lg font-black">{data?.cooperados?.neutros}%</p>
                            </div>
                            <div className="flex-1 text-center">
                                <p className="text-[10px] font-black text-red-500 uppercase">Detratores</p>
                                <p className="text-lg font-black">{data?.cooperados?.detratores}%</p>
                            </div>
                        </div>
                    </div>

                    {/* Evolução NPS */}
                    <div className="lg:col-span-8">
                        <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6 ml-1">Evolução do NPS</h3>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data?.cooperados?.evolucao || []}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="mes" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                                    <YAxis hide domain={[-100, 100]} />
                                    <Tooltip />
                                    <Bar dataKey="nps" radius={[6, 6, 0, 0]} barSize={40}>
                                        {data?.cooperados?.evolucao?.map((entry: any, index: number) => (
                                            <Cell key={index} fill={entry.nps >= 50 ? '#4ade80' : entry.nps >= 0 ? '#fbbf24' : '#f87171'} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* SEÇÃO 3: COMENTÁRIOS RECENTES */}
                <div className="lg:col-span-8 bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-8">
                        <MessageSquare className="text-uniodonto-vinho" size={20} />
                        <h2 className="text-xl font-black text-gray-800 tracking-tight">Comentários Recentes</h2>
                    </div>
                    <div className="space-y-4">
                        {data?.comentariosRecentes?.length === 0 ? (
                            <p className="text-center py-8 text-gray-400 font-medium italic">Nenhum comentário registrado ainda.</p>
                        ) : (
                            data?.comentariosRecentes?.map((c: any, i: number) => (
                                <div key={i} className="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex gap-4 items-start group hover:bg-white hover:shadow-md transition-all">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-black text-lg ${
                                        (c.publico === 'beneficiario' && c.nota >= 4) || (c.publico === 'cooperado' && c.nota >= 9) ? 'bg-green-100 text-green-600' :
                                        (c.publico === 'beneficiario' && c.nota <= 2) || (c.publico === 'cooperado' && c.nota <= 6) ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500'
                                    }`}>
                                        {c.nota}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-[10px] font-black text-uniodonto-vinho uppercase tracking-widest">{c.publico}</span>
                                            <span className="text-[10px] text-gray-400 font-bold">{new Date(c.data_resposta).toLocaleDateString('pt-BR')}</span>
                                        </div>
                                        <p className="text-sm text-gray-600 font-medium leading-relaxed italic">"{c.comentario}"</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* SEÇÃO 4: REGISTRO MANUAL */}
                <div className="lg:col-span-4 bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-8">
                        <Send className="text-uniodonto-primary" size={20} />
                        <h2 className="text-xl font-black text-gray-800 tracking-tight">Registrar Resposta</h2>
                    </div>
                    <form onSubmit={handleSaveManual} className="space-y-6">
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Público Respondente</label>
                            <div className="flex p-1 bg-gray-50 rounded-2xl">
                                <button 
                                    type="button"
                                    onClick={() => setManualForm({ ...manualForm, publico: 'beneficiario', nota: 5 })}
                                    className={`flex-1 py-3 rounded-xl text-xs font-black transition-all ${manualForm.publico === 'beneficiario' ? 'bg-white shadow-sm text-uniodonto-vinho' : 'text-gray-400'}`}
                                >
                                    Beneficiário
                                </button>
                                <button 
                                    type="button"
                                    onClick={() => setManualForm({ ...manualForm, publico: 'cooperado', nota: 10 })}
                                    className={`flex-1 py-3 rounded-xl text-xs font-black transition-all ${manualForm.publico === 'cooperado' ? 'bg-white shadow-sm text-uniodonto-vinho' : 'text-gray-400'}`}
                                >
                                    Cooperado
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">
                                Nota ({manualForm.publico === 'beneficiario' ? '1 a 5' : '0 a 10'})
                            </label>
                            <input 
                                type="range" 
                                min={manualForm.publico === 'beneficiario' ? 1 : 0} 
                                max={manualForm.publico === 'beneficiario' ? 5 : 10} 
                                value={manualForm.nota}
                                onChange={(e) => setManualForm({ ...manualForm, nota: parseInt(e.target.value) })}
                                className="w-full accent-uniodonto-vinho"
                            />
                            <div className="flex justify-between mt-1 px-1">
                                <span className="text-[10px] font-bold text-gray-400">{manualForm.publico === 'beneficiario' ? '1' : '0'}</span>
                                <span className="text-lg font-black text-uniodonto-vinho">{manualForm.nota}</span>
                                <span className="text-[10px] font-bold text-gray-400">{manualForm.publico === 'beneficiario' ? '5' : '10'}</span>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Comentário (opcional)</label>
                            <textarea 
                                value={manualForm.comentario}
                                onChange={(e) => setManualForm({ ...manualForm, comentario: e.target.value })}
                                className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium focus:ring-2 focus:ring-uniodonto-vinho/10 outline-none h-32 no-scrollbar"
                                placeholder="Descreva o feedback..."
                            />
                        </div>

                        <button 
                            type="submit"
                            disabled={saving}
                            className="w-full bg-uniodonto-vinho text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-uniodonto-vinho/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {saving ? <Loader2 className="animate-spin" size={16} /> : <><RefreshCw size={16} /> Salvar Resposta</>}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
