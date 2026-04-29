import { useState } from 'react';
import { 
  Search, Phone, Mail, Clock, User, Filter, MoreVertical, 
  MapPin, Plus, ExternalLink, MessageCircle, ChevronLeft, ChevronRight, X
} from 'lucide-react';

interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
  city: string;
  source: string;
  status: 'Novo' | 'Em contato' | 'Qualificado' | 'Perdido' | 'Proposta';
  date: string;
  responsible: string;
  plan: string;
  notes?: string;
}

const MOCK_LEADS: Lead[] = [
  { id: 1, name: 'Ana Paula Souza', email: 'ana.paula@email.com', phone: '(35) 99999-9999', city: 'Passos / MG', source: 'Google Ads', status: 'Novo', date: '28/04/2026', responsible: 'Carla Mendes', plan: 'Essencial Plus', notes: 'Interessada em plano familiar. Entrou em contato pelo formulário do site.' },
  { id: 2, name: 'João Pedro Lima', email: 'joao.lima@email.com', phone: '(35) 98888-8888', city: 'São Seb. Paraíso / MG', source: 'Instagram', status: 'Em contato', date: '28/04/2026', responsible: 'Lucas Carvalho', plan: 'Essencial' },
  { id: 3, name: 'Mariana Oliveira', email: 'mariana.o@email.com', phone: '(35) 97777-7777', city: 'Itaú de Minas / MG', source: 'Indicação', status: 'Qualificado', date: '27/04/2026', responsible: 'Carla Mendes', plan: 'Plano Plus' },
  { id: 4, name: 'Carlos Eduardo', email: 'carlos.e@email.com', phone: '(35) 96666-6666', city: 'Cássia / MG', source: 'Facebook Ads', status: 'Novo', date: '27/04/2026', responsible: 'Lucas Carvalho', plan: 'Essencial Plus' },
  { id: 5, name: 'Juliana Martins', email: 'juliana.m@email.com', phone: '(35) 95555-5555', city: 'Alpinópolis / MG', source: 'Site / Orgânico', status: 'Em contato', date: '26/04/2026', responsible: 'Carla Mendes', plan: 'Essencial' },
  { id: 6, name: 'Roberto Almeida', email: 'roberto.a@email.com', phone: '(35) 94444-4444', city: 'Piumhi / MG', source: 'Rádio', status: 'Perdido', date: '26/04/2026', responsible: 'Lucas Carvalho', plan: 'Plano Plus' },
  { id: 7, name: 'Fernanda Costa', email: 'fernanda.c@email.com', phone: '(35) 93333-3333', city: 'Passos / MG', source: 'Google Ads', status: 'Qualificado', date: '25/04/2026', responsible: 'Carla Mendes', plan: 'Plano Empresarial' },
  { id: 8, name: 'Ricardo Santos', email: 'ricardo.s@email.com', phone: '(35) 92222-2222', city: 'Itaú de Minas / MG', source: 'Indicação', status: 'Em contato', date: '25/04/2026', responsible: 'Lucas Carvalho', plan: 'Essencial' },
];

export default function Leads() {
  const [selectedLead, setSelectedLead] = useState<Lead | null>(MOCK_LEADS[0]);
  const [searchTerm, setSearchTerm] = useState('');

  const getStatusStyle = (status: Lead['status']) => {
    switch (status) {
      case 'Novo': return 'bg-status-novo text-status-novo-text';
      case 'Em contato': return 'bg-status-contato text-status-contato-text';
      case 'Qualificado': return 'bg-status-qualificado text-status-qualificado-text';
      case 'Perdido': return 'bg-status-perdido text-status-perdido-text';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const getSourceIcon = (source: string) => {
    if (source.includes('Google')) return <div className="w-5 h-5 bg-blue-100 rounded flex items-center justify-center text-[10px] font-bold text-blue-600">G</div>;
    if (source.includes('Instagram')) return <div className="w-5 h-5 bg-pink-100 rounded flex items-center justify-center text-[10px] font-bold text-pink-600">I</div>;
    if (source.includes('Facebook')) return <div className="w-5 h-5 bg-blue-700 rounded flex items-center justify-center text-[10px] font-bold text-white">f</div>;
    return <ExternalLink size={14} className="text-gray-400" />;
  };

  return (
    <div className="flex gap-8 h-full">
      <div className="flex-1 min-w-0 flex flex-col gap-6">
        {/* Header Section */}
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-black text-gray-900">Leads</h2>
            <p className="text-gray-400 font-medium mt-1">Gestão de leads e oportunidades</p>
          </div>
          <button className="bg-uniodonto-vinho hover:bg-uniodonto-vinho-escuro text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 shadow-lg shadow-uniodonto-vinho/20 transition-all hover:scale-105 active:scale-95">
            <Plus size={20} />
            <span>Novo Lead</span>
          </button>
        </div>

        {/* Filters Bar */}
        <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="text-[10px] font-black text-gray-400 uppercase ml-2 mb-1 block">Origem</label>
            <select className="w-full bg-gray-50 border-none rounded-xl px-4 py-2.5 text-sm font-bold outline-none focus:ring-2 focus:ring-uniodonto-vinho/10">
              <option>Todas</option>
            </select>
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="text-[10px] font-black text-gray-400 uppercase ml-2 mb-1 block">Status</label>
            <select className="w-full bg-gray-50 border-none rounded-xl px-4 py-2.5 text-sm font-bold outline-none focus:ring-2 focus:ring-uniodonto-vinho/10">
              <option>Todos</option>
            </select>
          </div>
          <div className="flex-1 min-w-[250px]">
            <label className="text-[10px] font-black text-gray-400 uppercase ml-2 mb-1 block">Data</label>
            <div className="relative">
              <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input type="text" value="01/04/2026 - 28/04/2026" readOnly className="w-full bg-gray-50 border-none rounded-xl pl-11 pr-4 py-2.5 text-sm font-bold outline-none cursor-pointer" />
            </div>
          </div>
          <button className="self-end px-4 py-2.5 text-sm font-bold text-gray-400 hover:text-uniodonto-vinho transition-colors">
            Limpar filtros
          </button>
        </div>

        {/* Table Content */}
        <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden flex-1 flex flex-col">
          <div className="overflow-x-auto flex-1">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-50">
                  <th className="text-left px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">Nome</th>
                  <th className="text-left px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">Origem</th>
                  <th className="text-left px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">Cidade</th>
                  <th className="text-left px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">Data</th>
                  <th className="text-left px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="text-left px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-wider">Responsável</th>
                  <th className="px-6 py-5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {MOCK_LEADS.map((lead) => (
                  <tr 
                    key={lead.id} 
                    className={`hover:bg-gray-50 transition-colors cursor-pointer group ${selectedLead?.id === lead.id ? 'bg-uniodonto-vinho/5' : ''}`}
                    onClick={() => setSelectedLead(lead)}
                  >
                    <td className="px-8 py-4">
                      <span className="font-bold text-gray-700 text-sm">{lead.name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {getSourceIcon(lead.source)}
                        <span className="text-sm font-medium text-gray-600">{lead.source}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-gray-500">{lead.city}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-gray-500">{lead.date}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase ${getStatusStyle(lead.status)}`}>
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-gray-600">{lead.responsible}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 text-gray-300 hover:text-gray-600 transition-colors">
                        <MoreVertical size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-8 py-5 border-t border-gray-50 flex items-center justify-between">
            <span className="text-xs font-bold text-gray-400">Mostrando 1 a 10 de 125 registros</span>
            <div className="flex items-center gap-2">
              <button className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 transition-colors"><ChevronLeft size={18} /></button>
              <button className="w-8 h-8 rounded-xl bg-uniodonto-vinho text-white text-xs font-black">1</button>
              <button className="w-8 h-8 rounded-xl hover:bg-gray-100 text-gray-500 text-xs font-bold">2</button>
              <button className="w-8 h-8 rounded-xl hover:bg-gray-100 text-gray-500 text-xs font-bold">3</button>
              <span className="text-gray-300 font-bold px-1">...</span>
              <button className="w-8 h-8 rounded-xl hover:bg-gray-100 text-gray-500 text-xs font-bold">13</button>
              <button className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 transition-colors"><ChevronRight size={18} /></button>
            </div>
            <select className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-600 outline-none">
              <option>10 por página</option>
            </select>
          </div>
        </div>
      </div>

      {/* Details Sidebar */}
      {selectedLead && (
        <aside className="w-96 bg-white rounded-[32px] shadow-2xl border border-gray-100 flex flex-col animate-in slide-in-from-right-8 duration-500">
          <div className="p-8 border-b border-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-uniodonto-vinho/5 rounded-2xl flex items-center justify-center text-uniodonto-vinho font-black text-lg">
                {selectedLead.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <h3 className="font-black text-gray-900 flex items-center gap-2">
                  {selectedLead.name}
                  <span className="bg-uniodonto-vinho/10 text-uniodonto-vinho text-[9px] font-black px-2 py-0.5 rounded-full uppercase">Novo</span>
                </h3>
                <p className="text-[10px] text-gray-400 font-bold">Lead criado em {selectedLead.date} às 10:23</p>
              </div>
            </div>
            <button onClick={() => setSelectedLead(null)} className="text-gray-300 hover:text-gray-500 transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar">
            {/* Dados do Lead */}
            <section>
              <h4 className="text-xs font-black text-gray-900 uppercase mb-4 tracking-wider">Dados do lead</h4>
              <div className="space-y-4">
                <DetailRow label="Nome completo" value={selectedLead.name} />
                <DetailRow label="E-mail" value={selectedLead.email} />
                <DetailRow 
                  label="Telefone" 
                  value={
                    <div className="flex items-center gap-2">
                      <span>{selectedLead.phone}</span>
                      <MessageCircle size={14} className="text-green-500 fill-green-500/20" />
                    </div>
                  } 
                />
                <DetailRow label="Cidade" value={selectedLead.city} />
                <DetailRow label="Origem" value={selectedLead.source} />
                <DetailRow label="Plano de interesse" value={selectedLead.plan} />
              </div>
            </section>

            {/* Observações */}
            <section>
              <h4 className="text-xs font-black text-gray-900 uppercase mb-3 tracking-wider">Observações</h4>
              <p className="text-sm text-gray-500 font-medium leading-relaxed bg-gray-50 p-4 rounded-2xl border border-gray-100">
                {selectedLead.notes || 'Nenhuma observação adicionada.'}
              </p>
            </section>

            <button className="w-full bg-uniodonto-vinho text-white py-4 rounded-2xl font-black flex items-center justify-center gap-2 shadow-lg shadow-uniodonto-vinho/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
              <Plus size={18} />
              Converter em venda
            </button>

            {/* Histórico */}
            <section>
              <h4 className="text-xs font-black text-gray-900 uppercase mb-6 tracking-wider">Histórico</h4>
              <div className="relative pl-6 space-y-8 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
                <TimelineItem title="Lead criado" date="28/04/2026 às 10:23" description={`Lead criado via formulário do site (${selectedLead.source})`} active />
                <TimelineItem title="Contato realizado" date="28/04/2026 às 11:02" description="Ligação realizada, aguarda retorno." />
                <TimelineItem title="Observação adicionada" date="28/04/2026 às 11:05" description="Cliente solicitou proposta por e-mail." />
              </div>
            </section>
          </div>

          <div className="p-6 border-t border-gray-50">
            <button className="w-full py-3 text-sm font-black text-gray-400 hover:text-uniodonto-vinho transition-colors">
              Ver histórico completo
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}

function DetailRow({ label, value }: { label: string, value: React.ReactNode }) {
  return (
    <div className="flex justify-between items-center py-1">
      <span className="text-[11px] font-bold text-gray-400">{label}</span>
      <span className="text-xs font-black text-gray-700">{value}</span>
    </div>
  );
}

function TimelineItem({ title, date, description, active }: { title: string, date: string, description: string, active?: boolean }) {
  return (
    <div className="relative">
      <div className={`absolute -left-[27px] top-1.5 w-2 h-2 rounded-full border-2 bg-white ${active ? 'border-uniodonto-vinho shadow-[0_0_0_4px_rgba(122,0,60,0.1)]' : 'border-gray-300'}`}></div>
      <div className="flex justify-between items-start">
        <h5 className={`text-xs font-black ${active ? 'text-gray-900' : 'text-gray-500'}`}>{title}</h5>
        <span className="text-[10px] text-gray-300 font-bold">{date}</span>
      </div>
      <p className="text-[11px] text-gray-400 font-medium mt-1">{description}</p>
    </div>
  );
}

