import { useState, useEffect, useCallback } from 'react';
import { Search, MapPin, Phone, MessageCircle, ChevronLeft, Star, Stethoscope } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Dentista {
    id: number;
    nome: string;
    cro: string;
    clinica: string;
    endereco: string;
    cidade: string;
    telefone: string;
    whatsapp: string;
    especialidade: string;
    latitude: number | null;
    longitude: number | null;
}

export default function BuscarDentista() {
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const [dentistas, setDentistas] = useState<Dentista[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchDentistas = useCallback(async (q: string) => {
        setLoading(true);
        try {
            const url = q.trim() ? `/api/dentistas?q=${encodeURIComponent(q)}` : '/api/dentistas';
            const res = await fetch(url);
            const data = await res.json();
            setDentistas(data);
        } catch {
            setDentistas([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => fetchDentistas(query), 300);
        return () => clearTimeout(timer);
    }, [query, fetchDentistas]);

    const openMap = (endereco: string, cidade: string) => {
        const q = encodeURIComponent(`${endereco}, ${cidade}`);
        window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, '_blank');
    };

    const callPhone = (tel: string) => {
        window.location.href = `tel:${tel.replace(/\D/g, '')}`;
    };

    const openWhatsApp = (num: string) => {
        const n = num.replace(/\D/g, '');
        window.open(`https://wa.me/55${n}`, '_blank');
    };

    return (
        <div className="min-h-full flex flex-col bg-white">
            {/* Header */}
            <div className="bg-uniodonto-primary text-white px-4 pt-6 pb-8 rounded-b-3xl shadow-lg">
                <div className="flex items-center gap-3 mb-5">
                    <button
                        onClick={() => navigate('/cliente')}
                        className="p-2 rounded-full bg-white/20 hover:bg-white/30 active:scale-95 transition-all"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold">Buscar Dentista</h1>
                        <p className="text-white/70 text-xs">Rede credenciada Uniodonto</p>
                    </div>
                </div>

                {/* Campo de busca */}
                <div className="relative">
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-uniodonto-primary" />
                    <input
                        id="busca-dentista"
                        type="text"
                        placeholder="🔍 Buscar dentista, clínica, especialidade ou cidade..."
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        className="w-full pl-11 pr-4 py-3.5 rounded-2xl text-gray-800 text-sm bg-white shadow-md placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-uniodonto-highlight"
                    />
                </div>
            </div>

            {/* Conteúdo */}
            <div className="flex-1 px-4 py-4 pb-24 space-y-4">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                        <div className="w-10 h-10 border-4 border-uniodonto-primary border-t-transparent rounded-full animate-spin mb-3" />
                        <p className="text-sm">Buscando dentistas...</p>
                    </div>
                ) : dentistas.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                        <Stethoscope size={48} className="mb-3 opacity-30" />
                        <p className="font-semibold text-gray-500">Nenhum dentista encontrado</p>
                        <p className="text-xs mt-1">Tente outro nome ou especialidade</p>
                    </div>
                ) : (
                    <>
                        <p className="text-xs text-gray-500 font-medium px-1">
                            {dentistas.length} dentista{dentistas.length !== 1 ? 's' : ''} encontrado{dentistas.length !== 1 ? 's' : ''}
                        </p>
                        {dentistas.map(d => (
                            <div
                                key={d.id}
                                className="bg-white rounded-3xl shadow-md border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow"
                            >
                                {/* Card Header */}
                                <div className="bg-gradient-to-r from-uniodonto-primary to-[#7a1653] px-5 py-4 text-white">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <h3 className="font-bold text-base leading-tight">{d.nome}</h3>
                                            <p className="text-white/70 text-xs mt-0.5">CRO: {d.cro}</p>
                                        </div>
                                        <div className="bg-white/20 rounded-xl px-3 py-1 ml-3">
                                            <Star size={12} className="inline mr-1 text-yellow-300" />
                                            <span className="text-xs font-semibold">Credenciado</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Card Body */}
                                <div className="px-5 py-4 space-y-2">
                                    {d.clinica && (
                                        <p className="text-sm font-semibold text-uniodonto-primary">{d.clinica}</p>
                                    )}

                                    {d.especialidade && (
                                        <div className="inline-flex items-center gap-1.5 bg-purple-50 text-uniodonto-primary px-3 py-1 rounded-full text-xs font-semibold">
                                            <Stethoscope size={12} />
                                            {d.especialidade}
                                        </div>
                                    )}

                                    {d.endereco && (
                                        <div className="flex items-start gap-2 text-sm text-gray-600">
                                            <MapPin size={14} className="mt-0.5 shrink-0 text-uniodonto-highlight" />
                                            <span>{d.endereco}{d.cidade ? `, ${d.cidade}` : ''}</span>
                                        </div>
                                    )}

                                    {d.telefone && (
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <Phone size={14} className="shrink-0 text-uniodonto-highlight" />
                                            <span>{d.telefone}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Card Actions */}
                                <div className="px-4 pb-4 grid grid-cols-3 gap-2">
                                    <button
                                        onClick={() => openMap(d.endereco, d.cidade)}
                                        className="flex flex-col items-center gap-1 bg-blue-50 text-blue-700 py-2.5 rounded-2xl text-xs font-semibold hover:bg-blue-100 active:scale-95 transition-all"
                                    >
                                        <MapPin size={16} />
                                        Ver no Mapa
                                    </button>
                                    <button
                                        onClick={() => callPhone(d.telefone)}
                                        className="flex flex-col items-center gap-1 bg-purple-50 text-uniodonto-primary py-2.5 rounded-2xl text-xs font-semibold hover:bg-purple-100 active:scale-95 transition-all"
                                    >
                                        <Phone size={16} />
                                        Ligar
                                    </button>
                                    <button
                                        onClick={() => openWhatsApp(d.whatsapp || d.telefone)}
                                        className="flex flex-col items-center gap-1 bg-green-50 text-green-700 py-2.5 rounded-2xl text-xs font-semibold hover:bg-green-100 active:scale-95 transition-all"
                                    >
                                        <MessageCircle size={16} />
                                        WhatsApp
                                    </button>
                                </div>
                            </div>
                        ))}
                    </>
                )}
            </div>
        </div>
    );
}
