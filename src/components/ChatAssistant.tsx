import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Loader2 } from 'lucide-react';
import { useChatHistory, ChatMessage } from '../hooks/useChatHistory';

export default function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const clienteId = localStorage.getItem('uniodonto_lead_id');
  const { historico, loading: historyLoading } = useChatHistory(clienteId);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Inicializar mensagens baseadas no histórico ou saudação padrão
  useEffect(() => {
    if (historico && historico.ultimasConversas && historico.ultimasConversas.length > 0) {
      setMessages(historico.ultimasConversas);
    } else if (historico && historico.ultimoLead) {
      setMessages([{
        role: 'model',
        text: `Olá ${historico.ultimoLead.nome}! ✨ Sou a Ana. Vi que você se interessou pelo nosso **${historico.ultimoLead.plano}**. Como posso te ajudar a finalizar sua adesão hoje?`,
        timestamp: new Date().toISOString()
      }]);
    } else {
      setMessages([{
        role: 'model',
        text: 'Olá! Sou a Ana, sua consultora Uniodonto. ✨ Como posso te ajudar a escolher o melhor plano para você ou sua família hoje?',
        timestamp: new Date().toISOString()
      }]);
    }
  }, [historico]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: userMessage, timestamp: new Date().toISOString() }]);
    setLoading(true);

    try {
      const response = await fetch('/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clienteId,
          mensagem: userMessage,
          context: historico
        })
      });

      const data = await response.json();

      setMessages((prev) => [...prev, { role: 'model', text: data.resposta || 'Desculpe, não entendi.', timestamp: new Date().toISOString() }]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [...prev, { role: 'model', text: 'Desculpe, estou com problemas técnicos no momento.', timestamp: new Date().toISOString() }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-24 right-4 bg-purple-600 text-white p-4 rounded-full shadow-2xl hover:bg-purple-700 transition-all z-40 ${isOpen ? 'scale-0' : 'scale-100'}`}
      >
        <MessageCircle size={28} />
      </button>

      {/* Chat Window */}
      <div
        className={`fixed bottom-20 right-4 w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden transition-all origin-bottom-right z-50 ${isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'
          }`}
        style={{ height: '400px' }}
      >
        {/* Header */}
        <div className="bg-purple-800 text-white p-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center font-bold text-xs">ANA</div>
            <span className="font-bold">Ana - Uniodonto</span>
          </div>
          <button onClick={() => setIsOpen(false)} className="text-purple-200 hover:text-white">
            <X size={24} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.role === 'user'
                  ? 'bg-purple-600 text-white rounded-br-none'
                  : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none shadow-sm'
                  }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-200 p-3 rounded-2xl rounded-bl-none shadow-sm">
                <Loader2 className="animate-spin text-purple-600" size={20} />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="p-3 bg-white border-t border-gray-100 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Digite sua dúvida..."
            className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-purple-600 text-white p-2 rounded-full hover:bg-purple-700 disabled:opacity-50 transition-colors"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </>
  );
}
