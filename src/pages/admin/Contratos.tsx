import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, X, Check, FileText } from 'lucide-react';

const PLANOS = ['Individual Plus', 'Adesão Mais', 'Familiar', 'Empresarial', 'Odonto Flex'];
const ORIGENS = ['Jornal', 'Rádio', 'Google Ads', 'Meta Ads', 'Instagram', 'Facebook', 'Evento', 'Indicação', 'WhatsApp', 'Site', 'App', 'Outros'];

interface Contrato {
    id?: number;
    cliente: string;
    plano: string;
    valor_plano: number | string;
    data_venda: string;
    origem_lead: string;
    tempo_contrato_meses: number | string;
    ativo?: number;
    data_cancelamento?: string;
}

const EMPTY: Contrato = {
    cliente: '', plano: '', valor_plano: '', data_venda: new Date().toISOString().split('T')[0],
    origem_lead: '', tempo_contrato_meses: 12
};

export default function AdminContratos() {
    const [lista, setLista] = useState<Contrato[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState<Contrato>(EMPTY);
    const [editId, setEditId] = useState<number | null>(null);
    const [saving, setSaving] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
    const [confirmCancel, setConfirmCancel] = useState<number | null>(null);

    const fetch_ = useCallback(async () => {
        setLoading(true);
        try {
            const r = await fetch('/api/contratos');
            setLista(await r.json());
        } finally { setLoading(false); }
    }, []);

    useEffect(() => { fetch_(); }, [fetch_]);

    const receitaTotal = lista.reduce((s, c) => s + Number(c.valor_plano) * Number(c.tempo_contrato_meses), 0);

    const save = async () => {
        if (!form.cliente || !form.plano || !form.valor_plano || !form.data_venda) return;
        setSaving(true);
        try {
            const method = editId ? 'PUT' : 'POST';
            const url = editId ? `/api/contratos/${editId}` : '/api/contratos';
            await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
            setShowForm(false); setEditId(null); setForm(EMPTY); fetch_();
        } finally { setSaving(false); }
    };

    const remove = async (id: number) => {
        await fetch(`/api/contratos/${id}`, { method: 'DELETE' });
        setConfirmDelete(null); fetch_();
    };

    const cancelar = async (id: number) => {
        await fetch(`/api/contratos/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ativo: 0,
                data_cancelamento: new Date().toISOString().split('T')[0]
            })
        });
        setConfirmCancel(null);
        fetch_();
    };

    return (
        <div className="min-h-full flex flex-col bg-gray-50">
            {/* Header */}
            <div className="bg-green-800 text-white px-4 pt-8 pb-6 rounded-b-3xl shadow-md">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <FileText size={22} />
                        <h1 className="text-xl font-bold">Contratos / Vendas</h1>
                    </div>
                    <button id="btn-novo-contrato" onClick={() => { setForm(EMPTY); setEditId(null); setShowForm(true); }}
                        className="flex items-center gap-2 bg-white text-green-800 px-3 py-2 rounded-xl font-semibold text-sm shadow-md hover:bg-gray-50 active:scale-95 transition-all">
                        <Plus size={15} /> Nova Venda
                    </button>
                </div>
                {/* Totais */}
                <div className="grid grid-cols-2 gap-3 mt-3">
                    <div className="bg-white/10 rounded-2xl px-4 py-3">
                        <p className="text-xs text-green-200">Contratos</p>
                        <p className="text-2xl font-black">{lista.length}</p>
                    </div>
                    <div className="bg-white/10 rounded-2xl px-4 py-3">
                        <p className="text-xs text-green-200">Receita Estimada</p>
                        <p className="text-lg font-black">R$ {receitaTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                    </div>
                </div>
            </div>

            {/* Lista */}
            <div className="flex-1 px-4 py-4 pb-24 space-y-3">
                {loading ? (
                    <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin" /></div>
                ) : lista.length === 0 ? (
                    <div className="text-center py-16 text-gray-400"><FileText size={40} className="mx-auto mb-2 opacity-30" /><p>Nenhum contrato registrado</p></div>
                ) : lista.map(c => (
                    <div key={c.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-gray-800 truncate">{c.cliente}</p>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                                <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-0.5 rounded-full">{c.plano}</span>
                                <span className="text-xs text-gray-400">{c.data_venda}</span>
                                {c.origem_lead && <span className="text-xs text-gray-400">· {c.origem_lead}</span>}
                            </div>
                            <p className="text-green-700 font-bold mt-1">
                                R$ {Number(c.valor_plano).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                <span className="text-xs text-gray-400 font-normal"> × {c.tempo_contrato_meses} meses</span>
                            </p>
                            <p className="text-xs text-gray-500">
                                Total: R$ {(Number(c.valor_plano) * Number(c.tempo_contrato_meses)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                            {c.ativo !== 0 && (
                                confirmCancel === c.id ? (
                                    <div className="flex gap-1">
                                        <button onClick={() => cancelar(c.id!)} className="px-2 py-1 rounded-xl bg-orange-500 text-white text-[10px] font-bold">Confirmar</button>
                                        <button onClick={() => setConfirmCancel(null)} className="p-2 rounded-xl bg-gray-100 text-gray-500"><X size={14} /></button>
                                    </div>
                                ) : (
                                    <button onClick={() => setConfirmCancel(c.id!)}
                                        className="px-2 py-1 rounded-xl bg-orange-50 text-orange-600 hover:bg-orange-100 text-[10px] font-bold active:scale-95 transition-all">Cancelar</button>
                                )
                            )}
                            <button onClick={() => { setForm({ ...c }); setEditId(c.id!); setShowForm(true); }}
                                className="p-2 rounded-xl bg-green-50 text-green-700 hover:bg-green-100 active:scale-95 transition-all"><Pencil size={14} /></button>
                            {confirmDelete === c.id ? (
                                <div className="flex gap-1">
                                    <button onClick={() => remove(c.id!)} className="p-2 rounded-xl bg-red-500 text-white"><Check size={14} /></button>
                                    <button onClick={() => setConfirmDelete(null)} className="p-2 rounded-xl bg-gray-100 text-gray-500"><X size={14} /></button>
                                </div>
                            ) : (
                                <button onClick={() => setConfirmDelete(c.id!)} className="p-2 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 active:scale-95 transition-all"><Trash2 size={14} /></button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
                    <div className="bg-white w-full rounded-t-3xl max-h-[92vh] flex flex-col">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                            <h2 className="font-bold text-green-800 text-lg">{editId ? 'Editar' : 'Nova'} Venda</h2>
                            <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-gray-100"><X size={20} /></button>
                        </div>
                        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                            {[
                                { key: 'cliente', label: 'Nome do Cliente *', placeholder: 'Ex: João Silva', type: 'text' },
                            ].map(f => (
                                <div key={f.key}>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">{f.label}</label>
                                    <input type={f.type} value={(form as any)[f.key]} placeholder={f.placeholder}
                                        onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                                </div>
                            ))}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">Plano *</label>
                                    <select value={form.plano} onChange={e => setForm(p => ({ ...p, plano: e.target.value }))}
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                                        <option value="">Selecione...</option>
                                        {PLANOS.map(p => <option key={p} value={p}>{p}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">Valor (R$) *</label>
                                    <input type="number" step="0.01" min="0" value={form.valor_plano}
                                        onChange={e => setForm(p => ({ ...p, valor_plano: e.target.value }))} placeholder="49,90"
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">Data da Venda *</label>
                                    <input type="date" value={form.data_venda} onChange={e => setForm(p => ({ ...p, data_venda: e.target.value }))}
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">Meses de Contrato</label>
                                    <input type="number" min="1" value={form.tempo_contrato_meses}
                                        onChange={e => setForm(p => ({ ...p, tempo_contrato_meses: e.target.value }))}
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1">Origem do Lead</label>
                                <select value={form.origem_lead} onChange={e => setForm(p => ({ ...p, origem_lead: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                                    <option value="">Selecione...</option>
                                    {ORIGENS.map(o => <option key={o} value={o}>{o}</option>)}
                                </select>
                            </div>
                        </div>
                        <div className="px-5 py-4 border-t border-gray-100">
                            <button id="btn-salvar-contrato" onClick={save}
                                disabled={saving || !form.cliente || !form.plano || !form.valor_plano || !form.data_venda}
                                className="w-full bg-green-700 text-white py-3.5 rounded-2xl font-bold disabled:opacity-50 active:scale-95 transition-all flex items-center justify-center gap-2">
                                {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Check size={18} /> Registrar Venda</>}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
