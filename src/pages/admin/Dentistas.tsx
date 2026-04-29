import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X, Check, Stethoscope, Search } from 'lucide-react';

interface Dentista {
    id?: number;
    nome: string;
    cro: string;
    clinica: string;
    endereco: string;
    cidade: string;
    telefone: string;
    whatsapp: string;
    especialidade: string;
    latitude: string;
    longitude: string;
    foto: string;
}

const EMPTY: Dentista = {
    nome: '', cro: '', clinica: '', endereco: '', cidade: '',
    telefone: '', whatsapp: '', especialidade: '', latitude: '', longitude: '', foto: ''
};

export default function AdminDentistas() {
    const [dentistas, setDentistas] = useState<Dentista[]>([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState<Dentista>(EMPTY);
    const [editId, setEditId] = useState<number | null>(null);
    const [saving, setSaving] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

    const fetchDentistas = async () => {
        setLoading(true);
        try {
            const url = query.trim() ? `/api/dentistas?q=${encodeURIComponent(query)}` : '/api/dentistas';
            const res = await fetch(url);
            setDentistas(await res.json());
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const t = setTimeout(fetchDentistas, 300);
        return () => clearTimeout(t);
    }, [query]);

    const openCreate = () => { setForm(EMPTY); setEditId(null); setShowForm(true); };
    const openEdit = (d: Dentista) => {
        setForm({ ...d, latitude: d.latitude?.toString() ?? '', longitude: d.longitude?.toString() ?? '' });
        setEditId(d.id!);
        setShowForm(true);
    };

    const save = async () => {
        if (!form.nome || !form.cro) return;
        setSaving(true);
        try {
            const method = editId ? 'PUT' : 'POST';
            const url = editId ? `/api/dentistas/${editId}` : '/api/dentistas';
            await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...form,
                    latitude: form.latitude ? parseFloat(form.latitude) : null,
                    longitude: form.longitude ? parseFloat(form.longitude) : null,
                }),
            });
            setShowForm(false);
            fetchDentistas();
        } finally {
            setSaving(false);
        }
    };

    const remove = async (id: number) => {
        await fetch(`/api/dentistas/${id}`, { method: 'DELETE' });
        setConfirmDelete(null);
        fetchDentistas();
    };

    const fields: { key: keyof Dentista; label: string; placeholder?: string; half?: boolean }[] = [
        { key: 'nome', label: 'Nome do Dentista *', placeholder: 'Ex: Dr. João Silva' },
        { key: 'cro', label: 'CRO *', placeholder: 'Ex: MG-12345', half: true },
        { key: 'especialidade', label: 'Especialidade', placeholder: 'Ex: Ortodontia', half: true },
        { key: 'clinica', label: 'Clínica / Consultório', placeholder: 'Ex: Clínica Odonto Sorriso' },
        { key: 'endereco', label: 'Endereço', placeholder: 'Ex: Rua Minas Gerais, 200' },
        { key: 'cidade', label: 'Cidade', placeholder: 'Ex: Passos - MG', half: true },
        { key: 'telefone', label: 'Telefone', placeholder: '(35) 3521-0000', half: true },
        { key: 'whatsapp', label: 'WhatsApp', placeholder: '35999990000', half: true },
        { key: 'latitude', label: 'Latitude', placeholder: '-20.7192', half: true },
        { key: 'longitude', label: 'Longitude', placeholder: '-46.6111', half: true },
        { key: 'foto', label: 'URL da Foto (opcional)', placeholder: 'https://...' },
    ];

    return (
        <div className="min-h-full flex flex-col bg-gray-50">
            {/* Header */}
            <div className="bg-uniodonto-primary text-white px-4 pt-8 pb-6 rounded-b-3xl shadow-md">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Stethoscope size={22} />
                        <h1 className="text-xl font-bold">Dentistas</h1>
                    </div>
                    <button
                        id="btn-novo-dentista"
                        onClick={openCreate}
                        className="flex items-center gap-2 bg-white text-uniodonto-primary px-4 py-2 rounded-xl font-semibold text-sm shadow-md hover:bg-gray-50 active:scale-95 transition-all"
                    >
                        <Plus size={16} /> Novo
                    </button>
                </div>
                <div className="relative">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Buscar dentista..."
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 rounded-xl text-gray-800 text-sm bg-white placeholder:text-gray-400 focus:outline-none"
                    />
                </div>
            </div>

            {/* Lista */}
            <div className="flex-1 px-4 py-4 pb-24 space-y-3">
                {loading ? (
                    <div className="flex justify-center py-16">
                        <div className="w-8 h-8 border-4 border-uniodonto-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : dentistas.length === 0 ? (
                    <div className="text-center py-16 text-gray-400">
                        <Stethoscope size={40} className="mx-auto mb-2 opacity-30" />
                        <p className="font-medium">Nenhum dentista cadastrado</p>
                    </div>
                ) : dentistas.map(d => (
                    <div key={d.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-uniodonto-primary truncate">{d.nome}</p>
                            <p className="text-xs text-gray-500">CRO: {d.cro} {d.especialidade ? `· ${d.especialidade}` : ''}</p>
                            {d.clinica && <p className="text-xs text-gray-600 mt-0.5 truncate">{d.clinica}</p>}
                            {d.cidade && <p className="text-xs text-gray-400 truncate">{d.cidade}</p>}
                        </div>
                        <div className="flex gap-2 shrink-0">
                            <button
                                onClick={() => openEdit(d)}
                                className="p-2 rounded-xl bg-purple-50 text-uniodonto-primary hover:bg-purple-100 active:scale-95 transition-all"
                            >
                                <Pencil size={15} />
                            </button>
                            {confirmDelete === d.id ? (
                                <div className="flex gap-1">
                                    <button onClick={() => remove(d.id!)} className="p-2 rounded-xl bg-red-500 text-white active:scale-95">
                                        <Check size={15} />
                                    </button>
                                    <button onClick={() => setConfirmDelete(null)} className="p-2 rounded-xl bg-gray-100 text-gray-500 active:scale-95">
                                        <X size={15} />
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => setConfirmDelete(d.id!)}
                                    className="p-2 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 active:scale-95 transition-all"
                                >
                                    <Trash2 size={15} />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal Formulário */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
                    <div className="bg-white w-full rounded-t-3xl max-h-[92vh] flex flex-col">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                            <h2 className="font-bold text-uniodonto-primary text-lg">
                                {editId ? 'Editar Dentista' : 'Novo Dentista'}
                            </h2>
                            <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-gray-100">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="flex-1 overflow-y-auto px-5 py-4">
                            <div className="grid grid-cols-2 gap-3">
                                {fields.map(f => (
                                    <div key={f.key} className={f.half ? 'col-span-1' : 'col-span-2'}>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">{f.label}</label>
                                        <input
                                            type="text"
                                            value={(form as any)[f.key]}
                                            placeholder={f.placeholder}
                                            onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                                            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-uniodonto-primary"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="px-5 py-4 border-t border-gray-100">
                            <button
                                id="btn-salvar-dentista"
                                onClick={save}
                                disabled={saving || !form.nome || !form.cro}
                                className="w-full bg-uniodonto-primary text-white py-3.5 rounded-2xl font-bold text-base disabled:opacity-50 active:scale-95 transition-all flex items-center justify-center gap-2"
                            >
                                {saving ? (
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                ) : (
                                    <><Check size={18} /> Salvar Dentista</>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
