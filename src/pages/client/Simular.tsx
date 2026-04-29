import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2, ArrowLeft, CreditCard, QrCode, FileText, User, ShoppingCart, Globe, Building2 } from 'lucide-react';

type Step = 'plano' | 'identificacao' | 'origem' | 'checkout' | 'confirmacao';

const PLANOS = [
  {
    id: 'individual',
    nome: 'Plano Individual Plus',
    preco: 49.90,
    taxaAdesao: 30.00,
    descricao: 'Cobertura completa para você'
  },
  {
    id: 'empresarial',
    nome: 'Plano Adesão Mais',
    preco: 29.90,
    taxaAdesao: 30.00,
    descricao: 'Para empresas a partir de 3 vidas'
  }
];

const ORIGENS = [
  "Instagram", "Facebook", "Google", "Rádio", "Jornal", 
  "Indicação de amigo/familiar", "Indicação de dentista", 
  "Já era cliente", "Evento/Feira", "Outros"
];

export default function Simular() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const tipoInicial = searchParams.get('tipo') || 'individual';
  const refCode = searchParams.get('ref');

  const [step, setStep] = useState<Step>('plano');
  const [loading, setLoading] = useState(false);
  const [leadId, setLeadId] = useState<number | null>(null);
  const [showError, setShowError] = useState(false);
  const [indicacaoValida, setIndicacaoValida] = useState<any>(null);

  const [formData, setFormData] = useState({
    plano: PLANOS.find(p => p.id === tipoInicial) || PLANOS[0],
    nome: '',
    email: '',
    telefone: '',
    cpf: '',
    cidade: '',
    origem: '',
    empresa_origem: '',
    metodoPagamento: ''
  });

  const [paymentDetails, setPaymentDetails] = useState<{
    paymentId: string;
    pixQrCode?: string;
    pixKey?: string;
    boletoUrl?: string;
    checkoutUrl?: string;
    status?: string;
  } | null>(null);

  React.useEffect(() => {
    if (refCode) {
      fetch(`/api/indicacoes/validar/${refCode}`)
        .then(res => res.json())
        .then(data => {
          if (data && !data.error) {
            setIndicacaoValida(data);
            setFormData(prev => ({ ...prev, origem: 'Indicação' }));
          }
        })
        .catch(() => {});
    }
  }, [refCode]);

  React.useEffect(() => {
    let interval: any;
    if (step === 'checkout' && paymentDetails?.paymentId && formData.metodoPagamento === 'pix' && paymentDetails.status !== 'CONFIRMED') {
      interval = setInterval(async () => {
        try {
          const res = await fetch(`/api/pagamento/status/${paymentDetails.paymentId}`);
          const data = await res.json();
          if (data.status === 'pago') {
            setPaymentDetails(prev => prev ? { ...prev, status: 'CONFIRMED' } : null);
            setStep('confirmacao');
            clearInterval(interval);
          }
        } catch (e) {
          console.error('Erro polling status', e);
        }
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [step, paymentDetails, formData.metodoPagamento]);

  const formatCPF = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/(\d{3})(\d)/, '$1-$2')
      .substring(0, 14);
  };

  const formatTelefone = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/^(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .substring(0, 15);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    let { name, value } = e.target;
    if (name === 'cpf') value = formatCPF(value);
    if (name === 'telefone') value = formatTelefone(value);
    setFormData({ ...formData, [name]: value });
  };

  const handleNext = async () => {
    if (step === 'identificacao') {
      setStep('origem');
    } else if (step === 'origem') {
      if (!formData.origem) {
        setShowError(true);
        return;
      }
      setShowError(false);
      setLoading(true);
      try {
        const res = await fetch('/api/leads/novo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nome: formData.nome,
            email: formData.email,
            telefone: formData.telefone,
            cpf: formData.cpf,
            cidade: formData.cidade,
            plano_interesse: formData.plano.nome,
            origem_lead: formData.origem,
            status_lead: 'Novo',
            ref_code: refCode
          })
        });
        const data = await res.json();
        if (data.success) {
          setLeadId(data.id);
        }
      } catch (e) {
        console.error('Erro ao salvar lead', e);
      } finally {
        setLoading(false);
      }
      setStep('checkout');
    } else if (step === 'checkout') {
      await handleFinalize();
    } else if (step === 'plano') {
      setStep('identificacao');
    }
    window.scrollTo(0, 0);
  };

  const handleFinalize = async () => {
    setLoading(true);
    try {
      // 1. Criar cliente no Asaas
      const customerRes = await fetch('/api/pagamento/criar-cliente', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: formData.nome,
          email: formData.email,
          telefone: formData.telefone,
          cpf: formData.cpf
        })
      });
      const customerData = await customerRes.json();
      if (!customerData.customerId) throw new Error('Erro ao criar cliente');

      // 2. Criar cobrança
      const valorTotal = formData.plano.preco + formData.plano.taxaAdesao;
      const paymentRes = await fetch('/api/pagamento/criar-cobranca', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: customerData.customerId,
          valor: valorTotal,
          descricao: `Plano ${formData.plano.nome} - Uniodonto Passos`,
          metodoPagamento: formData.metodoPagamento.toUpperCase(),
          leadId: leadId
        })
      });
      const paymentData = await paymentRes.json();
      setPaymentDetails(paymentData);

      if (formData.metodoPagamento === 'cartao') {
        window.location.href = paymentData.checkoutUrl;
      } else if (formData.metodoPagamento === 'boleto') {
        setStep('confirmacao');
      }
      // Se for PIX, continua na tela de checkout mostrando o QR Code
    } catch (error) {
      console.error(error);
      alert('Erro ao processar pagamento. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const Progress = () => {
    const steps: Step[] = ['plano', 'identificacao', 'origem', 'checkout'];
    const currentIdx = steps.indexOf(step);
    if (step === 'confirmacao') return null;

    return (
      <div className="flex justify-between items-center mb-8 px-2">
        {steps.map((s, i) => (
          <div key={s} className="flex flex-col items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${i <= currentIdx ? 'bg-uniodonto-primary text-white' : 'bg-gray-200 text-gray-500'
              }`}>
              {i + 1}
            </div>
            <span className="text-[10px] uppercase font-bold text-gray-400">{s === 'identificacao' ? 'Dados' : s}</span>
          </div>
        ))}
      </div>
    );
  };

  const renderPlano = () => (
    <div className="space-y-4 animate-in fade-in">
      <h2 className="text-xl font-bold text-uniodonto-primary mb-4 text-center">Escolha seu Plano</h2>
      <div className="grid gap-4">
        {PLANOS.map(p => (
          <button
            key={p.id}
            onClick={() => { setFormData({ ...formData, plano: p }); }}
            className={`p-6 rounded-2xl border-2 text-left transition-all ${formData.plano.id === p.id ? 'border-uniodonto-primary bg-purple-50 shadow-md' : 'border-gray-100 bg-white'
              }`}
          >
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-bold text-gray-800">{p.nome}</h3>
              {formData.plano.id === p.id && <CheckCircle2 className="text-uniodonto-primary" size={24} />}
            </div>
            <p className="text-sm text-gray-500 mb-4">{p.descricao}</p>
            <div className="text-2xl font-black text-uniodonto-primary">R$ {p.preco.toFixed(2)}<span className="text-xs text-gray-400 font-normal">/mês</span></div>
          </button>
        ))}
      </div>
      <button
        onClick={handleNext}
        className="w-full bg-uniodonto-primary text-white py-4 rounded-xl font-bold text-lg shadow-md hover:opacity-90 transition-all mt-6"
      >
        Continuar
      </button>
    </div>
  );

  const renderIdentificacao = () => (
    <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
      <div className="flex items-center mb-4">
        <button onClick={() => setStep('plano')} className="text-uniodonto-primary p-2 -ml-2">
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-xl font-bold text-uniodonto-primary ml-2">Identificação</h2>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Nome Completo</label>
          <input type="text" name="nome" value={formData.nome} onChange={handleChange}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-uniodonto-primary outline-none" placeholder="Nome Sobrenome" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase mb-1">E-mail</label>
          <input type="email" name="email" value={formData.email} onChange={handleChange}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-uniodonto-primary outline-none" placeholder="seu@email.com" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">WhatsApp</label>
            <input type="tel" name="telefone" value={formData.telefone} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-uniodonto-primary outline-none" placeholder="(35) 99999-9999" />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-1">CPF</label>
            <input type="text" name="cpf" value={formData.cpf} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-uniodonto-primary outline-none" placeholder="000.000.000-00" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Cidade</label>
          <input type="text" name="cidade" value={formData.cidade} onChange={handleChange}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-uniodonto-primary outline-none" placeholder="Sua cidade" />
        </div>
      </div>

      <button
        onClick={handleNext}
        disabled={!formData.nome || !formData.email || !formData.telefone || !formData.cpf || loading}
        className="w-full bg-uniodonto-primary text-white py-4 rounded-xl font-bold text-lg shadow-md hover:opacity-90 transition-all mt-6 disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? <Loader2 className="animate-spin" /> : 'Continuar'}
      </button>
    </div>
  );

  const renderOrigem = () => (
    <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
      <div className="flex items-center mb-4">
        <button onClick={() => setStep('identificacao')} className="text-uniodonto-primary p-2 -ml-2">
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-xl font-bold text-uniodonto-primary ml-2">Origem</h2>
      </div>

      <div className="bg-purple-900 text-white p-6 rounded-2xl mb-6 text-center shadow-lg">
        <h3 className="font-bold mb-2 text-lg">Como você ficou sabendo da Uniodonto Passos?</h3>
        <p className="text-purple-200 text-xs italic">Sua resposta nos ajuda a melhorar nosso atendimento 😊</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Selecione uma opção *</label>
          <select 
            name="origem" 
            value={formData.origem} 
            onChange={handleChange}
            className={`w-full border ${showError && !formData.origem ? 'border-red-500 bg-red-50' : 'border-gray-100 bg-gray-50'} rounded-2xl px-4 py-4 text-sm font-bold focus:ring-2 focus:ring-uniodonto-primary outline-none transition-all appearance-none cursor-pointer`}
          >
            <option value="">Clique para selecionar...</option>
            {ORIGENS.map(o => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
          {showError && !formData.origem && (
            <p className="text-red-500 text-[11px] font-bold mt-2 ml-1 animate-bounce">
              Por favor, nos diga como chegou até nós 😊
            </p>
          )}
        </div>
      </div>

      <button
        onClick={handleNext}
        className="w-full bg-uniodonto-primary text-white py-4 rounded-xl font-bold text-lg shadow-md hover:opacity-90 transition-all mt-6 flex items-center justify-center gap-2"
        disabled={loading}
      >
        {loading ? <Loader2 className="animate-spin" /> : 'Continuar para o Pagamento'}
      </button>
    </div>
  );

  const renderCheckout = () => (
    <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
      <div className="flex items-center mb-4">
        <button onClick={() => setStep('origem')} className="text-uniodonto-primary p-2 -ml-2">
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-xl font-bold text-uniodonto-primary ml-2">Resumo</h2>
      </div>

      <div className="bg-white border-2 border-gray-100 rounded-2xl p-6 shadow-sm overflow-hidden">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-purple-50 p-3 rounded-xl">
            <ShoppingCart className="text-uniodonto-primary" size={24} />
          </div>
          <div>
            <h3 className="font-bold text-gray-800">{formData.plano.nome}</h3>
            <p className="text-xs text-gray-400">Contratação Individual</p>
          </div>
        </div>

        <div className="space-y-3 border-t pt-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Valor mensal:</span>
            <span className="font-bold text-gray-800">R$ {formData.plano.preco.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Taxa de adesão:</span>
            <span className="font-bold text-gray-800">R$ {formData.plano.taxaAdesao.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center pt-3 border-t border-dashed">
            <span className="font-bold text-gray-800">Total hoje:</span>
            <span className="text-2xl font-black text-uniodonto-primary">R$ {(formData.plano.preco + formData.plano.taxaAdesao).toFixed(2)}</span>
          </div>
        </div>
      </div>

      <h3 className="text-sm font-bold text-gray-400 uppercase mt-6 mb-3">Método de Pagamento</h3>
      <div className="space-y-2">
        {!paymentDetails ? (
          [
            { id: 'pix', label: 'PIX', icon: <QrCode />, sub: 'Aprovação instantânea' },
            { id: 'cartao', label: 'Cartão de Crédito', icon: <CreditCard />, sub: 'Em até 12x' },
            { id: 'boleto', label: 'Boleto', icon: <FileText />, sub: 'Até 3 dias úteis' }
          ].map(m => (
            <button
              key={m.id}
              onClick={() => setFormData({ ...formData, metodoPagamento: m.id })}
              className={`w-full flex items-center p-4 rounded-2xl border-2 transition-all ${formData.metodoPagamento === m.id ? 'border-uniodonto-primary bg-purple-50' : 'border-gray-50 bg-white'
                }`}
            >
              <div className={`p-3 rounded-xl mr-4 ${formData.metodoPagamento === m.id ? 'bg-uniodonto-primary text-white' : 'bg-gray-100 text-gray-400'}`}>
                {m.icon}
              </div>
              <div className="text-left">
                <p className={`font-bold ${formData.metodoPagamento === m.id ? 'text-uniodonto-primary' : 'text-gray-700'}`}>{m.label}</p>
                <p className="text-xs text-gray-400">{m.sub}</p>
              </div>
            </button>
          ))
        ) : (
          <div className="bg-white p-6 rounded-2xl border-2 border-uniodonto-primary animate-in zoom-in">
            {formData.metodoPagamento === 'pix' && (
              <div className="text-center space-y-4">
                <p className="font-bold text-gray-700">Escaneie o QR Code abaixo:</p>
                <div className="bg-white p-4 rounded-xl border inline-block mx-auto">
                  <img src={`data:image/png;base64,${paymentDetails.pixQrCode}`} alt="QR Code PIX" className="w-48 h-48 mx-auto" />
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] text-gray-400 uppercase font-black">Chave PIX (Copia e Cola)</p>
                  <div className="flex gap-2">
                    <input 
                      readOnly 
                      value={paymentDetails.pixKey} 
                      className="bg-gray-50 border rounded-lg px-3 py-2 text-xs w-full truncate font-mono"
                    />
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(paymentDetails.pixKey || '');
                        alert('Copiado!');
                      }}
                      className="bg-uniodonto-primary text-white px-4 py-2 rounded-lg text-xs font-bold"
                    >
                      Copiar
                    </button>
                  </div>
                </div>
                <div className="bg-blue-50 p-4 rounded-xl flex items-center gap-3 text-left">
                  <Loader2 className="animate-spin text-blue-600" size={20} />
                  <p className="text-xs text-blue-700 font-medium">Aguardando confirmação do pagamento...</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {!paymentDetails && (
        <button
          onClick={handleNext}
          disabled={!formData.metodoPagamento || loading}
          className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg shadow-md hover:opacity-90 transition-all mt-6 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? <Loader2 className="animate-spin" /> : 'Finalizar Contratação'}
        </button>
      )}
    </div>
  );

  const renderConfirmacao = () => (
    <div className="text-center animate-in zoom-in duration-500 py-12">
      <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8">
        <CheckCircle2 size={48} className="text-green-600" />
      </div>
      <h2 className="text-3xl font-black text-gray-800 mb-4">
        {formData.metodoPagamento === 'pix' ? 'Pagamento confirmado!' : 'Cadastro realizado!'}
      </h2>
      <p className="text-gray-500 px-6 mb-8">
        {formData.metodoPagamento === 'pix' 
          ? 'Seu plano já está ativo. Bem-vindo à Uniodonto!' 
          : formData.metodoPagamento === 'boleto'
            ? 'Boleto gerado! Após o pagamento, seu plano será ativado em até 1 dia útil.'
            : 'Recebemos seu pedido. Se o pagamento foi aprovado, seu plano será ativado em breve.'}
      </p>

      {formData.metodoPagamento === 'boleto' && paymentDetails?.boletoUrl && (
        <a 
          href={paymentDetails.boletoUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="inline-block bg-uniodonto-primary text-white px-8 py-3 rounded-xl font-bold mb-8 shadow-md"
        >
          Visualizar Boleto
        </a>
      )}

      <div className="bg-gray-50 p-6 rounded-2xl mb-8 text-left space-y-2 mx-4 border border-gray-100">
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Plano:</span>
          <span className="font-bold">{formData.plano.nome}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Valor:</span>
          <span className="font-bold">R$ {(formData.plano.preco + formData.plano.taxaAdesao).toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Protocolo:</span>
          <span className="font-mono text-xs">#{Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
        </div>
      </div>

      <div className="grid gap-3 px-4">
        <button
          onClick={() => navigate('/cliente')}
          className="w-full bg-uniodonto-primary text-white py-4 rounded-xl font-bold text-lg shadow-md"
        >
          Voltar para Home
        </button>
        <a
          href="https://wa.me/553535212233"
          target="_blank"
          className="w-full bg-white text-green-600 border-2 border-green-600 py-4 rounded-xl font-bold text-lg shadow-sm flex items-center justify-center gap-2"
        >
          Falar com a equipe
        </a>
      </div>
    </div>
  );

  return (
    <div className="min-h-full bg-white pb-24">
      <div className="bg-uniodonto-primary text-white py-8 px-6 rounded-b-[40px] shadow-lg mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold">Uniodonto Passos</h1>
            <p className="text-purple-200 text-sm">Contratação Online</p>
          </div>
          <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-sm">
            <ShoppingCart size={24} className="text-white" />
          </div>
        </div>
      </div>

      <div className="px-6">
        {indicacaoValida && (
          <div className="mb-6 bg-green-50 border border-green-100 p-4 rounded-2xl flex items-center gap-4 animate-in slide-in-from-top duration-500">
            <div className="bg-green-500 text-white p-2 rounded-full">
              <CheckCircle2 size={16} />
            </div>
            <div>
              <p className="text-sm font-black text-green-800">🎉 Você foi indicado por {indicacaoValida.indicador_nome}!</p>
              <p className="text-[10px] text-green-600 font-bold uppercase">Seu cadastro será vinculado automaticamente para benefícios exclusivos.</p>
            </div>
          </div>
        )}
        <Progress />

        <div className="bg-gray-50/50 rounded-[32px] p-2">
          <div className="bg-white rounded-[28px] p-6 shadow-sm border border-gray-100">
            {step === 'plano' && renderPlano()}
            {step === 'identificacao' && renderIdentificacao()}
            {step === 'origem' && renderOrigem()}
            {step === 'checkout' && renderCheckout()}
            {step === 'confirmacao' && renderConfirmacao()}
          </div>
        </div>
      </div>

      <div className="mt-8 px-10 text-center">
        <div className="flex items-center justify-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
          <Globe size={12} />
          Conexão Segura SSL/TLS
        </div>
      </div>
    </div>
  );
}
