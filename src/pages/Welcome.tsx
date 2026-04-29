import { useNavigate } from 'react-router-dom';
import { User, ShieldCheck } from 'lucide-react';

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-uniodonto-primary to-[#7a1653] flex flex-col items-center justify-center p-6 text-white">
      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-md">
        {/* Logo */}
        <div className="mb-8">
          <img
            src="/logo.png"
            alt="Logo Uniodonto Passos"
            className="w-40 h-40 object-contain drop-shadow-xl"
          />
        </div>

        <h1 className="text-3xl font-bold mb-2 text-center">Uniodonto Passos</h1>
        <p className="text-uniodonto-secondary text-center mb-12">Selecione o seu perfil de acesso para continuar.</p>

        <div className="w-full space-y-4">
          <button
            onClick={() => navigate('/cliente')}
            className="w-full bg-white text-uniodonto-primary py-4 px-6 rounded-2xl font-semibold text-lg flex items-center justify-between shadow-lg hover:bg-gray-50 transition-colors active:scale-95"
          >
            <div className="flex items-center gap-3">
              <div className="bg-uniodonto-bg p-2 rounded-full">
                <User className="text-uniodonto-primary" size={24} />
              </div>
              <span>Sou Cliente</span>
            </div>
            <span className="text-uniodonto-secondary">→</span>
          </button>

          <button
            onClick={() => navigate('/admin')}
            className="w-full bg-[#8a195e] text-white py-4 px-6 rounded-2xl font-semibold text-lg flex items-center justify-between shadow-lg border border-[#7a1653] hover:bg-[#7a1653] transition-colors active:scale-95"
          >
            <div className="flex items-center gap-3">
              <div className="bg-[#7a1653] p-2 rounded-full">
                <ShieldCheck className="text-uniodonto-secondary" size={24} />
              </div>
              <span>Área Administrativa</span>
            </div>
            <span className="text-uniodonto-secondary">→</span>
          </button>
        </div>
      </div>

      <div className="mt-auto pt-8 text-xs text-uniodonto-secondary opacity-80">
        Aplicativo desenvolvido pela FerTaise Tech
      </div>
    </div>
  );
}
