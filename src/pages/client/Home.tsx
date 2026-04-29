import { Shield, Smile, Star, Heart, Activity, Award, CheckCircle, Users, Clock, User, MessageCircle, Lock, FileText, MapPin, Instagram } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-full flex flex-col bg-white overflow-y-auto pb-24">
      {/* Header / Top Logo */}
      <div className="bg-uniodonto-primary text-white py-6 flex flex-col items-center justify-center rounded-b-3xl shadow-md z-10">
        {/* Logo */}
        <div className="w-16 h-16 flex items-center justify-center mb-2">
          <img src="/logo.png" alt="Logo Uniodonto" className="w-16 h-16 object-contain drop-shadow" />
        </div>
        <h1 className="text-xl font-bold">Uniodonto <span className="text-uniodonto-highlight">Passos</span></h1>
        <div className="mt-2 text-xs text-center px-4">
          <p>📞 (35) 3521-1370</p>
          <p>📱 WhatsApp: (35) 9 9975-1037</p>
        </div>
      </div>

      {/* Hero Section */}
      <div className="px-4 py-8 text-center flex-shrink-0 bg-uniodonto-bg mx-4 mt-4 rounded-3xl shadow-sm">
        <h2 className="text-2xl font-bold text-uniodonto-primary mb-2">
          Seu sorriso merece <span className="text-yellow-500">o melhor plano!</span>
        </h2>
        <p className="text-uniodonto-neutral text-sm mb-6">
          A maior rede de cooperativas odontológicas do mundo.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate('/cliente/simular?tipo=individual')}
            className="bg-uniodonto-highlight text-white px-6 py-4 rounded-xl font-bold shadow-lg hover:opacity-90 active:scale-95 transition-all w-full sm:w-auto"
          >
            PARA VOCÊ
          </button>
          <button
            onClick={() => navigate('/cliente/simular?tipo=empresarial')}
            className="bg-uniodonto-highlight text-white px-6 py-4 rounded-xl font-bold shadow-lg hover:opacity-90 active:scale-95 transition-all w-full sm:w-auto"
          >
            PARA SUA EMPRESA
          </button>
        </div>

        <button
          onClick={() => navigate('/cliente/indicar')}
          className="mt-4 flex items-center justify-center gap-2 w-full bg-green-50 text-green-700 py-3 rounded-xl font-black text-xs uppercase tracking-widest border border-green-100 hover:bg-green-100 transition-all"
        >
          <Users size={16} /> Indicar um amigo
        </button>
      </div>

      {/* Seção Beneficiário */}
      <div className="px-4 mt-8">
        <h3 className="text-xl font-bold text-uniodonto-primary mb-4 border-b pb-2">Beneficiário</h3>
        <div className="grid grid-cols-2 gap-3">
          <button className="bg-uniodonto-secondary text-white p-4 rounded-xl flex flex-col items-center justify-center gap-2 shadow-sm hover:opacity-90">
            <User size={24} />
            <span className="text-xs font-semibold text-center">PORTAL DO BENEFICIÁRIO</span>
          </button>
          <button className="bg-uniodonto-secondary text-white p-4 rounded-xl flex flex-col items-center justify-center gap-2 shadow-sm hover:opacity-90">
            <MessageCircle size={24} />
            <span className="text-xs font-semibold text-center">OUVIDORIA</span>
          </button>
          <button className="bg-uniodonto-secondary text-white p-4 rounded-xl flex flex-col items-center justify-center gap-2 shadow-sm hover:opacity-90">
            <FileText size={24} />
            <span className="text-xs font-semibold text-center">ROL DE COBERTURA</span>
          </button>
          <button className="bg-uniodonto-secondary text-white p-4 rounded-xl flex flex-col items-center justify-center gap-2 shadow-sm hover:opacity-90">
            <Lock size={24} />
            <span className="text-xs font-semibold text-center">PORTAL DA EMPRESA</span>
          </button>
        </div>
      </div>

      {/* Seção Cooperado */}
      <div className="px-4 mt-8">
        <h3 className="text-xl font-bold text-uniodonto-primary mb-4 border-b pb-2">Cooperado</h3>
        <div className="grid grid-cols-2 gap-3">
          <button className="bg-uniodonto-secondary text-white p-4 rounded-xl flex flex-col items-center justify-center gap-2 shadow-sm hover:opacity-90">
            <CheckCircle size={24} />
            <span className="text-xs font-semibold text-center">APROVAÇÃO ONLINE</span>
          </button>
          <button className="bg-uniodonto-secondary text-white p-4 rounded-xl flex flex-col items-center justify-center gap-2 shadow-sm hover:opacity-90">
            <Star size={24} />
            <span className="text-xs font-semibold text-center">DIFERENCIAIS DO COOPERATIVISMO</span>
          </button>
        </div>
      </div>

      {/* Encontre um Dentista */}
      <div className="px-4 mt-8">
        <div className="bg-uniodonto-blue rounded-3xl p-6 text-center shadow-md text-white">
          <MapPin size={32} className="mx-auto mb-3" />
          <h3 className="text-lg font-bold mb-2">
            Há sempre um <span className="text-uniodonto-primary bg-white px-2 py-1 rounded-md inline-block mt-1">Dentista Uniodonto</span> perto de você!
          </h3>
          <button
            onClick={() => navigate('/cliente/dentistas')}
            className="mt-4 bg-uniodonto-primary text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:opacity-90 w-full active:scale-95 transition-all"
          >
            ENCONTRE UM DENTISTA
          </button>
        </div>
      </div>

      {/* Redes Sociais */}
      <div className="px-4 mt-8 mb-8 text-center">
        <h3 className="text-lg font-bold text-uniodonto-primary mb-4">Siga-nos no Instagram</h3>
        <button
          onClick={() => window.open('https://www.instagram.com/uniodontopassosmg/', '_blank')}
          className="bg-uniodonto-blue text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:opacity-90 inline-flex items-center gap-2 active:scale-95 transition-all"
        >
          <Instagram size={20} /> Siga no Instagram
        </button>
      </div>

      {/* Footer Fixo */}
      <div className="text-center py-4 text-[10px] text-uniodonto-neutral border-t border-gray-100 bg-gray-50 flex-shrink-0">
        Aplicativo desenvolvido pela FerTaise Tech
      </div>
    </div>
  );
}
