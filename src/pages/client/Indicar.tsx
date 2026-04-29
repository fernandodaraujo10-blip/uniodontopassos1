import React, { useState } from 'react';
import { Share2, Copy, Send, CheckCircle2, MessageCircle, Gift, Users } from 'lucide-react';

export default function Indicar() {
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/indicacoes/gerar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ indicador_nome: nome, indicador_telefone: telefone }),
      });
      const data = await res.json();
      setResult(data);
    } catch (error) {
      console.error('Erro ao gerar link:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result.link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareWhatsApp = () => {
    const text = encodeURIComponent(`Olá! Estou indicando você para a Uniodonto Passos. Faça sua simulação gratuita aqui: ${result.link}`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-[32px] shadow-xl overflow-hidden border border-gray-100">
        <div className="bg-uniodonto-vinho p-10 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 opacity-10 transform translate-x-10 -translate-y-10">
            <Users size={200} />
          </div>
          <h1 className="text-3xl font-black mb-2 relative z-10">Indique um Amigo</h1>
          <p className="text-uniodonto-pessego font-bold text-sm relative z-10 uppercase tracking-widest">Ajude quem você gosta a sorrir mais</p>
        </div>

        <div className="p-8">
          {!result ? (
            <form onSubmit={handleGenerate} className="space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Seu Nome Completo</label>
                  <input
                    required
                    type="text"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Ex: João Silva"
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-uniodonto-vinho/10 focus:bg-white outline-none font-bold transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Seu Telefone (WhatsApp)</label>
                  <input
                    required
                    type="tel"
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                    placeholder="(35) 99999-9999"
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-uniodonto-vinho/10 focus:bg-white outline-none font-bold transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-uniodonto-vinho text-white py-5 rounded-2xl font-black shadow-lg shadow-uniodonto-vinho/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {loading ? 'Gerando...' : (
                  <>
                    <Share2 size={20} />
                    Gerar meu link de indicação
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-8 animate-in fade-in zoom-in duration-500">
              <div className="text-center">
                <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 size={40} />
                </div>
                <h2 className="text-xl font-black text-gray-800">Link Gerado com Sucesso!</h2>
                <p className="text-sm text-gray-500 font-medium mt-1">Agora é só compartilhar com seus amigos.</p>
              </div>

              <div className="bg-gray-50 p-6 rounded-2xl border border-dashed border-gray-200">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-center">Seu código exclusivo</p>
                <div className="text-3xl font-black text-uniodonto-vinho text-center tracking-widest">{result.codigo}</div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={copyToClipboard}
                  className={`w-full py-4 rounded-2xl font-black flex items-center justify-center gap-3 transition-all ${
                    copied ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {copied ? <><CheckCircle2 size={20} /> Copiado!</> : <><Copy size={20} /> Copiar Link</>}
                </button>

                <button
                  onClick={shareWhatsApp}
                  className="w-full bg-[#25D366] text-white py-4 rounded-2xl font-black flex items-center justify-center gap-3 shadow-lg shadow-green-200 hover:scale-[1.02] transition-all"
                >
                  <MessageCircle size={20} />
                  Enviar via WhatsApp
                </button>
              </div>

              <button
                onClick={() => setResult(null)}
                className="w-full text-xs font-black text-gray-400 uppercase tracking-widest hover:text-uniodonto-vinho transition-colors"
              >
                Gerar outro código
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-12 max-w-md w-full text-center">
        <h3 className="text-gray-800 font-black flex items-center justify-center gap-2 mb-4">
          <Gift className="text-uniodonto-vinho" /> Por que indicar?
        </h3>
        <p className="text-sm text-gray-500 font-medium leading-relaxed">
          Ao indicar um amigo, você garante que ele tenha acesso ao melhor plano odontológico da região, com atendimento de excelência e a maior rede credenciada.
        </p>
      </div>
    </div>
  );
}
