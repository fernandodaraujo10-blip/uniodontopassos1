import { useState, useEffect } from 'react';

export interface LeadContext {
    id: number;
    nome: string;
    plano: string;
}

export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
    timestamp: string;
}

export interface ChatHistory {
    ultimoLead: LeadContext;
    ultimasConversas: ChatMessage[];
}

export const useChatHistory = (clienteId: string | null) => {
    const [historico, setHistorico] = useState<ChatHistory | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchHistorico = async () => {
            if (!clienteId) return;
            setLoading(true);
            try {
                const response = await fetch(`/api/chat/historico/${clienteId}`);
                if (response.ok) {
                    const data = await response.json();
                    setHistorico(data);
                } else {
                    setHistorico(null);
                }
            } catch (error) {
                console.error('Failed to fetch chat history', error);
                setHistorico(null);
            } finally {
                setLoading(false);
            }
        };

        fetchHistorico();
    }, [clienteId]);

    return { historico, loading };
};
