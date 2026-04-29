import React, { useEffect, useState } from 'react';
import { 
  AlertCircle, TrendingDown, EyeOff, Clock, 
  Star, Target, Trophy, ChevronRight, CheckCircle2,
  RefreshCcw, ExternalLink
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Alerta {
  id: string;
  tipo: 'critico' | 'atencao' | 'moderado' | 'positivo';
  icone: string;
  titulo: string;
  mensagem: string;
  link?: string;
  valor?: string | number;
}

interface AlertasData {
  alertas: Alerta[];
  totalCriticos: number;
  totalAtencao: number;
  totalModerado: number;
  totalPositivo: number;
}

const IconMap: Record<string, React.ReactNode> = {
  'trending-down': <TrendingDown size={24} />,
  'alert-circle': <AlertCircle size={24} />,
  'eye-off': <EyeOff size={24} />,
  'clock': <Clock size={24} />,
  'star': <Star size={24} />,
  'target': <Target size={24} />,
  'trophy': <Trophy size={24} />,
};

const ColorMap = {
  critico: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-100', iconBg: 'bg-red-500', shadow: 'shadow-red-200' },
  atencao: { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200', iconBg: 'bg-yellow-500', shadow: 'shadow-yellow-200' },
  moderado: { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-100', iconBg: 'bg-orange-500', shadow: 'shadow-orange-200' },
  positivo: { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-100', iconBg: 'bg-green-500', shadow: 'shadow-green-200' },
};

export default function Alertas() {
  const [data, setData] = useState<AlertasData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const navigate = useNavigate();

  const fetchAlertas = () => {
    setLoading(true);
    fetch('/api/admin/alertas')
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLastUpdate(new Date());
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchAlertas();
    const interval = setInterval(fetchAlertas, 5 * 60 * 1000); // 5 minutes
    return () => clearInterval(interval);
  }, []);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-uniodonto-vinho"></div>
      </div>
    );
  }

  const sortedAlertas = (data?.alertas || []).sort((a, b) => {
    const priority = { critico: 0, atencao: 1, moderado: 2, positivo: 3 };
    return priority[a.tipo] - priority[b.tipo];
  });

  return (
    <div className="flex flex-col gap-10 h-full pb-20">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tight">Central de Alertas Inteligentes</h2>
          <p className="text-gray-400 font-medium mt-2 flex items-center gap-2">
            Monitoramento em tempo real da saúde da cooperativa 
            <span className="inline-flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
              <RefreshCcw size={10} className={loading ? 'animate-spin' : ''} />
              Atualizado às {lastUpdate.toLocaleTimeString()}
            </span>
          </p>
        </div>
        
        <div className="flex gap-4">
          <BadgeCounter count={data?.totalCriticos || 0} label="Críticos" color="bg-red-500" />
          <BadgeCounter count={data?.totalAtencao || 0} label="Atenção" color="bg-yellow-500" />
          <BadgeCounter count={data?.totalModerado || 0} label="Moderados" color="bg-orange-500" />
          <BadgeCounter count={data?.totalPositivo || 0} label="Positivos" color="bg-green-500" />
        </div>
      </div>

      {/* Main List */}
      <div className="space-y-6">
        {sortedAlertas.length === 0 ? (
          <div className="bg-white rounded-[40px] p-20 border border-gray-100 shadow-sm flex flex-col items-center justify-center text-center">
            <div className="w-24 h-24 bg-green-50 text-green-500 rounded-full flex items-center justify-center mb-6">
              <CheckCircle2 size={64} />
            </div>
            <h3 className="text-2xl font-black text-gray-900">Tudo sob controle</h3>
            <p className="text-gray-400 font-medium max-w-sm mt-2">Nenhum alerta crítico ou de atenção detectado no momento. A operação segue as metas estabelecidas.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {sortedAlertas.map((alerta) => (
              <AlertaCard key={alerta.id} alerta={alerta} navigate={navigate} />
            ))}
          </div>
        )}
      </div>

      <footer className="mt-auto pt-10 border-t border-gray-100 text-center">
        <p className="text-xs text-gray-300 font-bold uppercase tracking-widest italic">
          Os alertas são calculados dinamicamente baseados nos KPIs de marketing, vendas e satisfação.
        </p>
      </footer>
    </div>
  );
}

function BadgeCounter({ count, label, color }: { count: number, label: string, color: string }) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl px-5 py-3 shadow-sm flex items-center gap-3">
      <div className={`w-3 h-3 rounded-full ${color} ${count > 0 ? 'animate-pulse' : 'opacity-30'}`}></div>
      <div className="flex flex-col">
        <span className="text-xs font-black text-gray-400 uppercase tracking-tighter">{label}</span>
        <span className="text-xl font-black text-gray-900 leading-none">{count}</span>
      </div>
    </div>
  );
}

function AlertaCard({ alerta, navigate }: { alerta: Alerta, navigate: any }) {
  const colors = ColorMap[alerta.tipo];

  return (
    <div className={`group bg-white rounded-[32px] border-2 ${colors.border} p-1 shadow-sm hover:shadow-xl hover:${colors.shadow}/30 transition-all duration-300`}>
      <div className={`flex items-center gap-6 p-6 rounded-[28px] ${colors.bg}/40 transition-colors`}>
        {/* Icon */}
        <div className={`w-16 h-16 ${colors.iconBg} text-white rounded-2xl flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform`}>
          {IconMap[alerta.icone] || <AlertCircle size={24} />}
        </div>

        {/* Content */}
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
             <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${colors.bg} ${colors.text} border border-current opacity-70`}>
               {alerta.tipo}
             </span>
             <h4 className="text-lg font-black text-gray-800">{alerta.titulo}</h4>
          </div>
          <p className="text-gray-500 font-medium leading-relaxed">{alerta.mensagem}</p>
          <p className="text-[10px] text-gray-300 font-bold uppercase tracking-widest mt-2">Calculado agora</p>
        </div>

        {/* Value Display */}
        {alerta.valor && (
          <div className="px-8 border-r border-gray-100 flex flex-col items-center justify-center">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Valor</span>
            <span className={`text-3xl font-black ${colors.text}`}>{alerta.valor}</span>
          </div>
        )}

        {/* Action */}
        <div className="pl-6">
          <button 
            onClick={() => alerta.link && navigate(alerta.link)}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl bg-white border-2 border-gray-100 font-black text-xs text-gray-600 hover:border-gray-300 hover:bg-gray-50 transition-all shadow-sm`}
          >
            Ver detalhes <ExternalLink size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
