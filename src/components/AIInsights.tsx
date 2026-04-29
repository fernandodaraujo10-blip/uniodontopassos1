import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface Props {
  data: any;
}

export default function AIInsights({ data }: Props) {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const generateInsight = async () => {
    setLoading(true);
    try {
      const prompt = `
        Analise os seguintes dados de marketing de planos odontológicos (Uniodonto) e forneça um insight curto (máx 3 frases) e acionável para melhorar a conversão:
        Total Leads: ${data.totalLeads}
        Leads Hoje: ${data.leadsToday}
        Leads por Plano: ${JSON.stringify(data.leadsByPlan)}
        Leads por Origem: ${JSON.stringify(data.leadsBySource)}
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-lite',
        contents: prompt,
      });

      setInsight(response.text || 'Não foi possível gerar um insight no momento.');
    } catch (error) {
      console.error(error);
      setInsight('Erro ao gerar insight. Verifique sua conexão.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-purple-800 to-purple-900 p-5 rounded-2xl shadow-lg text-white mb-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Sparkles className="text-yellow-400" size={20} />
          Insights com IA
        </h2>
        {!insight && !loading && (
          <button
            onClick={generateInsight}
            className="bg-white/20 hover:bg-white/30 px-3 py-1 rounded-full text-xs font-semibold transition-colors"
          >
            Gerar Análise
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center gap-3 text-purple-200">
          <Loader2 className="animate-spin" size={20} />
          <span className="text-sm">Analisando métricas...</span>
        </div>
      ) : insight ? (
        <p className="text-sm text-purple-100 leading-relaxed italic">
          "{insight}"
        </p>
      ) : (
        <p className="text-sm text-purple-300">
          Clique no botão acima para gerar uma análise inteligente dos seus dados atuais.
        </p>
      )}
    </div>
  );
}
