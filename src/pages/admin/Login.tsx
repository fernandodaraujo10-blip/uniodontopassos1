import React, { useState } from 'react';
import { Lock, User, Eye, EyeOff, Loader2 } from 'lucide-react';

export default function AdminLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [credentials, setCredentials] = useState({
    username: 'diretoria',
    password: 'uniodonto2024'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Simulação de autenticação simples
    setTimeout(() => {
      if (credentials.username.toLowerCase() === 'admin' && credentials.password === 'uniodonto2024') {
        localStorage.setItem('admin_auth', 'true');
        window.location.href = '/'; // Forçar refresh para atualizar o estado do App.tsx
      } else {
        setError('Usuário ou senha incorretos.');
        setLoading(false);
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-uniodonto-vinho-escuro flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-uniodonto-vinho rounded-full filter blur-[100px] opacity-20 -mr-32 -mt-32"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-uniodonto-roxo rounded-full filter blur-[100px] opacity-20 -ml-32 -mb-32"></div>

      <div className="max-w-md w-full bg-white/95 backdrop-blur-sm rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in duration-500 border border-white/20">
        <div className="bg-gradient-to-br from-uniodonto-vinho to-uniodonto-vinho-escuro py-10 px-6 text-center">
          <div className="w-20 h-20 bg-white rounded-[24px] flex items-center justify-center mx-auto mb-4 border-4 border-white/30 shadow-xl transform -rotate-3 hover:rotate-0 transition-transform duration-300">
            <span className="text-uniodonto-vinho font-black text-3xl">U</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Painel Administrativo</h1>
          <p className="text-uniodonto-pessego text-sm font-medium opacity-90">Controle de Leads e Indicadores</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 text-red-700 text-sm rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-black text-uniodonto-neutral uppercase tracking-widest mb-2 ml-1">Usuário</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-uniodonto-neutral/40" size={20} />
              <input
                type="text"
                required
                value={credentials.username}
                onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white focus:ring-4 focus:ring-uniodonto-vinho/10 focus:border-uniodonto-vinho outline-none transition-all"
                placeholder="Seu usuário"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-black text-uniodonto-neutral uppercase tracking-widest mb-2 ml-1">Senha</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-uniodonto-neutral/40" size={20} />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={credentials.password}
                onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                className="w-full pl-12 pr-12 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white focus:ring-4 focus:ring-uniodonto-vinho/10 focus:border-uniodonto-vinho outline-none transition-all"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-uniodonto-neutral/40 hover:text-uniodonto-vinho transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-uniodonto-vinho to-uniodonto-vinho-escuro text-white py-5 rounded-2xl font-black text-lg shadow-[0_10px_20px_-10px_rgba(166,0,105,0.5)] hover:shadow-[0_15px_25px_-10px_rgba(166,0,105,0.6)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
          >
            {loading ? <Loader2 className="animate-spin" size={24} /> : 'Entrar no Painel'}
          </button>
        </form>

        <div className="px-8 pb-8 text-center space-y-4">
          <p className="text-[10px] font-bold text-uniodonto-neutral/40 uppercase tracking-widest">
            Acesso restrito a colaboradores autorizados
          </p>
          <div className="pt-4 border-t border-gray-100 opacity-30 text-[8px] font-bold uppercase tracking-wider text-left space-y-1">
            <p className="font-black text-uniodonto-vinho">UNIODONTO PASSOS COOPERATIVA ODONTOLÓGICA</p>
            <p>CNPJ 02.768.410/0001-02 | Nire: 3140003781-1</p>
            <p>Rua Bonsucesso, 472 - São Francisco, Passos – MG</p>
            <div className="pt-1 flex flex-wrap gap-x-4">
              <p>Pres.: Dr. Elcio Beraldo C. Lemos</p>
              <p>Fin.: Dr. Luiz Fernando L. Reis</p>
              <p>Supt.: Dr. Matheus José Lemos</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
