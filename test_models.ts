import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';

async function listModels() {
    const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
    try {
        const models = await (client as any).models.list();
        const names = models.pageInternal.map((m: any) => m.name);
        const fs = await import('fs');
        fs.writeFileSync('models_list.txt', names.join('\n'));
        console.log('Lista salva em models_list.txt');
    } catch (e) {
        console.error('Erro ao listar modelos:', e);
    }
}

listModels();
