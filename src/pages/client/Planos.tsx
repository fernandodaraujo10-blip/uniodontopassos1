import { Shield, Star, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import CRMNotice from '../../components/CRMNotice';

export default function Planos() {
  const navigate = useNavigate();

  const planos = [
    {
      id: 'individual',
      nome: 'Plano Individual Plus',
      ans: '474.041/15-6',
      icon: <Shield size={32} className="text-uniodonto-primary" />,
      preco: 'R$ 49,90',
      beneficios: ['Cobertura ROL exigida pela ANS', 'Endodontia, periodontia, cirurgia', 'Prevenção e dentística', 'Abrangência: Passos, Itaú de Minas e S.S. Paraíso'],
      destaque: false,
    },
    {
      id: 'empresarial',
      nome: 'Plano Adesão Mais',
      ans: '474.040/15-8',
      icon: <Star size={32} className="text-uniodonto-primary" />,
      preco: 'R$ 29,90',
      beneficios: ['Mínimo de 3 pessoas', 'Cobertura ROL exigida pela ANS', 'Endodontia, periodontia, cirurgia', 'Adaptação conforme tamanho do negócio'],
      destaque: true,
    },
  ];

  return (
    <div className="min-h-full bg-white pb-24">
      <div className="bg-uniodonto-primary text-white py-8 px-6 rounded-b-3xl shadow-md">
        <h1 className="text-2xl font-bold mb-2">Nossos Planos</h1>
        <p className="text-purple-200 text-sm">Escolha a melhor opção para você ou sua empresa.</p>
      </div>

      <div className="px-4 -mt-6 space-y-4">
        {planos.map((plano) => (
          <div
            key={plano.id}
            className={`bg-white rounded-2xl p-6 shadow-lg border-2 ${plano.destaque ? 'border-uniodonto-highlight' : 'border-gray-100'}`}
          >
            {plano.destaque && (
              <div className="bg-uniodonto-highlight text-white text-xs font-bold uppercase tracking-wider py-1 px-3 rounded-full inline-block mb-4">
                Para Empresas
              </div>
            )}
            <div className="flex items-center gap-4 mb-2">
              <div className="bg-uniodonto-bg p-3 rounded-xl">
                {plano.icon}
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">{plano.nome}</h2>
                <p className="text-2xl font-black text-uniodonto-primary">{plano.preco}<span className="text-sm text-gray-400 font-normal">/{plano.id === 'empresarial' ? 'vida' : 'mês'}</span></p>
              </div>
            </div>

            <p className="text-xs text-uniodonto-neutral mb-4">Registro ANS: {plano.ans}</p>

            <ul className="space-y-2 mb-6">
              {plano.beneficios.map((ben, i) => (
                <li key={i} className="flex items-start gap-2 text-gray-600 text-sm">
                  <Check size={16} className="text-green-500 shrink-0 mt-0.5" />
                  <span>{ben}</span>
                </li>
              ))}
            </ul>

            <CRMNotice />

            <button
              onClick={() => navigate(`/cliente/simular?tipo=${plano.id}`)}
              className={`w-full py-3 rounded-xl font-semibold transition-colors mt-2 ${plano.destaque
                ? 'bg-uniodonto-highlight text-white hover:opacity-90'
                : 'bg-uniodonto-primary text-white hover:opacity-90'
                }`}
            >
              Ver Condições
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
