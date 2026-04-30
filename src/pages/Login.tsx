import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ChevronRight, ShieldCheck, Loader2, AlertCircle } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('Admin');
  const [senha, setSenha] = useState('1234');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Modo de Demonstração (Bypass para visualização online)
    const mockUser = {
      id: 1,
      nome: 'Administrador (Demo)',
      email: 'admin',
      perfil: 'Desenvolvedor',
      telas_permitidas: ['*']
    };
    
    localStorage.setItem('admin_auth', JSON.stringify(mockUser));
    
    setTimeout(() => {
      setLoading(false);
      navigate('/admin');
    }, 800);
  };

  const handleDemoAccess = () => {
    setLoading(true);
    const demoUser = {
      id: 99,
      nome: 'Diretoria Executiva (Teste)',
      email: 'teste',
      perfil: 'Diretor de Testes',
      telas_permitidas: [
        '/admin', 
        '/admin/marketing', 
        '/admin/leads', 
        '/admin/vendas', 
        '/admin/relatorios', 
        '/admin/investimentos'
      ]
    };
    
    localStorage.setItem('admin_auth', JSON.stringify(demoUser));
    
    setTimeout(() => {
      setLoading(false);
      navigate('/admin');
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6 font-sans relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-uniodonto-vinho/5 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-uniodonto-ciano/5 rounded-full blur-3xl animate-pulse" />

      <div className="w-full max-w-[1100px] bg-white rounded-[40px] shadow-2xl overflow-hidden flex flex-col md:flex-row relative z-10 border border-white/20">
        {/* Left Side - Visual/Branding */}
        <div className="md:w-1/2 bg-gradient-to-br from-uniodonto-vinho to-uniodonto-vinho-escuro p-12 flex flex-col justify-between text-white relative">
          <div className="absolute inset-0 opacity-10 pointer-events-none overflow-hidden">
             <div className="absolute top-10 left-10 w-32 h-32 border-4 border-white rounded-full" />
             <div className="absolute bottom-20 right-10 w-48 h-48 border-4 border-white/20 rounded-[40px] rotate-12" />
             <div className="absolute top-1/2 left-1/4 w-12 h-12 bg-white/20 rounded-lg -rotate-45" />
          </div>

          <div className="flex items-center gap-6 relative z-10">
            <div className="w-28 h-28 bg-white rounded-full flex items-center justify-center shadow-2xl border-2 border-white ring-4 ring-white/20 transition-all hover:scale-110">
              <div className="w-full h-full bg-uniodonto-vinho rounded-full flex items-center justify-center border-4 border-white">
                <span className="text-white font-black text-7xl tracking-tighter -mt-2 select-none">U</span>
              </div>
            </div>
            <div className="text-left">
              <h1 className="font-black text-4xl tracking-tighter uppercase leading-[0.9]">Uniodonto <br /><span className="text-uniodonto-pessego">Passos</span></h1>
            </div>
          </div>

          <div className="relative z-10 mt-12 md:mt-0">
            <h2 className="text-4xl md:text-5xl font-black leading-tight mb-6 tracking-tighter">
              Gestão estratégica <br />
              <span className="text-uniodonto-pessego">em tempo real.</span>
            </h2>
            <p className="text-lg opacity-80 font-medium leading-relaxed max-w-md">
              Bem-vindo à nova plataforma de inteligência e controle da Uniodonto Passos. Acesse seus dados com segurança.
            </p>
          </div>

        </div>

        {/* Right Side - Form */}
        <div className="md:w-1/2 p-12 md:p-20 flex flex-col justify-center bg-white">
          <div className="mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-uniodonto-vinho/5 text-uniodonto-vinho rounded-full text-[10px] font-black uppercase tracking-widest mb-4">
              <ShieldCheck size={12} /> Acesso Restrito
            </div>
            <h3 className="text-3xl font-black text-gray-900 tracking-tight">Entrar na conta</h3>
            <p className="text-gray-400 font-medium mt-2">Insira suas credenciais para acessar o painel.</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 animate-in slide-in-from-top-2">
              <AlertCircle size={20} />
              <p className="text-sm font-bold">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">E-mail ou Usuário</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-uniodonto-vinho transition-colors" size={20} />
                <input 
                  type="text" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="E-mail ou Usuário"
                  className="w-full h-14 bg-gray-50 border-2 border-transparent rounded-[20px] pl-12 pr-6 outline-none focus:bg-white focus:border-uniodonto-vinho/20 transition-all font-bold text-gray-700 placeholder:text-gray-300"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Senha</label>
                <button type="button" className="text-[10px] font-black text-uniodonto-vinho uppercase hover:underline">Esqueceu a senha?</button>
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-uniodonto-vinho transition-colors" size={20} />
                <input 
                  type="password" 
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-14 bg-gray-50 border-2 border-transparent rounded-[20px] pl-12 pr-6 outline-none focus:bg-white focus:border-uniodonto-vinho/20 transition-all font-bold text-gray-700 placeholder:text-gray-300"
                  required
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full h-16 bg-uniodonto-vinho text-white rounded-[24px] font-black flex items-center justify-center gap-3 shadow-xl shadow-uniodonto-vinho/20 hover:bg-uniodonto-vinho-escuro hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-70 disabled:scale-100"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={24} />
              ) : (
                <>
                  Acessar Dashboard <ChevronRight size={20} />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDemoAccess}
              className="w-full mt-4 bg-gray-50 hover:bg-gray-100 text-gray-400 font-black h-12 rounded-[20px] border border-gray-100 transition-all text-[10px] uppercase tracking-widest"
            >
              Entrar sem Login (Modo Teste)
            </button>
          </form>

          <div className="mt-12 pt-8 border-t border-gray-100 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
             <div>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">© 2026 Uniodonto Passos. Todos os direitos reservados.</p>
                <p className="text-[9px] text-uniodonto-vinho/50 font-black uppercase tracking-widest mt-1">Desenvolvido pela <span className="text-uniodonto-vinho">FerTaise Tech</span></p>
             </div>
             <div className="flex gap-4">
                <button className="text-[10px] text-gray-400 font-bold uppercase hover:text-uniodonto-vinho transition-colors">Suporte</button>
                <button className="text-[10px] text-gray-400 font-bold uppercase hover:text-uniodonto-vinho transition-colors">Termos</button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
