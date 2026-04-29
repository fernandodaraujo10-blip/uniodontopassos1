import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Plus, Edit2, Trash2, Search, 
  Filter, Download, ChevronLeft, ChevronRight,
  TrendingUp, Users, Target, MapPin, DollarSign,
  Save, X, CheckCircle2, AlertCircle
} from 'lucide-react';

const CATEGORIES: any = {
  marketing: { title: 'Marketing', icon: <TrendingUp size={24} />, color: 'bg-uniodonto-vinho', api: '/api/investimentos', fields: [
    { name: 'data', label: 'Data', type: 'date' },
    { name: 'canal', label: 'Canal', type: 'text' },
    { name: 'campanha', label: 'Campanha', type: 'text' },
    { name: 'valor_investido', label: 'Valor Investido', type: 'number', prefix: 'R$' },
    { name: 'descricao', label: 'Descrição', type: 'text' },
  ]},
  leads: { title: 'Leads', icon: <Users size={24} />, color: 'bg-uniodonto-roxo', api: '/api/leads/lista', fields: [
    { name: 'name', label: 'Nome', type: 'text' },
    { name: 'email', label: 'E-mail', type: 'email' },
    { name: 'phone', label: 'Telefone', type: 'text' },
    { name: 'plan_interest', label: 'Plano', type: 'text' },
    { name: 'source', label: 'Origem', type: 'text' },
    { name: 'status_lead', label: 'Status', type: 'select', options: ['Novo', 'Qualificado', 'Convertido', 'Perdido'] },
    { name: 'cidade', label: 'Cidade', type: 'text' },
  ]},
  vendas: { title: 'Vendas', icon: <Target size={24} />, color: 'bg-uniodonto-lima', api: '/api/contratos', fields: [
    { name: 'cliente', label: 'Cliente', type: 'text' },
    { name: 'plano', label: 'Plano', type: 'text' },
    { name: 'valor_plano', label: 'Valor', type: 'number', prefix: 'R$' },
    { name: 'data_venda', label: 'Data Venda', type: 'date' },
    { name: 'origem_lead', label: 'Origem', type: 'text' },
    { name: 'cidade', label: 'Cidade', type: 'text' },
    { name: 'status', label: 'Status', type: 'select', options: ['Ativo', 'Cancelado', 'Em análise'] },
  ]},
  nucleos: { title: 'Cidades / Núcleos', icon: <MapPin size={24} />, color: 'bg-uniodonto-ciano', api: '/api/nucleos', fields: [
    { name: 'cidade', label: 'Cidade', type: 'text' },
    { name: 'responsavel', label: 'Responsável', type: 'text' },
    { name: 'populacao', label: 'População', type: 'number' },
    { name: 'investimento_mensal', label: 'Investimento Mensal', type: 'number', prefix: 'R$' },
    { name: 'status', label: 'Status', type: 'select', options: ['ativo', 'plena', 'lancamento', 'planejamento'] },
    { name: 'observacoes', label: 'Observações', type: 'text' },
  ]},
};

export default function GerenciarDados() {
  const { category } = useParams();
  const navigate = useNavigate();
  const config = CATEGORIES[category || 'marketing'];

  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<any>({});
  const [message, setMessage] = useState<{type: 'success'|'error', text: string} | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(config.api);
      const d = await res.json();
      setData(Array.isArray(d) ? d : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [category]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `${config.api.replace('/lista', '')}/${editingId}` : config.api.replace('/lista', '/novo').replace('/api/leads/lista', '/api/leads/novo');

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setMessage({ type: 'success', text: editingId ? 'Registro atualizado!' : 'Registro criado!' });
        setIsModalOpen(false);
        setEditingId(null);
        setFormData({});
        fetchData();
      } else {
        setMessage({ type: 'error', text: 'Erro ao salvar dados.' });
      }
    } catch (e) {
      setMessage({ type: 'error', text: 'Erro de conexão.' });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este registro?')) return;
    try {
      const res = await fetch(`${config.api.replace('/lista', '')}/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setMessage({ type: 'success', text: 'Registro excluído!' });
        fetchData();
      }
    } catch (e) {
      setMessage({ type: 'error', text: 'Erro ao excluir.' });
    }
  };

  const openEdit = (item: any) => {
    setEditingId(item.id);
    setFormData(item);
    setIsModalOpen(true);
  };

  const filteredData = data.filter(item => 
    Object.values(item).some(val => 
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  if (!config) return <div className="p-10 text-center font-black">Categoria não encontrada.</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate('/admin/envio-dados')}
            className="p-3 bg-white border border-gray-100 rounded-2xl text-gray-400 hover:text-uniodonto-vinho hover:shadow-lg transition-all"
          >
            <ArrowLeft size={24} />
          </button>
          <div>
            <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
              <span>Envio de Dados</span>
              <ChevronRight size={10} />
              <span className="text-uniodonto-vinho">Gerenciar {config.title}</span>
            </div>
            <div className="flex items-center gap-4">
              <div className={`p-3 ${config.color} text-white rounded-2xl shadow-lg`}>
                {config.icon}
              </div>
              <div>
                <h1 className="text-3xl font-black text-gray-800 tracking-tight">Gerenciar {config.title}</h1>
                <p className="text-sm text-gray-400 font-medium">Edite, insira ou remova registros de {config.title.toLowerCase()}.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 pr-4 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-uniodonto-vinho/5 outline-none transition-all w-64"
            />
          </div>
          <button 
            onClick={() => { setEditingId(null); setFormData({}); setIsModalOpen(true); }}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-uniodonto-vinho text-white font-black text-sm shadow-lg shadow-uniodonto-vinho/20 hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={18} />
            <span>Adicionar Novo</span>
          </button>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-2xl flex items-center gap-3 animate-in slide-in-from-top-2 duration-300 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
          {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span className="text-sm font-bold">{message.text}</span>
          <button onClick={() => setMessage(null)} className="ml-auto opacity-50 hover:opacity-100"><X size={16} /></button>
        </div>
      )}

      {/* Table Section */}
      <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50/50">
                {config.fields.map((f: any) => (
                  <th key={f.name} className="px-8 py-5 border-b border-gray-50">{f.label}</th>
                ))}
                <th className="px-8 py-5 border-b border-gray-50 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="text-xs font-bold text-gray-600">
              {loading ? (
                <tr>
                  <td colSpan={config.fields.length + 1} className="py-20 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-uniodonto-vinho mx-auto"></div>
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={config.fields.length + 1} className="py-20 text-center text-gray-400">
                    Nenhum registro encontrado.
                  </td>
                </tr>
              ) : filteredData.map((item) => (
                <tr key={item.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors group">
                  {config.fields.map((f: any) => (
                    <td key={f.name} className="px-8 py-5">
                      {f.prefix && <span className="text-gray-400 mr-1">{f.prefix}</span>}
                      <span className={f.name === 'name' || f.name === 'cliente' || f.name === 'cidade' ? 'text-gray-900 font-black' : ''}>
                        {f.type === 'date' && item[f.name] ? new Date(item[f.name]).toLocaleDateString('pt-BR') : item[f.name]}
                      </span>
                    </td>
                  ))}
                  <td className="px-8 py-5 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => openEdit(item)}
                        className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className={`p-8 ${config.color} text-white flex justify-between items-center`}>
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl">
                  {editingId ? <Edit2 size={24} /> : <Plus size={24} />}
                </div>
                <div>
                  <h3 className="text-xl font-black">{editingId ? 'Editar' : 'Novo'} {config.title}</h3>
                  <p className="text-sm text-white/70 font-medium">Preencha os campos abaixo corretamente.</p>
                </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-all">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {config.fields.map((f: any) => (
                  <div key={f.name}>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">{f.label}</label>
                    {f.type === 'select' ? (
                      <select 
                        required
                        value={formData[f.name] || ''}
                        onChange={(e) => setFormData({ ...formData, [f.name]: e.target.value })}
                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:bg-white focus:ring-4 focus:ring-uniodonto-vinho/5 outline-none transition-all"
                      >
                        <option value="">Selecione...</option>
                        {f.options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                    ) : (
                      <div className="relative">
                        {f.prefix && <span className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 font-black text-sm">{f.prefix}</span>}
                        <input 
                          type={f.type}
                          required
                          value={formData[f.name] || ''}
                          onChange={(e) => setFormData({ ...formData, [f.name]: e.target.value })}
                          className={`w-full ${f.prefix ? 'pl-12' : 'px-5'} py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:bg-white focus:ring-4 focus:ring-uniodonto-vinho/5 outline-none transition-all`}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-gray-500 font-black text-sm hover:bg-gray-100 transition-all"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-4 bg-uniodonto-vinho text-white rounded-2xl font-black text-sm shadow-xl shadow-uniodonto-vinho/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  <Save size={20} />
                  Salvar Registro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
