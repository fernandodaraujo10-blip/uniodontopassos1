import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, X, Check, UserX, AlertCircle } from 'lucide-react';

const PLANOS = ['Individual Plus', 'Adesão Mais', 'Familiar', 'Empresarial', 'Odonto Flex'];
const CANAIS = ['Jornal', 'Rádio', 'Google Ads', 'Meta Ads', 'Instagram', 'Facebook', 'Evento', 'Indicação', 'WhatsApp', 'Site', 'App', 'Outros'];
const MOTIVOS = ['Preço', 'Mudança de cidade', 'Insatisfação', 'Desemprego', 'Mudou de plano', 'Outros'];

interface Cancelamento {
    id?: number;
    cliente: string;
    plano: string;
    canal_origem: string;
    data_cancelamento: string;
    motivo: string;
    valor_plano: number | string;
    meses_permanencia: number | string;
}

const EMPTY: Cancelamento = {
    cliente: '', 
    plano: '', 
    canal_origem: '', 
    data_cancelamento: new Date().toISOString().split('T')[0],
    motivo: '',
    valor_plano: '',
    meses_permanencia: ''
};

export default function Cancelamentos() {
    const [lista, setLista] = useState<Cancelamento[]>([]);
    const [stats, setStats] = useState({ totalMes: 0, churnRate: 0 });
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState<Cancelamento>(EMPTY);
    const [saving, setSaving] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

    const fetch_ = useCallback(async () => {
        setLoading(true);
        try {
            const r = await fetch('/api/cancelamentos');
            const data = await r.json();
            setLista(data.lista || []);
            setStats(data.stats || { totalMes: 0, churnRate: 0 });
        } finally { setLoading(false); }
    }, []);

    useEffect(() => { fetch_(); }, [fetch_]);

    const save = async () => {
        if (!form.cliente || !form.plano || !form.data_cancelamento) return;
        setSaving(true);
        try {
            await fetch('/api/cancelamentos', { 
                method: 'POST', 
                headers: { 'Content-Type': 'application/json' }, 
                body: JSON.stringify(form) 
            });
            setShowForm(false); setForm(EMPTY); fetch_();
        } finally { setSaving(false); }
    };

    const remove = async (id: number) => {
        await fetch(`/api/cancelamentos/${id}`, { method: 'DELETE' });
        setConfirmDelete(null); fetch_();
    };

    return (
        <div className="min-h-full flex flex-col bg-gray-50">
            {/* Header - Estilo Roxo/Vinho (UniOdonto) */}
            <div className="bg-uniodonto-vinho text-white px-4 pt-8 pb-6 rounded-b-[40px] shadow-lg">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-2 rounded-xl">
                            <UserX size={24} />
                        </div>
                        <h1 className="text-2xl font-black tracking-tight">Cancelamentos</h1>
                    </div>
                    <button onClick={() => { setForm(EMPTY); setShowForm(true); }}
                        className="flex items-center gap-2 bg-white text-uniodonto-vinho px-4 py-2.5 rounded-2xl font-bold text-sm shadow-xl hover:bg-gray-50 active:scale-95 transition-all">
                        <Plus size={18} /> Registrar
                    </button>
                </div>
                
                {/* KPIs no Header */}
                <div className="grid grid-cols-2 gap-4 mt-2">
                    <div className="bg-white/10 backdrop-blur-md rounded-3xl p-4 border border-white/10">
                        <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest mb-1">Mês Atual</p>
                        <p className="text-3xl font-black">{stats.totalMes}</p>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md rounded-3xl p-4 border border-white/10">
                        <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest mb-1">Taxa de Churn</p>
                        <p className="text-3xl font-black">{stats.churnRate}%</p>
                    </div>
                </div>
            </div>

            {/* Lista de Cancelamentos */}
            <div className="flex-1 px-4 py-6 pb-24 space-y-4">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-3">
                        <div className="w-10 h-10 border-4 border-uniodonto-vinho border-t-transparent rounded-full animate-spin" />
                        <p className="text-gray-400 font-bold text-sm">Carregando...</p>
                    </div>
                ) : lista.length === 0 ? (
                    <div className="text-center py-20 text-gray-300">
                        <UserX size={60} className="mx-auto mb-4 opacity-10" />
                        <p className="font-bold">Nenhum cancelamento registrado</p>
                    </div>
                ) : lista.map(c => (
                    <div key={c.id} className="bg-white rounded-3xl shadow-sm border border-gray-100 p-5 flex items-start justify-between gap-4 hover:shadow-md transition-shadow">
                        <div className="flex-1 min-w-0">
                            <p className="font-black text-gray-800 text-lg truncate">{c.cliente}</p>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                                <span className="bg-uniodonto-vinho/10 text-uniodonto-vinho text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-wider">{c.plano}</span>
                                <span className="text-xs text-gray-400 font-bold tracking-tight">{c.data_cancelamento}</span>
                                {c.canal_origem && <span className="text-xs text-gray-400 font-medium">· {c.canal_origem}</span>}
                            </div>
                            
                            <div className="mt-3 flex items-center gap-3">
                                {c.motivo && (
                                    <div className="flex items-center gap-1.5 text-orange-600 bg-orange-50 px-2.5 py-1 rounded-xl">
                                        <AlertCircle size={12} />
                                        <span className="text-[10px] font-bold">{c.motivo}</span>
                                    </div>
                                )}
                                <span className="text-[10px] font-bold text-gray-500 bg-gray-50 px-2.5 py-1 rounded-xl">
                                    {c.meses_permanencia} meses de permanência
                                </span>
                            </div>
                        </div>
                        
                        <div className="flex flex-col gap-2 shrink-0">
                            {confirmDelete === c.id ? (
                                <div className="flex flex-col gap-2">
                                    <button onClick={() => remove(c.id!)} className="p-3 rounded-2xl bg-red-600 text-white shadow-lg shadow-red-200 animate-in zoom-in"><Check size={18} /></button>
                                    <button onClick={() => setConfirmDelete(null)} className="p-3 rounded-2xl bg-gray-100 text-gray-500"><X size={18} /></button>
                                </div>
                            ) : (
                                <button onClick={() => setConfirmDelete(c.id!)} 
                                    className="p-3 rounded-2xl bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-all active:scale-95 shadow-sm">
                                    <Trash2 size={18} />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal Bottom-Sheet */}
            {showForm && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end">
                    <div className="bg-white w-full rounded-t-[40px] max-h-[92vh] flex flex-col animate-in slide-in-from-bottom duration-300">
                        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mt-4 mb-2" />
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
                            <h2 className="font-black text-uniodonto-vinho text-xl">Registrar Cancelamento</h2>
                            <button onClick={() => setShowForm(false)} className="p-2 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors"><X size={20} /></button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Nome do Cliente *</label>
                                <input type="text" value={form.cliente} placeholder="Digite o nome completo"
                                    onChange={e => setForm(p => ({ ...p, cliente: e.target.value }))}
                                    className="w-full border border-gray-100 bg-gray-50 rounded-2xl px-4 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-uniodonto-vinho/20 transition-all" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Plano *</label>
                                    <select value={form.plano} onChange={e => setForm(p => ({ ...p, plano: e.target.value }))}
                                        className="w-full border border-gray-100 bg-gray-50 rounded-2xl px-4 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-uniodonto-vinho/20 transition-all appearance-none">
                                        <option value="">Selecione...</option>
                                        {PLANOS.map(p => <option key={p} value={p}>{p}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Canal de Origem</label>
                                    <select value={form.canal_origem} onChange={e => setForm(p => ({ ...p, canal_origem: e.target.value }))}
                                        className="w-full border border-gray-100 bg-gray-50 rounded-2xl px-4 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-uniodonto-vinho/20 transition-all appearance-none">
                                        <option value="">Selecione...</option>
                                        {CANAIS.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Data Cancelamento *</label>
                                    <input type="date" value={form.data_cancelamento} onChange={e => setForm(p => ({ ...p, data_cancelamento: e.target.value }))}
                                        className="w-full border border-gray-100 bg-gray-50 rounded-2xl px-4 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-uniodonto-vinho/20 transition-all" />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Motivo</label>
                                    <select value={form.motivo} onChange={e => setForm(p => ({ ...p, motivo: e.target.value }))}
                                        className="w-full border border-gray-100 bg-gray-50 rounded-2xl px-4 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-uniodonto-vinho/20 transition-all appearance-none">
                                        <option value="">Selecione...</option>
                                        {MOTIVOS.map(m => <option key={m} value={m}>{m}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Meses de Permanência</label>
                                    <input type="number" min="0" value={form.meses_permanencia} placeholder="0"
                                        onChange={e => setForm(p => ({ ...p, meses_permanencia: e.target.value }))}
                                        className="w-full border border-gray-100 bg-gray-50 rounded-2xl px-4 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-uniodonto-vinho/20 transition-all" />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Valor do Plano (R$)</label>
                                    <input type="number" step="0.01" min="0" value={form.valor_plano} placeholder="0,00"
                                        onChange={e => setForm(p => ({ ...p, valor_plano: e.target.value }))}
                                        className="w-full border border-gray-100 bg-gray-50 rounded-2xl px-4 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-uniodonto-vinho/20 transition-all" />
                                </div>
                            </div>
                        </div>

                        <div className="px-6 py-6 border-t border-gray-50">
                            <button onClick={save}
                                disabled={saving || !form.cliente || !form.plano || !form.data_cancelamento}
                                className="w-full bg-uniodonto-vinho text-white py-4 rounded-[20px] font-black shadow-xl shadow-uniodonto-vinho/20 disabled:opacity-50 active:scale-95 transition-all flex items-center justify-center gap-2">
                                {saving ? <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" /> : <><Check size={20} /> Salvar Registro</>}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
