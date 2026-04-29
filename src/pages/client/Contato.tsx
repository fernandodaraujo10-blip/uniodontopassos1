import { Phone, Mail, MapPin, MessageCircle, Clock, AlertTriangle, Info } from 'lucide-react';

export default function Contato() {
  return (
    <div className="min-h-full bg-white pb-24">
      <div className="bg-uniodonto-primary text-white py-8 px-6 rounded-b-3xl shadow-md mb-6">
        <h1 className="text-2xl font-bold mb-2">Fale Conosco</h1>
        <p className="text-purple-200 text-sm">Estamos aqui para ajudar você a cuidar do seu sorriso.</p>
      </div>

      <div className="px-4 space-y-4">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <MessageCircle className="text-uniodonto-primary" size={20} /> Atendimento via WhatsApp
          </h2>
          <div className="space-y-3">
            <a href="https://wa.me/5535999751037" target="_blank" rel="noreferrer" className="w-full bg-[#25D366] text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 shadow-md hover:opacity-90 transition-colors">
              WhatsApp - Passos
            </a>
            <a href="https://api.whatsapp.com/send?phone=5535998258811" target="_blank" rel="noreferrer" className="w-full bg-[#25D366] text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 shadow-md hover:opacity-90 transition-colors">
              WhatsApp - Itaú de Minas
            </a>
          </div>
        </div>

        <div className="bg-red-50 rounded-2xl p-6 shadow-sm border border-red-100">
          <h2 className="text-lg font-bold text-red-800 mb-4 flex items-center gap-2">
            <AlertTriangle className="text-red-600" size={20} /> Urgência 24h
          </h2>
          <div className="space-y-2">
            <p className="text-red-700 font-semibold">Passos: <span className="font-normal">(35) 99981-2443</span></p>
            <p className="text-red-700 font-semibold">S.S. Paraíso: <span className="font-normal">(35) 99975-5566</span></p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-6">
          <h2 className="text-lg font-bold text-gray-800 border-b pb-2">Canais Oficiais</h2>
          
          <div className="flex items-start gap-4">
            <div className="bg-uniodonto-bg p-3 rounded-xl text-uniodonto-primary">
              <Phone size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Telefone Central</h3>
              <p className="text-uniodonto-neutral">(35) 3521-1370</p>
              <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                <Clock size={12} /> Horário Comercial
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="bg-uniodonto-bg p-3 rounded-xl text-uniodonto-primary">
              <Mail size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">E-mail</h3>
              <p className="text-uniodonto-neutral">gerencia@uniodontopassos.com.br</p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="bg-uniodonto-bg p-3 rounded-xl text-uniodonto-primary">
              <MapPin size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Sede Administrativa</h3>
              <p className="text-uniodonto-neutral text-sm leading-relaxed">
                Rua Bonsucesso, 472 – São Francisco<br />
                Passos/MG - CEP: 37902-000
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-2xl p-6 shadow-sm border border-gray-200 text-sm text-uniodonto-neutral">
          <h2 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
            <Info size={16} className="text-uniodonto-primary" /> Informações Legais
          </h2>
          <p><strong>Responsável Técnico:</strong> Dr. Élcio Beraldo C. Lemos (CRO/MG: 14.132)</p>
          <p><strong>Registro ANS:</strong> nº 419729</p>
          <p><strong>CNPJ:</strong> 02.768.410/0001-02</p>
        </div>
      </div>
    </div>
  );
}
