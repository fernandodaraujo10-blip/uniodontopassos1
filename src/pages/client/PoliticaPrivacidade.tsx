import { Shield, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function PoliticaPrivacidade() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gray-50 pb-24">
            <div className="bg-uniodonto-primary text-white py-8 px-6 rounded-b-3xl shadow-md flex items-center gap-4">
                <button onClick={() => navigate(-1)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h1 className="text-2xl font-bold mb-1">Política de Privacidade</h1>
                    <p className="text-purple-200 text-sm">Transparência e proteção dos seus dados</p>
                </div>
            </div>

            <div className="px-6 py-8 space-y-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start gap-4">
                    <Shield className="text-uniodonto-primary shrink-0" size={32} />
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 mb-2">Proteção de Dados (LGPD)</h2>
                        <p className="text-gray-600 text-sm leading-relaxed mb-4">
                            A Uniodonto respeita a sua privacidade. Garantimos o sigilo de todas as informações que você nos fornece.
                            Todos os dados captados nos formulários ou assistentes virtuais são armazenados em conformidade com as exigências da Lei Geral de Proteção de Dados (Lei 13.709/2018).
                        </p>
                        <p className="text-gray-600 text-sm leading-relaxed mb-4">
                            Nós utilizamos essas informações apenas para:
                        </p>
                        <ul className="list-disc pl-5 text-gray-600 text-sm space-y-2">
                            <li>Facilitar o contato entre você e nossos consultores regionais.</li>
                            <li>Otimizar nossos serviços e comunicação através de métricas internas de relacionamento (CRM).</li>
                            <li>Personalizar o seu atendimento pelo ChatBot utilizando as informações cedidas na simulação.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
