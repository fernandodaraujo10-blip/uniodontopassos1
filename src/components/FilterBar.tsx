import { useState } from 'react';
import { Search, Filter as FilterIcon, Calendar } from 'lucide-react';

export interface FilterValues {
    plano: string;
    regiao: string;
    status: string;
    dataInicio: string;
    dataFim: string;
    origem: string;
}

interface FilterBarProps {
    onFilterChange: (filters: FilterValues) => void;
}

export default function FilterBar({ onFilterChange }: FilterBarProps) {
    const [filters, setFilters] = useState<FilterValues>({
        plano: '',
        regiao: '',
        status: '',
        dataInicio: '',
        dataFim: '',
        origem: ''
    });

    const [isExpanded, setIsExpanded] = useState(false);

    const handleFilterChange = (key: keyof FilterValues, value: string) => {
        const newFilters = { ...filters, [key]: value };
        setFilters(newFilters);
    };

    const applyFilters = () => {
        onFilterChange(filters);
    };

    return (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 w-full">
            <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                    <FilterIcon size={18} className="text-purple-600" /> Filtros Avançados
                </h3>
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="text-sm text-purple-600 font-medium hover:text-purple-800"
                >
                    {isExpanded ? 'Ocultar Filtros' : 'Mostrar Filtros'}
                </button>
            </div>

            {isExpanded && (
                <div className="flex flex-wrap gap-4 mt-4 animate-in fade-in duration-200">
                    {/* Filtro Plano */}
                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-xs text-gray-500 mb-1">Plano de Interesse</label>
                        <select
                            className="w-full p-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                            value={filters.plano}
                            onChange={(e) => handleFilterChange('plano', e.target.value)}
                        >
                            <option value="">Todos os Planos</option>
                            <option value="individual-plus">Individual Plus</option>
                            <option value="adesao-mais">Adesão Mais</option>
                            <option value="familiar">Familiar</option>
                        </select>
                    </div>

                    {/* Filtro Região */}
                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-xs text-gray-500 mb-1">Região</label>
                        <select
                            className="w-full p-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                            value={filters.regiao}
                            onChange={(e) => handleFilterChange('regiao', e.target.value)}
                        >
                            <option value="">Todas as Regiões</option>
                            <option value="passos">Passos</option>
                            <option value="itau-minas">Itaú de Minas</option>
                            <option value="ss-paraiso">SS Paraíso</option>
                        </select>
                    </div>

                    {/* Filtro Status */}
                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-xs text-gray-500 mb-1">Status</label>
                        <select
                            className="w-full p-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                            value={filters.status}
                            onChange={(e) => handleFilterChange('status', e.target.value)}
                        >
                            <option value="">Todos os Status</option>
                            <option value="novo">Novo</option>
                            <option value="contactado">Contactado</option>
                            <option value="qualificado">Qualificado</option>
                            <option value="convertido">Convertido</option>
                            <option value="perdido">Perdido</option>
                        </select>
                    </div>

                    {/* Filtro Origem */}
                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-xs text-gray-500 mb-1">Origem</label>
                        <select
                            className="w-full p-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                            value={filters.origem}
                            onChange={(e) => handleFilterChange('origem', e.target.value)}
                        >
                            <option value="">Todas as Origens</option>
                            <option value="app">App Mobile</option>
                            <option value="whatsapp">WhatsApp</option>
                            <option value="website">Website</option>
                            <option value="indicacao">Indicação</option>
                        </select>
                    </div>

                    {/* Date Range - De */}
                    <div className="flex-1 min-w-[150px]">
                        <label className="block text-xs text-gray-500 mb-1">Data Início</label>
                        <input
                            type="date"
                            className="w-full p-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                            value={filters.dataInicio}
                            onChange={(e) => handleFilterChange('dataInicio', e.target.value)}
                        />
                    </div>

                    {/* Date Range - Até */}
                    <div className="flex-1 min-w-[150px]">
                        <label className="block text-xs text-gray-500 mb-1">Data Fim</label>
                        <input
                            type="date"
                            className="w-full p-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                            value={filters.dataFim}
                            onChange={(e) => handleFilterChange('dataFim', e.target.value)}
                        />
                    </div>

                    <div className="w-full flex justify-end mt-2">
                        <button
                            onClick={applyFilters}
                            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg font-medium transition-colors text-sm"
                        >
                            Aplicar Filtros
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
