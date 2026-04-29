import { useState, useEffect } from 'react';
import { Target, Users, ShoppingCart, Loader2, ArrowRight } from 'lucide-react';

interface OrigemData {
    origem: string;
    leads: number;
    vendas: number;
    conversao: number;
}

export default function OrigemClientes() {
    const [data, setData] = useState<OrigemData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [leadsRes, contratosRes] = await Promise.all([
                    fetch('/api/leads/lista'),
                    fetch('/api/contratos')
                ]);
                const leads = await leadsRes.json();
                const contratos = await contratosRes.json();

                const origens = ['Instagram', 'Google', 'Rádio', 'Jornal', 'Empresa', 'Indicação', 'Facebook', 'Site', 'Evento', 'Outros'];
                const stats = origens.map(o => {
                    const lCount = leads.filter((l: any) => (l.origem_lead || l.source) === o).length;
                    const vCount = contratos.filter((c: any) => c.origem_lead === o).length;
                    return {
                        origem: o,
                        leads: lCount,
                        vendas: vCount,
                        conversao: lCount > 0 ? (vCount / lCount) * 100 : 0
                    };
                }).sort((a, b) => b.leads - a.leads);

                setData(stats);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    return (
        <div className="min-h-full bg-gray-50 pb-24">
            <div className="bg-purple-900 text-white py-8 px-6 rounded-b-[40px] shadow-lg mb-8">
                <h1 className="text-2xl font-bold">Origem dos Clientes</h1>
                <p className="text-purple-200 text-sm">Desempenho por canal de aquisição</p>
            </div>

            <div className="px-6 space-y-4">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 className="animate-spin text-purple-600 mb-4" size={40} />
                        <p className="text-gray-500">Carregando dados de origem...</p>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-3 gap-3">
                            <div className="bg-white p-4 rounded-[24px] shadow-sm border border-gray-100">
                                <div className="bg-blue-50 w-10 h-10 rounded-xl flex items-center justify-center mb-2">
                                    <Target className="text-blue-600" size={20} />
                                </div>
                                <p className="text-[10px] uppercase font-bold text-gray-400">Total Origens</p>
                                <p className="text-xl font-black text-gray-800">{data.filter(d => d.leads > 0).length}</p>
                            </div>
                            <div className="bg-white p-4 rounded-[24px] shadow-sm border border-gray-100">
                                <div className="bg-purple-50 w-10 h-10 rounded-xl flex items-center justify-center mb-2">
                                    <Users className="text-purple-600" size={20} />
                                </div>
                                <p className="text-[10px] uppercase font-bold text-gray-400">Total Leads</p>
                                <p className="text-xl font-black text-gray-800">{data.reduce((s, r) => s + r.leads, 0)}</p>
                            </div>
                            <div className="bg-white p-4 rounded-[24px] shadow-sm border border-gray-100">
                                <div className="bg-green-50 w-10 h-10 rounded-xl flex items-center justify-center mb-2">
                                    <ShoppingCart className="text-green-600" size={20} />
                                </div>
                                <p className="text-[10px] uppercase font-bold text-gray-400">Total Vendas</p>
                                <p className="text-xl font-black text-gray-800">{data.reduce((s, r) => s + r.vendas, 0)}</p>
                            </div>
                        </div>

                        <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-6 border-b border-gray-50">
                                <h3 className="font-bold text-gray-800 uppercase text-xs tracking-wider">Ranking por Canal</h3>
                            </div>
                            <div className="divide-y divide-gray-50">
                                {data.map((item, i) => (
                                    <div key={i} className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500">
                                                {i + 1}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-800">{item.origem}</p>
                                                <p className="text-[10px] text-gray-400 uppercase font-black">{item.conversao.toFixed(1)}% Conversão</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-6">
                                            <div className="text-center">
                                                <p className="text-xs font-bold text-gray-800">{item.leads}</p>
                                                <p className="text-[10px] text-gray-400 uppercase font-bold">Leads</p>
                                            </div>
                                            <ArrowRight size={16} className="text-gray-200" />
                                            <div className="text-center">
                                                <p className="text-xs font-bold text-green-600">{item.vendas}</p>
                                                <p className="text-[10px] text-gray-400 uppercase font-bold">Vendas</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
