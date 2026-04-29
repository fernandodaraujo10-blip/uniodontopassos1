import React, { useState } from 'react';
import { 
  CloudUpload, History, Plus, ChevronRight, 
  FileSpreadsheet, TrendingUp, Users, Target, 
  MapPin, DollarSign, CheckCircle2, Info, 
  Download, FileText, Calendar, Upload,
  AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CATEGORIES = [
  { id: 'marketing', title: 'Marketing', desc: 'Investimentos, campanhas, canais, impressões, cliques e custos.', icon: <TrendingUp size={24} />, color: 'bg-uniodonto-vinho' },
  { id: 'leads', title: 'Leads', desc: 'Leads captados por canal, cidade, período e status.', icon: <Users size={24} />, color: 'bg-uniodonto-roxo' },
  { id: 'vendas', title: 'Vendas', desc: 'Vendas realizadas, propostas, negociações e fechamentos.', icon: <Target size={24} />, color: 'bg-uniodonto-lima' },
  { id: 'beneficiarios', title: 'Beneficiários', desc: 'Novos usuários, cancelamentos, planos e cidades.', icon: <Users size={24} />, color: 'bg-uniodonto-pessego' },
  { id: 'nucleos', title: 'Cidades / Núcleos', desc: 'Performance por cidade, leads, vendas e conversão.', icon: <MapPin size={24} />, color: 'bg-uniodonto-ciano' },
  { id: 'investimentos', title: 'Investimentos', desc: 'Investimentos totais, ROI, CAC e distribuição por canal.', icon: <DollarSign size={24} />, color: 'bg-green-500' },
];

const LAST_UPLOADS = [
  { date: '28/04/2026 08:35', category: 'Marketing', period: '01/04/2026 - 28/04/2026', file: 'marketing_abr2026.xlsx', user: 'Diretoria Executiva', status: 'Processado', records: '1.245' },
  { date: '27/04/2026 14:30', category: 'Leads', period: '01/04/2026 - 27/04/2026', file: 'leads_abr2026.csv', user: 'Diretoria Executiva', status: 'Processado', records: '2.850' },
  { date: '26/04/2026 09:15', category: 'Vendas', period: '01/04/2026 - 26/04/2026', file: 'vendas_abr2026.xlsx', user: 'Diretoria Executiva', status: 'Processado', records: '486' },
];

export default function EnvioDados() {
  const [selectedCategory, setSelectedCategory] = useState('marketing');
  const [isUploading, setIsUploading] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
            <span>Envio de Dados</span>
            <ChevronRight size={10} />
            <span className="text-uniodonto-vinho">Novo Envio</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-uniodonto-vinho/10 text-uniodonto-vinho rounded-2xl">
              <CloudUpload size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-black text-gray-800 tracking-tight">Envio de Dados</h1>
              <p className="text-sm text-gray-400 font-medium">Centralize e mantenha os dados do sistema sempre atualizados.</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white border border-gray-100 text-gray-600 font-black text-sm hover:shadow-md transition-all">
            <History size={18} />
            <span>Histórico de envios</span>
          </button>
          <button className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-uniodonto-vinho text-white font-black text-sm shadow-lg shadow-uniodonto-vinho/20 hover:scale-105 active:scale-95 transition-all">
            <Plus size={18} />
            <span>Novo envio de dados</span>
          </button>
        </div>
      </div>

      {/* Banner */}
      <div className="bg-gradient-to-r from-uniodonto-vinho to-uniodonto-vinho-escuro rounded-[32px] p-8 text-white flex items-center justify-between shadow-xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32 group-hover:scale-110 transition-transform duration-700" />
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
            <CloudUpload size={28} />
          </div>
          <div>
            <h2 className="text-xl font-black tracking-tight">Dados atualizados, decisões melhores</h2>
            <p className="text-sm text-white/70 font-medium max-w-xl">Os dados enviados são validados e utilizados para gerar os gráficos, KPIs e relatórios exibidos no dashboard em tempo real.</p>
          </div>
        </div>
        <button className="px-6 py-2.5 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-xl text-xs font-black uppercase tracking-widest transition-all relative z-10 border border-white/10">
          Saiba mais
        </button>
      </div>

      {/* 1. Selection Section */}
      <div className="space-y-6">
        <h3 className="text-lg font-black text-gray-800 tracking-tight flex items-center gap-2">
          1. Selecione o que deseja enviar
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.map((cat) => (
            <div 
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`
                p-5 rounded-[32px] border-2 transition-all cursor-pointer group flex flex-col h-full
                ${selectedCategory === cat.id 
                  ? 'bg-white border-uniodonto-vinho shadow-xl scale-[1.02]' 
                  : 'bg-white border-gray-50 hover:border-uniodonto-vinho/20'}
              `}
            >
              <div className={`w-12 h-12 ${cat.color} text-white rounded-2xl flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                {cat.icon}
              </div>
              <h4 className="text-sm font-black text-gray-800 mb-2">{cat.title}</h4>
              <p className="text-[10px] text-gray-400 font-medium leading-relaxed mb-6 flex-1">
                {cat.desc}
              </p>
              <div className="pt-4 border-t border-gray-50 flex flex-col gap-3">
                <span className="text-[8px] font-black text-gray-300 uppercase tracking-widest text-center">Formato aceito: Excel / CSV</span>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/admin/envio/gerenciar/${cat.id}`);
                  }}
                  className={`
                    w-full py-2.5 rounded-xl flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all
                    ${selectedCategory === cat.id ? 'bg-uniodonto-vinho text-white shadow-md' : 'bg-gray-50 text-gray-400 group-hover:bg-uniodonto-vinho/5 group-hover:text-uniodonto-vinho'}
                  `}
                >
                  <Plus size={14} />
                  Gerenciar Dados
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2 & 3. Upload and Validation Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Upload Column */}
        <div className="lg:col-span-8 bg-white p-8 rounded-[40px] shadow-sm border border-gray-100 space-y-8">
          <h3 className="text-lg font-black text-gray-800 tracking-tight">2. Upload de arquivo</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Drag & Drop Area */}
            <div className="relative group">
              <div className="w-full h-full min-h-[220px] border-2 border-dashed border-gray-100 rounded-[32px] bg-gray-50/50 flex flex-col items-center justify-center p-8 text-center hover:border-uniodonto-vinho/30 hover:bg-white transition-all cursor-pointer">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform">
                  <CloudUpload size={32} className="text-uniodonto-vinho" />
                </div>
                <h5 className="text-sm font-black text-gray-800 mb-2">Clique ou arraste o arquivo para esta área</h5>
                <p className="text-[10px] text-gray-400 font-medium">Formatos aceitos: Excel (.xlsx, .xls), CSV (.csv).<br/>Tamanho máximo: 20MB</p>
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Período dos dados *</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="text" 
                    placeholder="01/04/2026 - 28/04/2026"
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:bg-white focus:ring-4 focus:ring-uniodonto-vinho/5 outline-none transition-all"
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2 ml-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Observações (opcional)</label>
                  <span className="text-[10px] font-bold text-gray-300">0/300</span>
                </div>
                <textarea 
                  rows={4}
                  placeholder="Adicione observações sobre este envio..."
                  className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-medium focus:bg-white focus:ring-4 focus:ring-uniodonto-vinho/5 outline-none transition-all resize-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Validation and Tips Column */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100 h-full">
            <h3 className="text-lg font-black text-gray-800 tracking-tight mb-6">3. Validação e envio</h3>
            
            <div className="space-y-5 mb-8">
              <ValidationItem label="Validação automática dos dados" active />
              <ValidationItem label="Verificação de formato e estrutura" active />
              <ValidationItem label="Checagem de duplicidades" active />
              <ValidationItem label="Consistência de informações" active />
            </div>

            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-100 flex gap-4">
              <CheckCircle2 size={24} className="text-emerald-500 flex-shrink-0" />
              <p className="text-xs font-bold text-emerald-700 leading-relaxed">
                Após o envio, os dados serão validados e aplicados automaticamente ao dashboard.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Final Sections Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Last Uploads Table */}
        <div className="lg:col-span-8 bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-lg font-black text-gray-800 tracking-tight">Últimos envios realizados</h3>
            <button className="text-[10px] font-black text-uniodonto-vinho uppercase tracking-widest flex items-center gap-1 hover:gap-2 transition-all">
              Ver histórico completo
              <ChevronRight size={14} className="rotate-90" />
            </button>
          </div>
          
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[9px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50">
                  <th className="pb-4 px-2">Data do envio</th>
                  <th className="pb-4 px-2">Categoria</th>
                  <th className="pb-4 px-2">Período dos dados</th>
                  <th className="pb-4 px-2">Arquivo</th>
                  <th className="pb-4 px-2">Enviado por</th>
                  <th className="pb-4 px-2">Status</th>
                  <th className="pb-4 px-2">Registros</th>
                  <th className="pb-4 px-2 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="text-[11px] font-bold text-gray-600">
                {LAST_UPLOADS.map((row, i) => (
                  <tr key={i} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-2 text-gray-400">{row.date}</td>
                    <td className="py-4 px-2">
                      <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-tighter ${
                        row.category === 'Marketing' ? 'bg-uniodonto-vinho/10 text-uniodonto-vinho' :
                        row.category === 'Leads' ? 'bg-uniodonto-roxo/10 text-uniodonto-roxo' : 'bg-uniodonto-lima/10 text-uniodonto-lima'
                      }`}>
                        {row.category}
                      </span>
                    </td>
                    <td className="py-4 px-2">{row.period}</td>
                    <td className="py-4 px-2 text-gray-800">{row.file}</td>
                    <td className="py-4 px-2 font-medium">{row.user}</td>
                    <td className="py-4 px-2 text-emerald-500 flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {row.status}
                    </td>
                    <td className="py-4 px-2">{row.records}</td>
                    <td className="py-4 px-2 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-2 text-gray-300 hover:text-uniodonto-vinho transition-colors"><Download size={16} /></button>
                        <button className="p-2 text-gray-300 hover:text-uniodonto-vinho transition-colors"><FileText size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tips and Download Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100 space-y-6">
            <h4 className="text-sm font-black text-gray-800 tracking-tight flex items-center gap-2 uppercase tracking-widest">Dicas importantes</h4>
            <div className="space-y-6">
              <TipItem icon={<FileSpreadsheet size={18} />} title="Use sempre o modelo padrão" text="Baixe os modelos para garantir que os dados estejam no formato correto." />
              <TipItem icon={<AlertCircle size={18} />} title="Revise antes de enviar" text="Verifique se todas as informações estão corretas para evitar inconsistências." />
              <TipItem icon={<TrendingUp size={18} />} title="Envie com frequência" text="Mantenha os dados atualizados para decisões mais precisas." />
            </div>
          </div>

          <div className="bg-blue-50/30 p-8 rounded-[40px] border border-blue-50 space-y-6">
            <div className="flex items-center gap-3">
              <div className="bg-white p-2 rounded-xl text-blue-500 shadow-sm">
                <Info size={18} />
              </div>
              <h4 className="text-sm font-black text-gray-800 tracking-tight">Precisa do modelo?</h4>
            </div>
            <p className="text-xs text-gray-400 font-medium leading-relaxed">
              Baixe os modelos de planilha para cada categoria de dados.
            </p>
            <button className="w-full flex items-center justify-center gap-2 py-4 bg-white border border-blue-100 rounded-2xl text-blue-600 font-black text-sm hover:shadow-lg transition-all">
              <Download size={20} />
              Baixar modelos
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ValidationItem({ label, active }: any) {
  return (
    <div className="flex items-center gap-3">
      <div className={`w-5 h-5 rounded-full flex items-center justify-center ${active ? 'bg-emerald-500 text-white' : 'bg-gray-100 text-gray-300'}`}>
        <CheckCircle2 size={12} />
      </div>
      <span className={`text-xs font-bold ${active ? 'text-gray-700' : 'text-gray-300'}`}>{label}</span>
    </div>
  );
}

function TipItem({ icon, title, text }: any) {
  return (
    <div className="flex gap-4 group">
      <div className="w-10 h-10 bg-gray-50 text-uniodonto-vinho rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <div>
        <h5 className="text-[11px] font-black text-gray-800 mb-1">{title}</h5>
        <p className="text-[10px] text-gray-400 font-medium leading-relaxed">{text}</p>
      </div>
    </div>
  );
}
