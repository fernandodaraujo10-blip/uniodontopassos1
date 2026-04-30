import 'dotenv/config';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import { GoogleGenAI } from '@google/genai';
import axios from 'axios';
import path from 'path';

const dbPath = path.resolve(process.cwd(), process.env.DB_PATH || 'core.db');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    plan_interest TEXT NOT NULL,
    source TEXT NOT NULL,
    regiao TEXT,
    status TEXT DEFAULT 'novo',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS metrics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_type TEXT NOT NULL,
    page TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id INTEGER NOT NULL,
    role TEXT NOT NULL, -- 'user' ou 'model'
    text TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(cliente_id) REFERENCES leads(id)
  );

  CREATE TABLE IF NOT EXISTS ads_investments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    platform TEXT NOT NULL,
    amount REAL NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS dentistas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    cro TEXT NOT NULL,
    clinica TEXT,
    endereco TEXT,
    cidade TEXT,
    telefone TEXT,
    whatsapp TEXT,
    especialidade TEXT,
    latitude REAL,
    longitude REAL,
    foto TEXT,
    status TEXT DEFAULT 'ativo',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS investimentos_marketing (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    data TEXT NOT NULL,
    canal TEXT NOT NULL,
    campanha TEXT,
    valor_investido REAL NOT NULL,
    descricao TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS contratos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente TEXT NOT NULL,
    plano TEXT NOT NULL,
    valor_plano REAL NOT NULL,
    data_venda TEXT NOT NULL,
    origem_lead TEXT,
    tempo_contrato_meses INTEGER DEFAULT 12,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS cancelamentos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    contrato_id INTEGER,
    cliente TEXT NOT NULL,
    plano TEXT,
    canal_origem TEXT,
    data_cancelamento TEXT NOT NULL,
    motivo TEXT,
    valor_plano REAL,
    meses_permanencia INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS nps_respostas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    publico TEXT NOT NULL,        -- 'beneficiario' ou 'cooperado'
    nota INTEGER NOT NULL,        -- 1-5 para beneficiários, 0-10 para cooperados
    comentario TEXT,
    canal_origem TEXT,            -- de onde veio o respondente
    data_resposta TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS configuracoes (
    chave TEXT PRIMARY KEY,
    valor TEXT NOT NULL,
    descricao TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS pagamentos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lead_id INTEGER,
    asaas_payment_id TEXT,
    asaas_customer_id TEXT,
    valor REAL,
    metodo TEXT,
    status TEXT DEFAULT 'pendente',
    pix_qr_code TEXT,
    pix_key TEXT,
    boleto_url TEXT,
    checkout_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS nucleos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cidade TEXT NOT NULL UNIQUE,
    status TEXT DEFAULT 'ativo',  
    canais_ativos TEXT,
    investimento_mensal REAL DEFAULT 0,
    responsavel TEXT,
    populacao INTEGER,
    data_abertura TEXT,
    observacoes TEXT
  );

  CREATE TABLE IF NOT EXISTS indicacoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo TEXT UNIQUE NOT NULL,
    indicador_nome TEXT NOT NULL,
    indicador_telefone TEXT,
    indicado_nome TEXT,
    indicado_telefone TEXT,
    indicado_email TEXT,
    status TEXT DEFAULT 'pendente',
    contrato_id INTEGER,
    data_indicacao TEXT NOT NULL,
    data_conversao TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  INSERT OR IGNORE INTO configuracoes (chave, valor) VALUES ('meta_contratos', '50');
  INSERT OR IGNORE INTO configuracoes (chave, valor) VALUES ('limite_churn', '3');

  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    senha TEXT NOT NULL,
    perfil TEXT NOT NULL, -- 'Diretor', 'Gerente', 'Desenvolvedor', 'Secretária'
    status TEXT DEFAULT 'Ativo',
    telas_permitidas TEXT, -- JSON array de paths
    avatar_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS marketing_manual_overrides (
    canal TEXT PRIMARY KEY,
    leads_override INTEGER,
    vendas_override INTEGER,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Migração segura para avatar_url se não existir
try {
  db.exec("ALTER TABLE usuarios ADD COLUMN avatar_url TEXT");
} catch (e: any) {
  if (!e.message.includes('duplicate column name')) console.warn(e.message);
}

// Adicionar colunas novas na tabela leads (migracao segura)
const leadsNewCols = [
  "ALTER TABLE leads ADD COLUMN telefone TEXT",
  "ALTER TABLE leads ADD COLUMN origem_lead TEXT",
  "ALTER TABLE leads ADD COLUMN plano_interesse TEXT",
  "ALTER TABLE leads ADD COLUMN dentista_responsavel TEXT",
  "ALTER TABLE leads ADD COLUMN data_lead TEXT",
  "ALTER TABLE leads ADD COLUMN status_lead TEXT DEFAULT 'Novo'",
  "ALTER TABLE leads ADD COLUMN cpf TEXT",
  "ALTER TABLE leads ADD COLUMN cidade TEXT",
  "ALTER TABLE leads ADD COLUMN empresa_origem TEXT"
];
for (const sql of leadsNewCols) {
  try { db.exec(sql); } catch (e: any) {
    if (!e.message.includes('duplicate column name')) console.warn(e.message);
  }
}

// Adicionar colunas novas na tabela contratos (migracao segura)
const contratosNewCols = [
  "ALTER TABLE contratos ADD COLUMN email TEXT",
  "ALTER TABLE contratos ADD COLUMN telefone TEXT",
  "ALTER TABLE contratos ADD COLUMN cpf TEXT",
  "ALTER TABLE contratos ADD COLUMN cidade TEXT",
  "ALTER TABLE contratos ADD COLUMN empresa_origem TEXT",
  "ALTER TABLE contratos ADD COLUMN status TEXT DEFAULT 'Em análise'",
  "ALTER TABLE contratos ADD COLUMN ativo INTEGER DEFAULT 1",
  "ALTER TABLE contratos ADD COLUMN data_cancelamento TEXT"
];
for (const sql of contratosNewCols) {
  try { db.exec(sql); } catch (e: any) {
    if (!e.message.includes('duplicate column name')) console.warn(e.message);
  }
}

// MOCK: Popular dentistas de exemplo
try {
  const dentCount = db.prepare('SELECT COUNT(*) as count FROM dentistas').get() as { count: number };
  if (dentCount.count < 5) {
    db.prepare("DELETE FROM dentistas").run(); // Limpar para ter apenas os 5 padrao
    const insertDent = db.prepare(`
      INSERT INTO dentistas (nome, cro, clinica, endereco, cidade, telefone, whatsapp, especialidade, latitude, longitude)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertDent.run('Dr. Carlos Alberto Moreira', 'MG-45231', 'Clínica Odonto Sorriso', 'Rua Minas Gerais, 200', 'Passos - MG', '(35) 3521-2233', '35999990001', 'Ortodontia', -20.7192, -46.6111);
    insertDent.run('Dra. Fernanda Lima', 'MG-38720', 'OdontoCenter Passos', 'Av. Getúlio Vargas, 850', 'Passos - MG', '(35) 3521-4455', '35999990002', 'Clínica Geral', -20.7210, -46.6098);
    insertDent.run('Dr. Ricardo Souza', 'MG-51098', 'Consultório Oral Health', 'Rua Tiradentes, 310', 'Passos - MG', '(35) 3521-6677', '35999990003', 'Implantodontia', -20.7180, -46.6130);
    insertDent.run('Dra. Mariana Costa', 'MG-62341', 'Clínica BellaSmile', 'Rua São Paulo, 125', 'Passos - MG', '(35) 3521-8899', '35999990004', 'Endodontia', -20.7205, -46.6150);
    insertDent.run('Dr. Paulo Henrique Alves', 'MG-29876', 'Consultório Alves Odonto', 'Av. Brasil, 1450', 'Passos - MG', '(35) 3521-1122', '35999990005', 'Periodontia', -20.7220, -46.6090);
  }
} catch (e: any) {
  console.warn('Aviso ao popular dentistas:', e.message);
}

// SIMULAÇÃO: Investimentos de Marketing (Valores Reais Janaína Pádua - Abril/2026)
try {
  const hasRD = db.prepare('SELECT COUNT(*) as c FROM investimentos_marketing WHERE canal = ?').get('RD Conversas') as { c: number };
  if (hasRD.c === 0) {
    db.prepare("DELETE FROM investimentos_marketing").run();
    db.prepare("DELETE FROM ads_investments").run();

    const insertInv = db.prepare('INSERT INTO investimentos_marketing (data, canal, campanha, valor_investido, descricao) VALUES (?, ?, ?, ?, ?)');
    const today = new Date().toISOString().split('T')[0];

    // Dados Reais RD Station
    insertInv.run(today, 'RD Conversas', 'Sincronização RD', 2087.28, 'Atendimento e Conversas');
    insertInv.run(today, 'RD Marketing', 'Sincronização RD', 1121.00, 'Automação de Marketing');
    insertInv.run(today, 'RD CRM', 'Sincronização RD', 786.00, 'Gestão de Leads CRM');

    // Dados Reais Outros Canais
    insertInv.run(today, 'Meta Ads', 'Campanha Facebook/Instagram', 1557.22, 'Tráfego Pago Meta');
    insertInv.run(today, 'Google Ads', 'Campanha Search/Display', 911.72, 'Tráfego Pago Google');
    insertInv.run(today, 'Rádio', 'Mídia Offline', 2430.50, 'Inserções Rádio Regional');
    insertInv.run(today, 'Painel LED', 'Mídia Offline - Paraíso', 400.00, 'Publicidade Urbana SS Paraíso');

    // Sincronizar ads_investments para dashboards de ROI (simplificado)
    const insertAd = db.prepare('INSERT INTO ads_investments (platform, amount, created_at) VALUES (?, ?, ?)');
    insertAd.run('meta', 1557.22, new Date().toISOString());
    insertAd.run('google', 911.72, new Date().toISOString());
    insertAd.run('offline', 2830.50, new Date().toISOString());
  }
} catch (e: any) {
  console.warn("Erro ao popular investimentos reais:", e.message);
}

// SIMULAÇÃO: Leads e Contratos (Volumetria para Marketing)
try {
  const hasSilva = db.prepare("SELECT COUNT(*) as c FROM leads WHERE name = 'João Silva'").get() as { c: number };
  if (hasSilva.c === 0) {
    const insertLead = db.prepare(`INSERT INTO leads (name, email, phone, plan_interest, source, status, status_lead, data_lead, regiao) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    const insertContrato = db.prepare(`INSERT INTO contratos (cliente, email, telefone, plano, valor_plano, data_venda, origem_lead, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
    
    const today = new Date().toISOString().split('T')[0];
    
    // Simular volume para cada canal
    const canais = ['RD Conversas', 'RD Marketing', 'RD CRM', 'Meta Ads', 'Google Ads', 'Rádio', 'Painel LED'];
    const volumes = {
      'RD Conversas': { leads: 45, vendas: 8 },
      'RD Marketing': { leads: 32, vendas: 5 },
      'RD CRM': { leads: 12, vendas: 2 },
      'Meta Ads': { leads: 156, vendas: 18 },
      'Google Ads': { leads: 84, vendas: 12 },
      'Rádio': { leads: 15, vendas: 3 },
      'Painel LED': { leads: 8, vendas: 1 }
    };

    canais.forEach(c => {
      const vol = (volumes as any)[c];
      for(let i=0; i<vol.leads; i++) {
        insertLead.run(`Lead ${c} ${i}`, `lead${i}@email.com`, '35999990000', 'Individual Plus', c, 'novo', 'Novo', today, 'Passos');
      }
      for(let i=0; i<vol.vendas; i++) {
        insertContrato.run(`Cliente ${c} ${i}`, `cli${i}@email.com`, '35999990000', 'Individual Plus', 49.90, today, c, 'Ativo');
      }
    });

    // Lead de teste original
    insertLead.run('João Silva', 'joao@email.com', '35999991111', 'Individual Plus', 'Instagram', 'convertido', 'Convertido', today, 'Passos');
    insertContrato.run('João Silva', 'joao@email.com', '35999991111', 'Individual Plus', 49.90, today, 'Instagram', 'Ativo');
  }
} catch (e: any) {
  console.warn("Erro ao popular leads/contratos de marketing:", e.message);
}

// Adicionando coluna regiao se não existir
try {
  db.exec("ALTER TABLE leads ADD COLUMN regiao TEXT");
} catch (e: any) {
  if (!e.message.includes('duplicate column name')) {
    console.warn("Aviso ao tentar adicionar coluna regiao:", e.message);
  }
}

// Popular núcleos padrão
try {
  const nucleoCount = (db.prepare('SELECT COUNT(*) as count FROM nucleos').get() as any).count;
  if (nucleoCount === 0) {
    const insertNucleo = db.prepare(`
      INSERT INTO nucleos (cidade, status, canais_ativos, investimento_mensal, responsavel, populacao)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    insertNucleo.run('Passos', 'plena', JSON.stringify(['Rádio', 'Meta Ads', 'Google Ads', 'Jornal', 'RD CRM']), 5000, 'Dr. Elcio Beraldo', 115000);
    insertNucleo.run('Itaú de Minas', 'ativo', JSON.stringify(['Rádio']), 800, 'Ana Paula', 16000);
    insertNucleo.run('São Sebastião do Paraíso', 'ativo', JSON.stringify(['Rádio', 'Painel LED']), 2500, 'Ricardo Silva', 71000);
    insertNucleo.run('Cássia', 'lancamento', JSON.stringify(['Rádio']), 1200, 'Carla Mendes', 18000);
    insertNucleo.run('Pratápolis', 'ativo', JSON.stringify([]), 0, 'Ana Paula', 9000);
    insertNucleo.run('Piumhi', 'planejamento', JSON.stringify([]), 0, 'Lucas Carvalho', 35000);
    insertNucleo.run('Guaxupé', 'planejamento', JSON.stringify([]), 0, 'Lucas Carvalho', 52000);
    insertNucleo.run('São José da Barra', 'planejamento', JSON.stringify([]), 0, 'Ana Paula', 7000);
    insertNucleo.run('Glória', 'planejamento', JSON.stringify([]), 0, 'Ana Paula', 8000);
  }
} catch (e: any) {
  console.warn("Erro ao popular núcleos:", e.message);
}

// Popular configurações padrão
try {
  const configCount = (db.prepare('SELECT COUNT(*) as count FROM configuracoes').get() as any).count;
  if (configCount === 0) {
    const insertConfig = db.prepare('INSERT INTO configuracoes (chave, valor, descricao) VALUES (?, ?, ?)');
    insertConfig.run('meta_contratos_pf', '50', 'Meta de novos contratos PF / mês');
    insertConfig.run('meta_contratos_pj', '10', 'Meta de novos contratos PJ / mês');
    insertConfig.run('meta_investimento_marketing', '10000', 'Investimento máximo em marketing / mês');
    insertConfig.run('meta_cac_maximo', '200', 'CAC máximo aceitável');
    insertConfig.run('meta_nps_minimo', '4', 'NPS mínimo de beneficiários');
    insertConfig.run('meta_churn_maximo', '3', 'Churn máximo aceitável (%)');
    insertConfig.run('nome_cooperativa', 'Uniodonto Passos', 'Nome da Cooperativa');
    insertConfig.run('cidade_sede', 'Passos - MG', 'Cidade Sede');
  }
} catch (e: any) {
  console.warn("Erro ao popular configurações:", e.message);
}

// Popular usuários padrão para teste
try {
  const insertUser = db.prepare('INSERT OR IGNORE INTO usuarios (nome, email, senha, perfil, status, telas_permitidas) VALUES (?, ?, ?, ?, ?, ?)');
  
  // Admin Master - Acesso Total (Sempre garantir que existe)
  insertUser.run('Administrador Master', 'Admin', '1234', 'Diretor', 'Ativo', JSON.stringify(['*']));

    // Admin Master - Ativo para manutenção
    insertUser.run('Administrador Master', 'Desenvolvedor', '1234', 'Desenvolvedor', 'Ativo', JSON.stringify(['*']));

    const userCount = (db.prepare('SELECT COUNT(*) as count FROM usuarios').get() as any).count;
    if (userCount <= 1) { 
      // DIRETORIA (Inativos)
      insertUser.run('Dr. Elcio Beraldo', 'elcio@uniodonto.com', '1234', 'Diretor', 'Inativo', JSON.stringify(['*']));
      insertUser.run('Dr. Luiz Fernando', 'luiz@uniodonto.com', '1234', 'Diretor', 'Inativo', JSON.stringify(['*']));
      insertUser.run('Dr. Mateus José', 'mateus@uniodonto.com', '1234', 'Diretor', 'Inativo', JSON.stringify(['*']));
      
      // GERÊNCIA (Inativo)
      insertUser.run('Janaína Pádua', 'gerente', '1234', 'Gerente', 'Inativo', JSON.stringify(['/admin', '/admin/marketing', '/admin/leads', '/admin/vendas', '/admin/indicacoes', '/admin/beneficiarios', '/admin/nucleos', '/admin/relatorios', '/admin/alertas', '/admin/cancelamentos', '/admin/nps']));
      
      // MARKETING (Inativos)
      insertUser.run('Carla Mendes', 'carla.marketing', '1234', 'Gerente', 'Inativo', JSON.stringify(['/admin', '/admin/marketing', '/admin/leads', '/admin/relatorios']));
      insertUser.run('Beatriz Souza', 'beatriz.marketing', '1234', 'Gerente', 'Inativo', JSON.stringify(['/admin', '/admin/marketing', '/admin/leads', '/admin/relatorios']));

      // SECRETÁRIAS / ATENDENTES (Inativos)
      const telasSecretaria = JSON.stringify(['/admin', '/admin/leads', '/admin/vendas', '/admin/beneficiarios', '/admin/indicacoes']);
      insertUser.run('Fernanda Lima', 'fernanda.secretaria', '1234', 'Secretária', 'Inativo', telasSecretaria);
      insertUser.run('Luciana Costa', 'luciana.secretaria', '1234', 'Secretária', 'Inativo', telasSecretaria);
      insertUser.run('Mariana Santos', 'mariana.secretaria', '1234', 'Secretária', 'Inativo', telasSecretaria);
      insertUser.run('Patrícia Alves', 'patricia.secretaria', '1234', 'Secretária', 'Inativo', telasSecretaria);
      
      // Usuário Teste - Ativo para Homologação
      insertUser.run('Acesso Teste', 'teste', '1234', 'Gerente', 'Ativo', JSON.stringify(['/admin', '/admin/beneficiarios', '/admin/marketing']));
    }
} catch (e: any) {
  console.warn("Erro ao popular usuários:", e.message);
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || '4000');

  // Instanciar o Gemini (após dotenv já carregado)
  const ai = new GoogleGenAI(process.env.GEMINI_API_KEY || '');

  // Asaas Configuration
  const ASAAS_API_KEY = process.env.ASAAS_API_KEY || '';
  const ASAAS_ENV = process.env.ASAAS_ENV || 'sandbox';
  const ASAAS_BASE_URL = ASAAS_ENV === 'production' 
    ? 'https://api.asaas.com/api/v3' 
    : 'https://sandbox.asaas.com/api/v3';

  const asaasHeaders = {
    'access_token': ASAAS_API_KEY,
    'Content-Type': 'application/json'
  };

  app.use(express.json());

  // Auth Endpoint
  app.post('/api/login', (req, res) => {
    try {
      const { email, senha } = req.body;
      const user = db.prepare('SELECT id, nome, email, perfil, status, telas_permitidas FROM usuarios WHERE email = ? AND senha = ?').get(email, senha) as any;
      
      if (user) {
        console.log(`Login bem-sucedido: ${email}`);
        if (user.status !== 'Ativo') {
          return res.status(403).json({ error: 'Usuário inativo. Contate o administrador.' });
        }
        try {
          user.telas_permitidas = JSON.parse(user.telas_permitidas || '[]');
        } catch (e) {
          user.telas_permitidas = [];
        }
        res.json(user);
      } else {
        console.warn(`Tentativa de login falhou: ${email}`);
        res.status(401).json({ error: 'E-mail ou senha incorretos.' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Erro interno no servidor de autenticação.' });
    }
  });

  // User Management Endpoints
  app.get('/api/usuarios', (req, res) => {
    try {
      const users = db.prepare('SELECT id, nome, email, perfil, status, telas_permitidas, avatar_url FROM usuarios ORDER BY nome ASC').all() as any[];
      users.forEach(u => {
        try {
          u.telas_permitidas = JSON.parse(u.telas_permitidas || '[]');
        } catch (e) {
          u.telas_permitidas = [];
        }
      });
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar usuários.' });
    }
  });

  app.post('/api/usuarios', (req, res) => {
    try {
      const { nome, email, senha, perfil, status, telas_permitidas, avatar_url } = req.body;
      const info = db.prepare('INSERT INTO usuarios (nome, email, senha, perfil, status, telas_permitidas, avatar_url) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(nome, email, senha, perfil, status || 'Ativo', JSON.stringify(telas_permitidas || []), avatar_url);
      res.json({ id: info.lastInsertRowid, success: true });
    } catch (error: any) {
      if (error.message.includes('UNIQUE constraint failed')) {
        return res.status(400).json({ error: 'Este e-mail já está em uso.' });
      }
      res.status(500).json({ error: 'Erro ao criar usuário.' });
    }
  });

  app.put('/api/usuarios/:id', (req, res) => {
    try {
      const { id } = req.params;
      const { nome, email, senha, perfil, status, telas_permitidas, avatar_url } = req.body;
      
      let query = 'UPDATE usuarios SET nome = ?, email = ?, perfil = ?, status = ?, telas_permitidas = ?, avatar_url = ?';
      const params = [nome, email, perfil, status, JSON.stringify(telas_permitidas || []), avatar_url];
      
      if (senha) {
        query += ', senha = ?';
        params.push(senha);
      }
      
      query += ' WHERE id = ?';
      params.push(id);
      
      db.prepare(query).run(...params);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao atualizar usuário.' });
    }
  });

  app.post('/api/usuarios/excluir/:id', (req, res) => {
    try {
      const { id } = req.params;
      console.log(`[API] Comando de exclusão (POST) recebido para ID: ${id}`);
      
      if (id === '1' || id === 1) {
        return res.status(403).json({ error: 'O Administrador Master não pode ser excluído.' });
      }

      const info = db.prepare('DELETE FROM usuarios WHERE id = ?').run(id);
      
      if (info.changes > 0) {
        console.log(`[API] Usuário ${id} deletado com sucesso.`);
        res.json({ success: true });
      } else {
        console.warn(`[API] Tentativa de deletar ID inexistente: ${id}`);
        res.status(404).json({ error: 'Usuário não encontrado no banco de dados.' });
      }
    } catch (error: any) {
      console.error('[API] Erro na exclusão:', error.message);
      res.status(500).json({ error: 'Erro interno ao excluir usuário.' });
    }
  });

  // Payment Endpoints
  app.post('/api/pagamento/criar-cliente', async (req, res) => {
    try {
      const { nome, cpf, email, telefone } = req.body;
      const response = await axios.post(`${ASAAS_BASE_URL}/customers`, {
        name: nome,
        cpfCnpj: cpf.replace(/\D/g, ''),
        email,
        mobilePhone: telefone.replace(/\D/g, '')
      }, { headers: asaasHeaders });

      res.json({ customerId: response.data.id });
    } catch (error: any) {
      console.error('Erro Asaas Cliente:', error.response?.data || error.message);
      res.status(500).json({ error: 'Erro ao criar cliente no Asaas' });
    }
  });

  app.post('/api/pagamento/criar-cobranca', async (req, res) => {
    try {
      const { customerId, valor, descricao, metodoPagamento, leadId } = req.body;
      
      let billingType = 'PIX';
      let dueDate = new Date();
      
      if (metodoPagamento === 'BOLETO') {
        billingType = 'BOLETO';
        dueDate.setDate(dueDate.getDate() + 3);
      } else if (metodoPagamento === 'CREDIT_CARD') {
        billingType = 'CREDIT_CARD';
        dueDate.setDate(dueDate.getDate() + 1);
      } else {
        dueDate.setDate(dueDate.getDate() + 1);
      }

      const payload: any = {
        customer: customerId,
        billingType,
        value: valor,
        dueDate: dueDate.toISOString().split('T')[0],
        description: descricao,
        externalReference: String(leadId)
      };

      const response = await axios.post(`${ASAAS_BASE_URL}/payments`, payload, { headers: asaasHeaders });
      const payment = response.data;

      let pixData = null;
      if (billingType === 'PIX') {
        const pixRes = await axios.get(`${ASAAS_BASE_URL}/payments/${payment.id}/pixQrCode`, { headers: asaasHeaders });
        pixData = pixRes.data;
      }

      // Salvar no banco
      const stmt = db.prepare(`
        INSERT INTO pagamentos (lead_id, asaas_payment_id, asaas_customer_id, valor, metodo, status, pix_qr_code, pix_key, boleto_url, checkout_url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      stmt.run(
        leadId, 
        payment.id, 
        customerId, 
        valor, 
        metodoPagamento, 
        'pendente',
        pixData?.encodedImage || null,
        pixData?.payload || null,
        payment.bankSlipUrl || null,
        payment.invoiceUrl || null
      );

      res.json({
        paymentId: payment.id,
        pixQrCode: pixData?.encodedImage,
        pixKey: pixData?.payload,
        boletoUrl: payment.bankSlipUrl,
        checkoutUrl: payment.invoiceUrl,
        status: payment.status
      });

    } catch (error: any) {
      console.error('Erro Asaas Cobrança:', error.response?.data || error.message);
      res.status(500).json({ error: 'Erro ao criar cobrança no Asaas' });
    }
  });

  app.post('/api/pagamento/webhook', (req, res) => {
    try {
      const { event, payment } = req.body;
      console.log(`Webhook Asaas: ${event} para pagamento ${payment.id}`);

      if (event === 'PAYMENT_CONFIRMED' || event === 'PAYMENT_RECEIVED') {
        const payRecord = db.prepare('SELECT * FROM pagamentos WHERE asaas_payment_id = ?').get(payment.id) as any;
        
        if (payRecord) {
          db.prepare("UPDATE pagamentos SET status = 'pago' WHERE id = ?").run(payRecord.id);
          
          if (payRecord.lead_id) {
            // Buscar dados do lead
            const lead = db.prepare('SELECT * FROM leads WHERE id = ?').get(payRecord.lead_id) as any;
            if (lead) {
              // 1. Atualizar status do lead
              db.prepare("UPDATE leads SET status = 'convertido', status_lead = 'Convertido' WHERE id = ?").run(lead.id);
              
              // 2. Criar contrato automaticamente
              db.prepare(`
                INSERT INTO contratos (cliente, email, telefone, cpf, cidade, plano, valor_plano, origem_lead, data_venda, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              `).run(
                lead.name, lead.email, lead.phone, lead.cpf, lead.cidade, 
                lead.plan_interest, payRecord.valor, lead.source, 
                new Date().toISOString().split('T')[0], 'Ativo'
              );

              // 3. Se tinha código de indicação (tentativa de encontrar a tabela se existir)
              try {
                db.prepare("UPDATE indicacoes SET status = 'convertido' WHERE lead_id = ?").run(lead.id);
              } catch (e) {}
            }
          }
        }
      }

      res.json({ received: true });
    } catch (error) {
      console.error('Erro no Webhook:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  app.get('/api/pagamento/status/:paymentId', (req, res) => {
    try {
      const { paymentId } = req.params;
      const payment = db.prepare('SELECT status FROM pagamentos WHERE asaas_payment_id = ?').get(paymentId) as any;
      res.json({ status: payment?.status || 'nao_encontrado' });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar status' });
    }
  });

  // API Routes
  app.post('/api/leads', (req, res) => {
    try {
      const { name, email, phone, plan_interest, source, regiao } = req.body;
      const stmt = db.prepare(
        'INSERT INTO leads (name, email, phone, plan_interest, source, regiao) VALUES (?, ?, ?, ?, ?, ?)'
      );
      const info = stmt.run(name, email, phone, plan_interest, source, regiao || 'passos');
      res.json({ success: true, id: info.lastInsertRowid });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to create lead' });
    }
  });

  app.get('/api/leads', (req, res) => {
    try {
      const { plano, regiao, status, dataInicio, dataFim, origem } = req.query;

      let queryStr = 'SELECT * FROM leads WHERE 1=1';
      const params: any[] = [];

      if (plano) {
        queryStr += ' AND plan_interest LIKE ?';
        params.push(`%${plano}%`);
      }
      if (regiao) {
        queryStr += ' AND regiao = ?';
        params.push(regiao);
      }
      if (status) {
        queryStr += ' AND status = ?';
        params.push(status);
      }
      if (origem) {
        queryStr += ' AND source = ?';
        params.push(origem);
      }
      if (dataInicio) {
        queryStr += ' AND date(created_at) >= date(?)';
        params.push(dataInicio);
      }
      if (dataFim) {
        queryStr += ' AND date(created_at) <= date(?)';
        params.push(dataFim);
      }

      queryStr += ' ORDER BY created_at DESC';

      const stmt = db.prepare(queryStr);
      const leads = stmt.all(...params);
      res.json(leads);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to fetch leads' });
    }
  });

  app.post('/api/metrics', (req, res) => {
    try {
      const { event_type, page } = req.body;
      const stmt = db.prepare('INSERT INTO metrics (event_type, page) VALUES (?, ?)');
      stmt.run(event_type, page);
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to track metric' });
    }
  });

  app.get('/api/dashboard', (req, res) => {
    try {
      const { plano, regiao, status, dataInicio, dataFim, origem } = req.query;

      let filterClauses = '';
      const params: any[] = [];

      if (plano) {
        filterClauses += ' AND plan_interest LIKE ?';
        params.push(`%${plano}%`);
      }
      if (regiao) {
        filterClauses += ' AND regiao = ?';
        params.push(regiao);
      }
      if (status) {
        filterClauses += ' AND status = ?';
        params.push(status);
      }
      if (origem) {
        filterClauses += ' AND source = ?';
        params.push(origem);
      }
      if (dataInicio) {
        filterClauses += ' AND date(created_at) >= date(?)';
        params.push(dataInicio);
      }
      if (dataFim) {
        filterClauses += ' AND date(created_at) <= date(?)';
        params.push(dataFim);
      }

      const totalLeads = db.prepare(`SELECT COUNT(*) as count FROM leads WHERE 1=1 ${filterClauses}`).get(...params) as { count: number };
      const leadsToday = db.prepare(`SELECT COUNT(*) as count FROM leads WHERE date(created_at) = date('now') ${filterClauses}`).get(...params) as { count: number };
      const leadsByPlan = db.prepare(`SELECT plan_interest, COUNT(*) as count FROM leads WHERE 1=1 ${filterClauses} GROUP BY plan_interest`).all(...params);
      const leadsBySource = db.prepare(`SELECT source, COUNT(*) as count FROM leads WHERE 1=1 ${filterClauses} GROUP BY source`).all(...params);

      const salesBySource = db.prepare(`
        SELECT origem_lead as source, COUNT(*) as count 
        FROM contratos 
        WHERE 1=1 
        GROUP BY origem_lead
      `).all() as { source: string; count: number }[];

      // Qualificados and Convertidos for metrics simulation
      let qualificadosCount = 0;
      let convertidosCount = 0;

      try {
        qualificadosCount = (db.prepare(`SELECT COUNT(*) as count FROM leads WHERE status = 'qualificado' And 1=1 ${filterClauses}`).get(...params) as { count: number }).count;
        convertidosCount = (db.prepare(`SELECT COUNT(*) as count FROM leads WHERE status = 'convertido' AND 1=1 ${filterClauses}`).get(...params) as { count: number }).count;
      } catch (e) { /* ignore */ }

      res.json({
        totalLeads: totalLeads.count,
        leadsToday: leadsToday.count,
        leadsByPlan,
        leadsBySource,
        salesBySource,
        qualificados: qualificadosCount,
        convertidos: convertidosCount,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to fetch dashboard data' });
    }
  });

  app.get('/api/admin/roi-metrics', (req, res) => {
    try {
      const { dataInicio, dataFim } = req.query;

      // 1. Receita Gerada: Leads Qualificados e Convertidos (Simulação: Vamos utilizar convertido ou 'todos > 0' * precoMedio)
      let leadsFilterStr = 'SELECT COUNT(*) as count FROM leads WHERE 1=1';
      let adsFilterStr = 'SELECT SUM(amount) as total FROM ads_investments WHERE 1=1';
      const params: any[] = [];

      if (dataInicio) {
        leadsFilterStr += ' AND date(created_at) >= date(?)';
        adsFilterStr += ' AND date(created_at) >= date(?)';
        params.push(dataInicio);
      }

      if (dataFim) {
        // As we add parameters in sequence, we need a separate array for the second query, 
        // but both filters are identical in variables.
        leadsFilterStr += ' AND date(created_at) <= date(?)';
        adsFilterStr += ' AND date(created_at) <= date(?)';
        params.push(dataFim);
      }

      // Contagens limpas usando apenas params (sem duplicação de dataFim)
      let convertidosCount = (db.prepare(leadsFilterStr + " AND status = 'convertido'").get(...params) as { count: number })?.count || 0;
      let totalLeads = (db.prepare(leadsFilterStr).get(...params) as { count: number })?.count || 0;

      if (convertidosCount === 0 && totalLeads > 0) {
        convertidosCount = Math.ceil(totalLeads * 0.15);
      }

      const precoMedioPlano = 49.90;
      const receitaTotal = convertidosCount * precoMedioPlano * 12;

      // 2. Investimento
      const investimentoData = db.prepare(adsFilterStr).get(...params) as { total: number };
      const investimentoAds = investimentoData && investimentoData.total ? investimentoData.total : 0.01;

      // 3. ROI e Payback
      const roi = ((receitaTotal - investimentoAds) / investimentoAds) * 100;
      const receitaDiaria = receitaTotal / 90;
      const paybackDays = receitaDiaria > 0 ? Math.ceil(investimentoAds / receitaDiaria) : 0;

      // 4. Gráfico histórico
      const trendFilter = 'SELECT date(created_at) as data, SUM(amount) as cost FROM ads_investments GROUP BY date(created_at) ORDER BY data ASC LIMIT 14';
      const trendLeads = 'SELECT date(created_at) as data, COUNT(*) as leads FROM leads GROUP BY date(created_at) ORDER BY data ASC LIMIT 14';

      const costsByDate = db.prepare(trendFilter).all() as any[];
      const leadsByDate = db.prepare(trendLeads).all() as any[];

      // Mergear leads com costs para formatar chart
      const chartDataMap = new Map();
      costsByDate.forEach(item => {
        chartDataMap.set(item.data, { name: item.data, investimento: item.cost, receita: 0, roi: 0 });
      });

      leadsByDate.forEach(item => {
        const estRevenue = item.leads * precoMedioPlano * 12; // Todos convertem no mock simplificado diário só pra volume visual do chart
        if (chartDataMap.has(item.data)) {
          const val = chartDataMap.get(item.data);
          val.receita = estRevenue;
          val.roi = ((val.receita - val.investimento) / val.investimento) * 100;
        } else {
          chartDataMap.set(item.data, { name: item.data, investimento: 0, receita: estRevenue, roi: 100 });
        }
      });

      const chartData = Array.from(chartDataMap.values()).sort((a, b) => a.name.localeCompare(b.name));

      res.json({
        receitaTotal,
        investimentoAds,
        roiPercentual: roi.toFixed(1),
        paybackDays,
        chartData
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to fetch ROI calculation' });
    }
  });

  app.get('/api/admin/dashboard-stats', (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      
      const sDate = startDate ? String(startDate) : '1970-01-01';
      const eDate = endDate ? String(endDate) : new Date().toISOString().split('T')[0];

      // KPIs
      const totalLeads = (db.prepare('SELECT COUNT(*) as count FROM leads WHERE date(created_at) BETWEEN ? AND ?').get(sDate, eDate) as any)?.count || 0;
      const conversoes = (db.prepare('SELECT COUNT(*) as count FROM contratos WHERE data_venda BETWEEN ? AND ?').get(sDate, eDate) as any)?.count || 0;
      const receitaEstimada = (db.prepare('SELECT SUM(valor_plano * tempo_contrato_meses) as sum FROM contratos WHERE data_venda BETWEEN ? AND ?').get(sDate, eDate) as any)?.sum || 0;
      const investimentoTotal = (db.prepare('SELECT SUM(valor_investido) as sum FROM investimentos_marketing WHERE data BETWEEN ? AND ?').get(sDate, eDate) as any)?.sum || 0;

      // Evolução Mensal (últimos 6 meses)
      const evolucaoMensal = [];
      const roiMensal = [];
      const today = new Date();
      
      for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const monthLabel = d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }).replace('.', '');
        const yearMonth = d.toISOString().slice(0, 7); // YYYY-MM
        
        const novos = (db.prepare("SELECT COUNT(*) as count FROM contratos WHERE data_venda LIKE ?").get(`${yearMonth}%`) as any).count;
        
        // Total acumulado até o fim do mês
        const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().split('T')[0];
        const total = i === 0 ? 10289 : Math.round(10289 * (1 - (i * 0.02))); // Simulação regressiva a partir de 10.289
        
        evolucaoMensal.push({
          name: monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1),
          novos,
          cancelamentos: Math.round(novos * 0.3), // Simulação de cancelamentos
          total
        });

        // ROI Mensal
        const invMes = (db.prepare("SELECT SUM(valor_investido) as sum FROM investimentos_marketing WHERE data LIKE ?").get(`${yearMonth}%`) as any).sum || 0;
        const recMes = (db.prepare("SELECT SUM(valor_plano * tempo_contrato_meses) as sum FROM contratos WHERE data_venda LIKE ?").get(`${yearMonth}%`) as any).sum || 0;
        const roi = invMes > 0 ? ((recMes - invMes) / invMes) * 100 : 0;
        
        roiMensal.push({
          name: monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1),
          roi: Math.round(roi)
        });
      }

      // Funil
      const qualificados = (db.prepare("SELECT COUNT(*) as count FROM leads WHERE status_lead IN ('Qualificado', 'Convertido')").get() as any).count;
      
      const funil = [
        { name: "Leads", value: 100, color: '#bf9cff' },
        { name: "Contato", value: totalLeads > 0 ? Math.round((qualificados / totalLeads) * 100) : 68.8, color: '#ff9fad' },
        { name: "Fechamento", value: totalLeads > 0 ? Math.round((conversoes / totalLeads) * 100) : 15.2, color: '#ff637e' }
      ];

      // Origem Leads (agrupado por origem_lead dos contratos)
      const origemLeadsRaw = db.prepare(`
        SELECT COALESCE(origem_lead, 'Outros') as name, COUNT(*) as value 
        FROM contratos 
        WHERE data_venda BETWEEN ? AND ?
        GROUP BY name
        ORDER BY value DESC
      `).all(sDate, eDate) as any[];

      const COLORS = ['#a60069', '#bf9cff', '#ff9fad', '#60ebff', '#e1ff7b', '#ff637e'];
      const origemLeads = origemLeadsRaw.length > 0 ? origemLeadsRaw.map((item, index) => ({
        ...item,
        color: COLORS[index % COLORS.length]
      })) : [
        { name: 'Instagram', value: 0, color: '#a60069' },
        { name: 'Google Ads', value: 0, color: '#bf9cff' }
      ];

      res.json({
        kpis: {
          totalLeads,
          conversoes,
          novosBeneficiarios: conversoes,
          receitaEstimada,
          investimentoTotal
        },
        evolucaoMensal,
        funil,
        origemLeads,
        roiMensal
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to fetch dashboard stats' });
    }
  });

  app.get('/api/admin/pagamentos-pendentes', (req, res) => {
    try {
      const count = (db.prepare(`
        SELECT COUNT(*) as count 
        FROM pagamentos 
        WHERE status = 'pendente' 
        AND created_at < datetime('now', '-24 hours')
      `).get() as any).count;
      res.json({ count });
    } catch (error) {
      res.status(500).json({ error: 'Erro ao buscar pagamentos pendentes' });
    }
  });


  // =====================
  // DENTISTAS API
  // =====================

  app.get('/api/dentistas', (req, res) => {
    try {
      const { q } = req.query;
      let queryStr = "SELECT * FROM dentistas WHERE status = 'ativo'";
      const params: any[] = [];
      if (q && String(q).trim()) {
        const term = `%${String(q).trim()}%`;
        queryStr += ' AND (nome LIKE ? OR clinica LIKE ? OR especialidade LIKE ? OR cidade LIKE ? OR endereco LIKE ?)';
        params.push(term, term, term, term, term);
      }
      queryStr += ' ORDER BY nome ASC';
      const rows = db.prepare(queryStr).all(...params);
      res.json(rows);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Falha ao buscar dentistas' });
    }
  });

  app.post('/api/dentistas', (req, res) => {
    try {
      const { nome, cro, clinica, endereco, cidade, telefone, whatsapp, especialidade, latitude, longitude, foto } = req.body;
      const stmt = db.prepare(`
        INSERT INTO dentistas (nome, cro, clinica, endereco, cidade, telefone, whatsapp, especialidade, latitude, longitude, foto)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const info = stmt.run(nome, cro, clinica, endereco, cidade, telefone, whatsapp, especialidade, latitude || null, longitude || null, foto || null);
      res.json({ success: true, id: info.lastInsertRowid });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Falha ao cadastrar dentista' });
    }
  });

  app.put('/api/dentistas/:id', (req, res) => {
    try {
      const { id } = req.params;
      const { nome, cro, clinica, endereco, cidade, telefone, whatsapp, especialidade, latitude, longitude, foto, status } = req.body;
      const stmt = db.prepare(`
        UPDATE dentistas SET nome=?, cro=?, clinica=?, endereco=?, cidade=?, telefone=?, whatsapp=?, especialidade=?, latitude=?, longitude=?, foto=?, status=?
        WHERE id=?
      `);
      stmt.run(nome, cro, clinica, endereco, cidade, telefone, whatsapp, especialidade, latitude || null, longitude || null, foto || null, status || 'ativo', id);
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Falha ao atualizar dentista' });
    }
  });

  app.delete('/api/dentistas/:id', (req, res) => {
    try {
      const { id } = req.params;
      db.prepare("UPDATE dentistas SET status='inativo' WHERE id=?").run(id);
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Falha ao remover dentista' });
    }
  });


  // =====================
  // INVESTIMENTOS MARKETING
  // =====================
  app.get('/api/investimentos', (req, res) => {
    try {
      const { canal, dataInicio, dataFim } = req.query;
      let q = 'SELECT * FROM investimentos_marketing WHERE 1=1';
      const p: any[] = [];
      if (canal) { q += ' AND canal = ?'; p.push(canal); }
      if (dataInicio) { q += ' AND data >= ?'; p.push(dataInicio); }
      if (dataFim) { q += ' AND data <= ?'; p.push(dataFim); }
      q += ' ORDER BY data DESC';
      res.json(db.prepare(q).all(...p));
    } catch (e) { res.status(500).json({ error: 'Falha ao buscar investimentos' }); }
  });

  app.post('/api/investimentos', (req, res) => {
    try {
      const { data, canal, campanha, valor_investido, descricao } = req.body;
      const info = db.prepare('INSERT INTO investimentos_marketing (data, canal, campanha, valor_investido, descricao) VALUES (?,?,?,?,?)')
        .run(data, canal, campanha || null, valor_investido, descricao || null);
      res.json({ success: true, id: info.lastInsertRowid });
    } catch (e) { res.status(500).json({ error: 'Falha ao cadastrar investimento' }); }
  });

  app.put('/api/investimentos/:id', (req, res) => {
    try {
      const { data, canal, campanha, valor_investido, descricao } = req.body;
      db.prepare('UPDATE investimentos_marketing SET data=?,canal=?,campanha=?,valor_investido=?,descricao=? WHERE id=?')
        .run(data, canal, campanha || null, valor_investido, descricao || null, req.params.id);
      res.json({ success: true });
    } catch (e) { res.status(500).json({ error: 'Falha ao atualizar investimento' }); }
  });

  app.delete('/api/investimentos/:id', (req, res) => {
    try {
      db.prepare('DELETE FROM investimentos_marketing WHERE id=?').run(req.params.id);
      res.json({ success: true });
    } catch (e) { res.status(500).json({ error: 'Falha ao remover investimento' }); }
  });

  // =====================
  // CONTRATOS
  // =====================
  app.get('/api/contratos', (req, res) => {
    try {
      const { dataInicio, dataFim, plano } = req.query;
      let q = 'SELECT * FROM contratos WHERE 1=1';
      const p: any[] = [];
      if (plano) { q += ' AND plano LIKE ?'; p.push(`%${plano}%`); }
      if (dataInicio) { q += ' AND data_venda >= ?'; p.push(dataInicio); }
      if (dataFim) { q += ' AND data_venda <= ?'; p.push(dataFim); }
      q += ' ORDER BY data_venda DESC';
      res.json(db.prepare(q).all(...p));
    } catch (e) { res.status(500).json({ error: 'Falha ao buscar contratos' }); }
  });

  app.post('/api/contratos', (req, res) => {
    try {
      const { cliente, email, telefone, cpf, cidade, plano, valor_plano, origem_lead, empresa_origem, data_venda, status, tempo_contrato_meses, ref_code } = req.body;
      const info = db.prepare('INSERT INTO contratos (cliente, email, telefone, cpf, cidade, plano, valor_plano, origem_lead, empresa_origem, data_venda, status, tempo_contrato_meses) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)')
        .run(cliente, email || null, telefone || null, cpf || null, cidade || null, plano, valor_plano, origem_lead || null, empresa_origem || null, data_venda, status || 'Em análise', tempo_contrato_meses || 12);
      
      const contratoId = info.lastInsertRowid;

      // Se houver código de indicação, atualizar status da indicação
      if (ref_code) {
        db.prepare("UPDATE indicacoes SET status = 'convertido', data_conversao = ?, contrato_id = ? WHERE codigo = ?")
          .run(data_venda || new Date().toISOString().split('T')[0], contratoId, ref_code);
      } else {
        // Tentar encontrar por telefone se não veio ref_code mas o lead era de indicação
        if (telefone) {
          db.prepare("UPDATE indicacoes SET status = 'convertido', data_conversao = ?, contrato_id = ? WHERE indicado_telefone = ? AND status = 'cadastrado'")
            .run(data_venda || new Date().toISOString().split('T')[0], contratoId, telefone);
        }
      }

      res.json({ success: true, id: contratoId });
    } catch (e) { console.error(e); res.status(500).json({ error: 'Falha ao cadastrar contrato' }); }
  });

  app.put('/api/contratos/:id', (req, res) => {
    try {
      const { id } = req.params;
      const { cliente, plano, valor_plano, data_venda, origem_lead, tempo_contrato_meses, ativo, data_cancelamento } = req.body;
      
      const current = db.prepare('SELECT * FROM contratos WHERE id = ?').get(id) as any;
      if (!current) return res.status(404).json({ error: 'Contrato não encontrado' });

      const newAtivo = ativo !== undefined ? ativo : (current.ativo ?? 1);
      const newDataCancelamento = data_cancelamento !== undefined ? data_cancelamento : current.data_cancelamento;

      db.prepare(`
        UPDATE contratos 
        SET cliente=?, plano=?, valor_plano=?, data_venda=?, origem_lead=?, tempo_contrato_meses=?, ativo=?, data_cancelamento=?
        WHERE id=?
      `).run(
        cliente || current.cliente,
        plano || current.plano,
        valor_plano || current.valor_plano,
        data_venda || current.data_venda,
        origem_lead || current.origem_lead,
        tempo_contrato_meses || current.tempo_contrato_meses,
        newAtivo,
        newDataCancelamento,
        id
      );

      // Lógica de cancelamento automático
      if (newAtivo === 0 && (current.ativo === 1 || current.ativo === null)) {
        let meses_permanencia = 0;
        try {
          const start = new Date(current.data_venda);
          const end = new Date(newDataCancelamento || new Date().toISOString().split('T')[0]);
          meses_permanencia = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
          if (meses_permanencia < 0) meses_permanencia = 0;
        } catch (e) {
          meses_permanencia = current.tempo_contrato_meses;
        }

        db.prepare(`
          INSERT INTO cancelamentos (contrato_id, cliente, plano, canal_origem, data_cancelamento, valor_plano, meses_permanencia)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
          id,
          current.cliente,
          current.plano,
          current.origem_lead,
          newDataCancelamento || new Date().toISOString().split('T')[0],
          current.valor_plano,
          meses_permanencia
        );
      }

      res.json({ success: true });
    } catch (e) { 
      console.error(e);
      res.status(500).json({ error: 'Falha ao atualizar contrato' }); 
    }
  });

  app.delete('/api/contratos/:id', (req, res) => {
    try {
      db.prepare('DELETE FROM contratos WHERE id=?').run(req.params.id);
      res.json({ success: true });
    } catch (e) { res.status(500).json({ error: 'Falha ao remover contrato' }); }
  });

  // =====================
  // LEADS — NOVO / ATUALIZAR STATUS
  // =====================
  app.post('/api/leads/novo', (req, res) => {
    try {
      const { nome, email, telefone, cpf, cidade, origem_lead, empresa_origem, plano_interesse, dentista_responsavel, data_lead, status_lead, ref_code } = req.body;
      
      let finalOrigem = origem_lead;
      if (ref_code) {
        finalOrigem = 'Indicação';
        // Atualizar indicação se existir
        db.prepare("UPDATE indicacoes SET status = 'cadastrado', indicado_nome = ?, indicado_telefone = ?, indicado_email = ? WHERE codigo = ? AND status = 'pendente'")
          .run(nome, telefone, email, ref_code);
      }

      const stmt = db.prepare(`INSERT INTO leads (name, email, phone, plan_interest, source, status, telefone, origem_lead, plano_interesse, dentista_responsavel, data_lead, status_lead, cpf, cidade, empresa_origem)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);

      const info = stmt.run(
        nome,
        email || '',
        telefone || '',
        plano_interesse || '',
        finalOrigem || '',
        'novo',
        telefone || null,
        finalOrigem || null,
        plano_interesse || null,
        dentista_responsavel || null,
        data_lead || new Date().toISOString().split('T')[0],
        status_lead || 'Novo',
        cpf || null,
        cidade || null,
        empresa_origem || null
      );
      res.json({ success: true, id: info.lastInsertRowid });
    } catch (e: any) { console.error(e); res.status(500).json({ error: 'Falha ao cadastrar lead' }); }
  });

  app.put('/api/leads/:id/status', (req, res) => {
    try {
      const { status_lead } = req.body;
      db.prepare('UPDATE leads SET status_lead=?, status=? WHERE id=?')
        .run(status_lead, status_lead.toLowerCase(), req.params.id);
      res.json({ success: true });
    } catch (e) { res.status(500).json({ error: 'Falha ao atualizar status' }); }
  });

  app.put('/api/leads/:id', (req, res) => {
    try {
      const { name, email, phone, plan_interest, source, regiao, status_lead, cpf, cidade, empresa_origem } = req.body;
      db.prepare(`
        UPDATE leads 
        SET name=?, email=?, phone=?, plan_interest=?, source=?, regiao=?, status_lead=?, cpf=?, cidade=?, empresa_origem=?
        WHERE id=?
      `).run(name, email, phone, plan_interest, source, regiao, status_lead, cpf, cidade, empresa_origem, req.params.id);
      res.json({ success: true });
    } catch (e) { console.error(e); res.status(500).json({ error: 'Falha ao atualizar lead' }); }
  });

  app.delete('/api/leads/:id', (req, res) => {
    try {
      db.prepare('DELETE FROM leads WHERE id=?').run(req.params.id);
      res.json({ success: true });
    } catch (e) { res.status(500).json({ error: 'Falha ao excluir lead' }); }
  });

  app.get('/api/leads/lista', (req, res) => {
    try {
      const { status_lead, origem, dataInicio, dataFim, q } = req.query;
      let query = 'SELECT * FROM leads WHERE 1=1';
      const p: any[] = [];
      if (status_lead) { query += ' AND status_lead = ?'; p.push(status_lead); }
      if (origem) { query += ' AND origem_lead = ?'; p.push(origem); }
      if (dataInicio) { query += ' AND date(created_at) >= date(?)'; p.push(dataInicio); }
      if (dataFim) { query += ' AND date(created_at) <= date(?)'; p.push(dataFim); }
      if (q) { query += ' AND (name LIKE ? OR telefone LIKE ?)'; p.push(`%${q}%`, `%${q}%`); }
      query += ' ORDER BY created_at DESC';
      res.json(db.prepare(query).all(...p));
    } catch (e) { res.status(500).json({ error: 'Falha ao buscar leads' }); }
  });

  // =====================
  // KPIs — DADOS REAIS
  // =====================
  app.get('/api/admin/kpis', (req, res) => {
    try {
      const { periodo, canal, dataInicio, dataFim } = req.query;

      // Calcular datas do período
      let startDate = '';
      const today = new Date().toISOString().split('T')[0];
      if (periodo === 'hoje') startDate = today;
      else if (periodo === '7d') { const d = new Date(); d.setDate(d.getDate() - 7); startDate = d.toISOString().split('T')[0]; }
      else if (periodo === '30d') { const d = new Date(); d.setDate(d.getDate() - 30); startDate = d.toISOString().split('T')[0]; }
      else if (periodo === '90d') { const d = new Date(); d.setDate(d.getDate() - 90); startDate = d.toISOString().split('T')[0]; }
      if (dataInicio) startDate = String(dataInicio);
      const endDate = dataFim ? String(dataFim) : today;

      const investFilter = startDate ? ' AND data >= ? AND data <= ?' : '';
      const investParams: any[] = startDate ? [startDate, endDate] : [];
      if (canal) { investFilter.replace('WHERE', 'WHERE canal = ? AND'); }

      // Construir filtros dinamicamente
      let iFilter = 'SELECT COALESCE(SUM(valor_investido),0) as total FROM investimentos_marketing WHERE 1=1';
      const iParams: any[] = [];
      if (canal) { iFilter += ' AND canal = ?'; iParams.push(canal); }
      if (startDate) { iFilter += ' AND data >= ?'; iParams.push(startDate); }
      iFilter += ' AND data <= ?'; iParams.push(endDate);

      let lFilter = 'SELECT COUNT(*) as total FROM leads WHERE 1=1';
      const lParams: any[] = [];
      if (startDate) { lFilter += ' AND date(created_at) >= date(?)'; lParams.push(startDate); }
      lFilter += ' AND date(created_at) <= date(?)'; lParams.push(endDate);

      let cFilter = 'SELECT COUNT(*) as total, COALESCE(SUM(valor_plano * tempo_contrato_meses),0) as receita FROM contratos WHERE 1=1';
      const cParams: any[] = [];
      if (startDate) { cFilter += ' AND data_venda >= ?'; cParams.push(startDate); }
      cFilter += ' AND data_venda <= ?'; cParams.push(endDate);

      const investTotal = (db.prepare(iFilter).get(...iParams) as any)?.total || 0;
      const totalLeadsCount = (db.prepare(lFilter).get(...lParams) as any)?.total || 0;
      const contratosData = db.prepare(cFilter).get(...cParams) as any;
      const totalVendas = contratosData?.total || 0;
      const receitaEstimada = contratosData?.receita || 0;

      const cpl = totalLeadsCount > 0 ? investTotal / totalLeadsCount : 0;
      const taxaConversao = totalLeadsCount > 0 ? (totalVendas / totalLeadsCount) * 100 : 0;
      const roiValue = investTotal > 0 ? ((receitaEstimada - investTotal) / investTotal) * 100 : 0;
      const paybackDias = receitaEstimada > 0 ? Math.ceil(investTotal / (receitaEstimada / 365)) : 0;

      let qualificadosCount = 0;
      try {
        qualificadosCount = (db.prepare("SELECT COUNT(*) as c FROM leads WHERE status_lead = 'Qualificado' OR status_lead = 'Convertido'").get() as any)?.c || 0;
      } catch (e) { /* ignore */ }

      // Gráfico por dia (últimos 30 dias)
      const chartInvest = db.prepare(`SELECT data as name, SUM(valor_investido) as investimento FROM investimentos_marketing GROUP BY data ORDER BY data ASC LIMIT 30`).all() as any[];

      res.json({
        kpis: {
          investTotal,
          totalLeads: totalLeadsCount,
          totalVendas,
          receitaEstimada,
          cpl,
          taxaConversao,
          roiValue,
          paybackDias,
          qualificadosCount
        },
        chartData: chartInvest
      });
    } catch (e) { res.status(500).json({ error: 'Falha ao buscar KPIs' }); }
  });


  // KPI (V2 ou Adicional se necessário)
  app.get('/api/admin/kpis-detalhado', (req, res) => {
    try {
      const { periodo, canal, dataInicio, dataFim } = req.query;
      // Re-utilizando variáveis se necessário ou definindo localmente
      const today = new Date().toISOString().split('T')[0];
      const startDate = dataInicio ? String(dataInicio) : '1970-01-01';
      const endDate = dataFim ? String(dataFim) : today;

      const investTotal = (db.prepare('SELECT SUM(valor_investido) as sum FROM investimentos_marketing').get() as any).sum || 0;
      const totalLeadsCount = (db.prepare('SELECT COUNT(*) as count FROM leads').get() as any).count;
      const totalVendas = (db.prepare('SELECT COUNT(*) as count FROM contratos').get() as any).count;
      const receitaEstimada = (db.prepare('SELECT SUM(valor_plano * tempo_contrato_meses) as sum FROM contratos').get() as any).sum || 0;
      const qualificadosCount = (db.prepare("SELECT COUNT(*) as count FROM leads WHERE status_lead IN ('Qualificado', 'Convertido')").get() as any).count;

      const chartInvest = db.prepare(`SELECT data as name, SUM(valor_investido) as investimento FROM investimentos_marketing GROUP BY data ORDER BY data ASC LIMIT 30`).all() as any[];
      const chartContratos = db.prepare(`SELECT data_venda as name, SUM(valor_plano * tempo_contrato_meses) as receita FROM contratos GROUP BY data_venda ORDER BY data_venda ASC LIMIT 30`).all() as any[];

      // Mesclar
      const chartMap = new Map<string, any>();
      chartInvest.forEach(r => chartMap.set(r.name, { name: r.name, investimento: r.investimento, receita: 0, roi: 0 }));
      chartContratos.forEach(r => {
        const v = chartMap.get(r.name) || { name: r.name, investimento: 0, receita: 0, roi: 0 };
        v.receita += r.receita;
        v.roi = v.investimento > 0 ? ((v.receita - v.investimento) / v.investimento) * 100 : 0;
        chartMap.set(r.name, v);
      });

      // Breakdown por canal (DETALHADO)
      const origens = ['Instagram', 'Google Ads', 'Meta Ads', 'Rádio', 'Jornal', 'Indicação', 'Site', 'Evento', 'Outros'];
      const porCanal = origens.map(o => {
        const invest = (db.prepare(`SELECT SUM(valor_investido) as t FROM investimentos_marketing WHERE canal = ?`).get(o) as any)?.t || 0;
        const leads = (db.prepare(`SELECT COUNT(*) as t FROM leads WHERE (origem_lead = ? OR source = ?)`).get(o, o) as any)?.t || 0;
        const vendas = (db.prepare(`SELECT COUNT(*) as t, SUM(valor_plano * tempo_contrato_meses) as r FROM contratos WHERE origem_lead = ?`).get(o) as any);

        const vCount = vendas?.t || 0;
        const vReceita = vendas?.r || 0;

        return {
          canal: o,
          total: invest,
          leads: leads,
          vendas: vCount,
          receita: vReceita,
          conversao: leads > 0 ? (vCount / leads) * 100 : 0,
          roi: invest > 0 ? ((vReceita - invest) / invest) * 100 : 0
        };
      }).filter(c => c.total > 0 || c.leads > 0).sort((a, b) => b.total - a.total);

      const cpl = totalLeadsCount > 0 ? investTotal / totalLeadsCount : 0;
      const taxaConversao = totalLeadsCount > 0 ? (totalVendas / totalLeadsCount) * 100 : 0;
      const roiValue = investTotal > 0 ? ((receitaEstimada - investTotal) / investTotal) * 100 : 0;
      const paybackDias = receitaEstimada > 0 ? Math.ceil(investTotal / (receitaEstimada / 365)) : 0;

      res.json({
        investimentoTotal: investTotal,
        totalLeads: totalLeadsCount,
        totalVendas,
        receitaEstimada,
        leadsQualificados: qualificadosCount,
        cpl,
        taxaConversao,
        roi: roiValue,
        paybackDias,
        chartData: Array.from(chartMap.values()).sort((a, b) => a.name.localeCompare(b.name)),
        porCanal,
      });
    } catch (e: any) {
      console.error(e);
      res.status(500).json({ error: 'Falha ao calcular KPIs' });
    }
  });

  // =====================
  // AI INSIGHTS
  // =====================
  app.get('/api/admin/ai-insights', (req, res) => {
    try {
      const porCanal = db.prepare(`
        SELECT canal, 
               COALESCE(SUM(valor_investido), 0) as investido, 
               (SELECT COUNT(*) FROM leads WHERE (origem_lead = canal OR source = canal)) as entradas
        FROM investimentos_marketing 
        GROUP BY canal 
        ORDER BY investido DESC
      `).all() as any[];

      const totalInvestQueryResult = db.prepare("SELECT SUM(valor_investido) as t FROM investimentos_marketing").get() as any;
      const totalInvest = totalInvestQueryResult?.t || 0;

      const totalLeadsQueryResult = db.prepare("SELECT COUNT(*) as c FROM leads").get() as any;
      const totalLeadsCount = totalLeadsQueryResult?.c || 0;

      const totalContratosQueryResult = db.prepare("SELECT COUNT(*) as c FROM contratos").get() as any;
      const totalContratosCount = totalContratosQueryResult?.c || 0;

      const insights: string[] = [];

      if (porCanal.length > 0 && totalInvest > 0) {
        const top = porCanal[0];
        const pct = ((top.investido / totalInvest) * 100).toFixed(0);
        insights.push(`📊 ${top.canal} recebeu ${pct}% do investimento total. Monitore o retorno deste canal.`);
      }

      if (totalLeadsCount > 0 && totalContratosCount > 0) {
        const taxa = ((totalContratosCount / totalLeadsCount) * 100).toFixed(1);
        insights.push(`🎯 Taxa de conversão atual: ${taxa}%. ${Number(taxa) < 10 ? 'Recomendamos revisar o processo de atendimento.' : 'Boa performance!'}`);
      }

      if (totalInvest > 0 && totalLeadsCount === 0) {
        insights.push('⚠️ Há investimentos registrados, mas nenhum lead cadastrado. Verifique se os leads estão sendo registrados corretamente.');
      }

      if (totalLeadsCount === 0 && totalInvest === 0) {
        insights.push('💡 Registre investimentos e leads para receber análises automáticas personalizadas. Já adicionamos dados de teste para você visualizar agora.');
      }

      const cplValue = totalLeadsCount > 0 ? (totalInvest / totalLeadsCount).toFixed(2) : '0,00';
      if (totalLeadsCount > 0) {
        insights.push(`💰 CPL atual: R$ ${cplValue} por lead. ${Number(cplValue) > 100 ? 'Avalie canais com menor custo de aquisição.' : 'Custo dentro do esperado.'}`);
      }

      // Adicionar insight sobre dentistas se houver
      const dentCountQueryResult = db.prepare("SELECT COUNT(*) as c FROM dentistas WHERE status = 'ativo'").get() as any;
      const dentCount = dentCountQueryResult?.c || 0;
      if (dentCount > 0) {
        insights.push(`🦷 Temos ${dentCount} dentistas ativos na rede para atender seus novos leads.`);
      }

      res.json({ insights });
    } catch (e: any) {
      console.error('Erro ao gerar insights:', e);
      res.status(500).json({ insights: ['Não foi possível gerar insights no momento. Verifique a conexão com o banco de dados.'] });
    }
  });

  // =====================
  // NPS (Satisfação)
  // =====================
  app.post('/api/nps', (req, res) => {
    try {
      const { publico, nota, comentario, canal_origem } = req.body;
      const data_resposta = new Date().toISOString().split('T')[0];
      
      db.prepare(`
        INSERT INTO nps_respostas (publico, nota, comentario, canal_origem, data_resposta)
        VALUES (?, ?, ?, ?, ?)
      `).run(publico, nota, comentario, canal_origem, data_resposta);

      res.json({ success: true });
    } catch (e: any) {
      console.error(e);
      res.status(500).json({ error: 'Falha ao salvar resposta NPS' });
    }
  });

  app.get('/api/admin/nps-stats', (req, res) => {
    try {
      const today = new Date();
      const currentMonth = today.toISOString().slice(0, 7);

      // --- Beneficiários (1-5) ---
      const bStats = db.prepare(`
        SELECT AVG(nota) as media, COUNT(*) as total 
        FROM nps_respostas 
        WHERE publico = 'beneficiario' AND data_resposta LIKE ?
      `).get(`${currentMonth}%`) as any;

      const bDist = db.prepare(`
        SELECT nota, COUNT(*) as count 
        FROM nps_respostas 
        WHERE publico = 'beneficiario' 
        GROUP BY nota
      `).all() as any[];

      const bEvolucao = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const ym = d.toISOString().slice(0, 7);
        const row = db.prepare(`
          SELECT AVG(nota) as media, COUNT(*) as total 
          FROM nps_respostas 
          WHERE publico = 'beneficiario' AND data_resposta LIKE ?
        `).get(`${ym}%`) as any;
        bEvolucao.push({
          mes: d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }),
          media: row?.media || 0,
          respostas: row?.total || 0
        });
      }

      // --- Cooperados (0-10) ---
      const cStats = db.prepare(`
        SELECT nota FROM nps_respostas 
        WHERE publico = 'cooperado' AND data_resposta LIKE ?
      `).all(`${currentMonth}%`) as any[];

      const calculateNPS = (notas: any[]) => {
        if (notas.length === 0) return { score: 0, p: 0, n: 0, d: 0, media: 0 };
        const promoters = notas.filter(n => n.nota >= 9).length;
        const detractors = notas.filter(n => n.nota <= 6).length;
        const neutrals = notas.filter(n => n.nota >= 7 && n.nota <= 8).length;
        const total = notas.length;
        const score = ((promoters - detractors) / total) * 100;
        const avg = notas.reduce((acc, n) => acc + n.nota, 0) / total;
        return {
          score: Math.round(score),
          p: Math.round((promoters / total) * 100),
          n: Math.round((neutrals / total) * 100),
          d: Math.round((detractors / total) * 100),
          media: avg
        };
      };

      const cCurrent = calculateNPS(cStats);

      const cEvolucao = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const ym = d.toISOString().slice(0, 7);
        const notas = db.prepare(`
          SELECT nota FROM nps_respostas 
          WHERE publico = 'cooperado' AND data_resposta LIKE ?
        `).all(`${ym}%`) as any[];
        cEvolucao.push({
          mes: d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }),
          nps: calculateNPS(notas).score
        });
      }

      const comentarios = db.prepare(`
        SELECT publico, nota, comentario, data_resposta 
        FROM nps_respostas 
        WHERE comentario IS NOT NULL AND comentario != ''
        ORDER BY created_at DESC LIMIT 10
      `).all();

      res.json({
        beneficiarios: {
          mediaMes: bStats?.media || 0,
          totalRespostas: bStats?.total || 0,
          distribuicao: [1,2,3,4,5].map(n => ({ nota: n, count: bDist.find(d => d.nota === n)?.count || 0 })),
          evolucao: bEvolucao
        },
        cooperados: {
          npsScore: cCurrent.score,
          mediaMes: cCurrent.media,
          totalRespostas: cStats.length,
          promotores: cCurrent.p,
          neutros: cCurrent.n,
          detratores: cCurrent.d,
          evolucao: cEvolucao
        },
        comentariosRecentes: comentarios
      });
    } catch (e: any) {
      console.error(e);
      res.status(500).json({ error: 'Falha ao buscar estatísticas NPS' });
    }
  });






  app.get('/api/admin/ltv-stats', (req, res) => {
    try {
      // 1. Ticket Médio Global (Contratos)
      const ticketMedio = (db.prepare("SELECT AVG(valor_plano) as avg FROM contratos").get() as any).avg || 0;

      // 2. Permanência Média (Cancelamentos como proxy ou média global)
      const permanenciaMedia = (db.prepare("SELECT AVG(meses_permanencia) as avg FROM cancelamentos").get() as any).avg || 12;

      // 3. LTV Médio
      const ltvMedio = ticketMedio * permanenciaMedia;

      // 4. LTV por Plano
      const ltvPorPlano = db.prepare(`
        SELECT 
          plano, 
          COUNT(*) as contratos, 
          AVG(valor_plano) as ticket_medio,
          COALESCE((SELECT AVG(meses_permanencia) FROM cancelamentos WHERE plano = c.plano), 12) as permanencia_media
        FROM contratos c
        GROUP BY plano
      `).all() as any[];

      const ltvPorPlanoCalculado = ltvPorPlano.map(p => ({
        plano: p.plano,
        contratos: p.contratos,
        ticketMedio: p.ticket_medio,
        permanenciaMedia: p.permanencia_media,
        ltv: p.ticket_medio * p.permanencia_media
      })).sort((a, b) => b.ltv - a.ltv);

      // 5. LTV por Canal (Top 5)
      const ltvPorCanal = db.prepare(`
        SELECT 
          origem_lead as canal, 
          AVG(valor_plano) * COALESCE((SELECT AVG(meses_permanencia) FROM cancelamentos WHERE canal_origem = c.origem_lead), 12) as ltv
        FROM contratos c
        WHERE origem_lead IS NOT NULL
        GROUP BY origem_lead
        ORDER BY ltv DESC
        LIMIT 5
      `).all() as any[];

      res.json({
        ltvMedio: Number(ltvMedio.toFixed(2)),
        ticketMedio: Number(ticketMedio.toFixed(2)),
        mediaMesesPermanencia: Math.round(permanenciaMedia),
        ltvPorPlano: ltvPorPlanoCalculado,
        ltvPorCanal
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to fetch LTV stats' });
    }
  });

  app.get('/api/admin/marketing-stats', (req, res) => {
    try {
      const { startDate, endDate, cidade, tipo } = req.query;
      
      const sDate = startDate ? String(startDate) : '1970-01-01';
      const eDate = endDate ? String(endDate) : new Date().toISOString().split('T')[0];

      const onlineChannels = ['Meta Ads', 'Google Ads', 'Instagram', 'Facebook', 'Site'];
      const offlineChannels = ['Rádio', 'Jornal', 'Painel LED'];

      let invQuery = 'SELECT canal, SUM(valor_investido) as investimento FROM investimentos_marketing WHERE data BETWEEN ? AND ?';
      let contractsQuery = 'SELECT origem_lead as canal, COUNT(*) as vendas FROM contratos WHERE data_venda BETWEEN ? AND ?';
      let tmQuery = 'SELECT AVG(valor_plano) as ticket_medio FROM contratos WHERE data_venda BETWEEN ? AND ?';
      
      const invParams: any[] = [sDate, eDate];
      const contParams: any[] = [sDate, eDate];
      const tmParams: any[] = [sDate, eDate];

      if (cidade && cidade !== 'Todas') {
        // Para investimentos_marketing não temos cidade, então o filtro de cidade só afeta leads/vendas/ticketMedio?
        // Geralmente investimentos são globais ou por campanha. 
        // O prompt diz: "filtrar por cidade se diferente de Todas"
        // Como investimentos_marketing não tem coluna cidade, vou assumir que o filtro de cidade só se aplica aos resultados (contratos/leads).
        contractsQuery += ' AND cidade = ?';
        contParams.push(cidade);
        tmQuery += ' AND cidade = ?';
        tmParams.push(cidade);
      }

      if (tipo && tipo !== 'Todos') {
        const channels = tipo === 'Online' ? onlineChannels : offlineChannels;
        const placeholders = channels.map(() => '?').join(',');
        invQuery += ` AND canal IN (${placeholders})`;
        invParams.push(...channels);
        contractsQuery += ` AND origem_lead IN (${placeholders})`;
        contParams.push(...channels);
        tmQuery += ` AND origem_lead IN (${placeholders})`;
        tmParams.push(...channels);
      }
      
      invQuery += ' GROUP BY canal';
      contractsQuery += ' GROUP BY origem_lead';

      const investments = db.prepare(invQuery).all(...invParams) as any[];
      const sales = db.prepare(contractsQuery).all(...contParams) as any[];
      const ticketMedioResult = db.prepare(tmQuery).get(...tmParams) as any;
      const ticketMedio = ticketMedioResult?.ticket_medio || 0;

      const allChannels = Array.from(new Set([
        ...investments.map(i => i.canal),
        ...sales.map(s => s.canal)
      ])).filter(Boolean);

      const colors = ['#a60069', '#ff637e', '#bf9cff', '#60ebff', '#e1ff7b', '#ff9fad', '#4ade80', '#fb923c'];

      const dataMarketing = allChannels.map((canal, index) => {
        const inv = investments.find(i => i.canal === canal)?.investimento || 0;
        const vend = sales.find(s => s.canal === canal)?.vendas || 0;
        const cac = vend > 0 ? inv / vend : 0;
        
        let roi = 0;
        if (inv > 0) {
          roi = (((vend * ticketMedio) - inv) / inv) * 100;
        } else if (vend > 0) {
          roi = 100;
        }

        return {
          canal,
          investimento: inv,
          leads: vend, 
          vendas: vend,
          cac,
          roi: Number(roi.toFixed(2)),
          color: colors[index % colors.length]
        };
      });

      res.json(dataMarketing);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to fetch marketing stats' });
    }
  });

  // CRM Leads Route (Extended Data)

  app.post('/api/crm/leads', (req, res) => {
    try {
      const { nome, email, telefone, cpf, plano, origem, status, regiao } = req.body;
      const stmt = db.prepare(
        'INSERT INTO leads (name, email, phone, plan_interest, source, status, regiao) VALUES (?, ?, ?, ?, ?, ?, ?)'
      );
      const info = stmt.run(nome, email, telefone, plano, origem, status || 'novo', regiao || 'passos');
      console.log(`CRM Lead registered: ${nome} (${info.lastInsertRowid})`);
      res.json({ success: true, id: info.lastInsertRowid });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to register CRM lead' });
    }
  });

  // =====================
  // CANCELAMENTOS
  // =====================
  app.get('/api/cancelamentos', (req, res) => {
    try {
      const { mes } = req.query;
      let q = 'SELECT * FROM cancelamentos WHERE 1=1';
      const p: any[] = [];
      if (mes) {
        q += " AND strftime('%Y-%m', data_cancelamento) = ?";
        p.push(mes);
      }
      q += ' ORDER BY data_cancelamento DESC';
      res.json(db.prepare(q).all(...p));
    } catch (e) { res.status(500).json({ error: 'Falha ao buscar cancelamentos' }); }
  });

  app.post('/api/cancelamentos', (req, res) => {
    try {
      const { contrato_id, cliente, plano, canal_origem, data_cancelamento, motivo, valor_plano, meses_permanencia } = req.body;
      const info = db.prepare(`
        INSERT INTO cancelamentos (contrato_id, cliente, plano, canal_origem, data_cancelamento, motivo, valor_plano, meses_permanencia)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(contrato_id || null, cliente, plano || null, canal_origem || null, data_cancelamento, motivo || null, valor_plano || 0, meses_permanencia || 0);
      res.json({ success: true, id: info.lastInsertRowid });
    } catch (e) { res.status(500).json({ error: 'Falha ao registrar cancelamento' }); }
  });

  app.delete('/api/cancelamentos/:id', (req, res) => {
    try {
      db.prepare('DELETE FROM cancelamentos WHERE id = ?').run(req.params.id);
      res.json({ success: true });
    } catch (e) { res.status(500).json({ error: 'Falha ao remover cancelamento' }); }
  });

  app.get('/api/admin/churn-stats', (req, res) => {
    try {
      const today = new Date();
      const currentMonth = today.toISOString().slice(0, 7); // YYYY-MM

      // 1. Churn no mês atual
      const churnMes = (db.prepare("SELECT COUNT(*) as c FROM cancelamentos WHERE strftime('%Y-%m', data_cancelamento) = ?").get(currentMonth) as any)?.c || 0;

      // 2. Total Ativos
      const totalContratos = (db.prepare("SELECT COUNT(*) as c FROM contratos").get() as any)?.c || 0;
      const totalCancelados = (db.prepare("SELECT COUNT(*) as c FROM cancelamentos").get() as any)?.c || 0;
      const totalAtivos = Math.max(0, totalContratos - totalCancelados);

      // 3. Taxa de Churn
      const taxaChurn = totalAtivos > 0 ? (churnMes / totalAtivos) * 100 : 0;

      // 4. Churn por Canal
      const churnPorCanal = db.prepare(`
        SELECT 
          canal_origem as canal, 
          COUNT(*) as cancelamentos,
          (COUNT(*) * 100.0 / (SELECT NULLIF(COUNT(*), 0) FROM cancelamentos)) as percentual
        FROM cancelamentos 
        GROUP BY canal_origem
        ORDER BY cancelamentos DESC
      `).all() as any[];

      // 5. Evolução (últimos 6 meses)
      const evolucao = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const monthKey = d.toISOString().slice(0, 7);
        const monthLabel = d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '').toUpperCase();
        const yearLabel = d.toLocaleDateString('pt-BR', { year: '2-digit' });
        const label = `${monthLabel}/${yearLabel}`;

        const cancels = (db.prepare("SELECT COUNT(*) as c FROM cancelamentos WHERE strftime('%Y-%m', data_cancelamento) = ?").get(monthKey) as any)?.c || 0;
        const news = (db.prepare("SELECT COUNT(*) as c FROM contratos WHERE strftime('%Y-%m', data_venda) = ?").get(monthKey) as any)?.c || 0;

        evolucao.push({
          mes: label,
          cancelamentos: cancels,
          novos: news
        });
      }

      res.json({
        churnMes,
        totalAtivos,
        taxaChurn: Number(taxaChurn.toFixed(2)),
        churnPorCanal,
        evolucao
      });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Falha ao calcular estatísticas de churn' });
    }
  });

  app.get('/api/admin/alertas', (req, res) => {
    try {
      const alertas = [];
      const today = new Date();
      const currentMonth = today.toISOString().slice(0, 7);
      const lastMonthDate = new Date();
      lastMonthDate.setMonth(today.getMonth() - 1);
      const lastMonth = lastMonthDate.toISOString().slice(0, 7);

      // ALERTA 1 — Churn Alto
      const churnMes = (db.prepare("SELECT COUNT(*) as c FROM cancelamentos WHERE strftime('%Y-%m', data_cancelamento) = ?").get(currentMonth) as any)?.c || 0;
      const totalAtivos = (db.prepare("SELECT COUNT(*) as c FROM contratos WHERE ativo = 1").get() as any)?.c || 1;
      const taxaChurn = (churnMes / totalAtivos) * 100;
      const limiteChurn = Number((db.prepare("SELECT valor FROM configuracoes WHERE chave = 'limite_churn'").get() as any)?.valor || 3);

      if (taxaChurn > limiteChurn) {
        alertas.push({
          id: 'churn-alto',
          tipo: 'critico',
          icone: 'trending-down',
          titulo: 'Churn elevado',
          mensagem: `Taxa de cancelamento em ${taxaChurn.toFixed(1)}% este mês (acima do limite de ${limiteChurn}%)`,
          link: '/admin/cancelamentos',
          valor: `${taxaChurn.toFixed(1)}%`
        });
      }

      // ALERTA 2 — Canal sem retorno
      const canaisInvestimento = db.prepare(`
        SELECT canal, SUM(valor_investido) as invest 
        FROM investimentos_marketing 
        WHERE data >= date('now', '-30 days') 
        GROUP BY canal 
        HAVING invest > 0
      `).all() as any[];

      canaisInvestimento.forEach(c => {
        const vendas = (db.prepare("SELECT COUNT(*) as c FROM contratos WHERE origem_lead = ? AND data_venda >= date('now', '-30 days')").get(c.canal) as any)?.c || 0;
        if (vendas === 0) {
          alertas.push({
            id: `no-return-${c.canal}`,
            tipo: 'atencao',
            icone: 'alert-circle',
            titulo: 'Canal sem conversões',
            mensagem: `${c.canal} recebeu R$ ${c.invest.toLocaleString('pt-BR')} nos últimos 30 dias sem contratos rastreados`,
            link: '/admin/marketing',
            valor: `R$ ${c.invest.toFixed(0)}`
          });
        }
      });

      // ALERTA 3 — Investimento offline acima de 25%
      const offlineChannels = ['Rádio', 'Jornal', 'Painel LED', 'TV', 'Outdoor'];
      const totalInvestQueryResult = db.prepare("SELECT SUM(valor_investido) as t FROM investimentos_marketing WHERE data >= date('now', '-30 days')").get() as any;
      const totalInvest = totalInvestQueryResult?.t || 1;
      const offlineInvestQueryResult = db.prepare(`SELECT SUM(valor_investido) as t FROM investimentos_marketing WHERE canal IN (${offlineChannels.map(() => '?').join(',')}) AND data >= date('now', '-30 days')`).get(...offlineChannels) as any;
      const offlineInvest = offlineInvestQueryResult?.t || 0;
      
      const pctOffline = (offlineInvest / totalInvest) * 100;
      if (pctOffline > 25) {
        alertas.push({
          id: 'high-offline',
          tipo: 'atencao',
          icone: 'eye-off',
          titulo: 'Alto investimento sem rastreamento',
          mensagem: `${pctOffline.toFixed(1)}% do investimento (R$ ${offlineInvest.toLocaleString('pt-BR')}) está em canais sem mensuração de retorno`,
          link: '/admin/marketing',
          valor: `${pctOffline.toFixed(1)}%`
        });
      }

      // ALERTA 4 — Lead sem follow-up
      const leadsAtrasados = (db.prepare("SELECT COUNT(*) as c FROM leads WHERE status_lead IN ('Novo', 'Qualificado') AND date(created_at) < date('now', '-3 days')").get() as any)?.c || 0;
      if (leadsAtrasados > 0) {
        alertas.push({
          id: 'leads-atrasados',
          tipo: 'moderado',
          icone: 'clock',
          titulo: 'Leads sem atendimento',
          mensagem: `${leadsAtrasados} leads aguardam follow-up há mais de 3 dias`,
          link: '/admin/leads',
          valor: leadsAtrasados
        });
      }

      // ALERTA 5 — NPS caindo
      const npsAtual = (db.prepare("SELECT AVG(nota) as a FROM nps_respostas WHERE strftime('%Y-%m', data_resposta) = ?").get(currentMonth) as any)?.a || 0;
      const npsAnterior = (db.prepare("SELECT AVG(nota) as a FROM nps_respostas WHERE strftime('%Y-%m', data_resposta) = ?").get(lastMonth) as any)?.a || 0;
      
      if (npsAtual > 0 && npsAnterior > 0 && npsAtual < npsAnterior) {
        alertas.push({
          id: 'nps-down',
          tipo: 'atencao',
          icone: 'star',
          titulo: 'NPS em queda',
          mensagem: `Satisfação caiu de ${npsAnterior.toFixed(1)} para ${npsAtual.toFixed(1)} este mês`,
          link: '/admin/nps',
          valor: npsAtual.toFixed(1)
        });
      }

      // ALERTA 6 — Meta não atingida
      const contratosMes = (db.prepare("SELECT COUNT(*) as c FROM contratos WHERE strftime('%Y-%m', data_venda) = ?").get(currentMonth) as any)?.c || 0;
      const metaContratos = Number((db.prepare("SELECT valor FROM configuracoes WHERE chave = 'meta_contratos'").get() as any)?.valor || 50);
      
      if (contratosMes < metaContratos) {
        alertas.push({
          id: 'meta-not-hit',
          tipo: 'moderado',
          icone: 'target',
          titulo: 'Abaixo da meta',
          mensagem: `${contratosMes} contratos este mês. Meta: ${metaContratos}. Faltam ${metaContratos - contratosMes} para atingir.`,
          link: '/admin/contratos',
          valor: contratosMes
        });
      }

      // ALERTA POSITIVO — Mês recorde
      const countsLast6M = db.prepare(`
        SELECT COUNT(*) as c 
        FROM contratos 
        WHERE data_venda >= date('now', '-6 months') AND strftime('%Y-%m', data_venda) != ?
        GROUP BY strftime('%Y-%m', data_venda)
      `).all(currentMonth) as {c: number}[];
      
      const maxLast6M = countsLast6M.length > 0 ? Math.max(...countsLast6M.map(i => i.c)) : 0;
      if (contratosMes > maxLast6M && contratosMes > 0) {
        alertas.push({
          id: 'record-month',
          tipo: 'positivo',
          icone: 'trophy',
          titulo: 'Novo recorde mensal!',
          mensagem: `Este mês já tem ${contratosMes} contratos — melhor resultado dos últimos 6 meses`,
          valor: contratosMes
        });
      }

      const totalCriticos = alertas.filter(a => a.tipo === 'critico').length;
      const totalAtencao = alertas.filter(a => a.tipo === 'atencao').length;
      const totalModerado = alertas.filter(a => a.tipo === 'moderado').length;
      const totalPositivo = alertas.filter(a => a.tipo === 'positivo').length;

      res.json({ 
        alertas, 
        totalCriticos, 
        totalAtencao, 
        totalModerado, 
        totalPositivo 
      });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Falha ao processar alertas' });
    }
  });

  // MOCK DATA: Cancelamentos se estiver vazio
  try {
    const checkCancels = db.prepare("SELECT COUNT(*) as c FROM cancelamentos").get() as any;
    if (checkCancels.c === 0) {
      const contracts = db.prepare("SELECT * FROM contratos LIMIT 10").all() as any[];
      if (contracts.length > 0) {
        const insertCancel = db.prepare(`
          INSERT INTO cancelamentos (contrato_id, cliente, plano, canal_origem, data_cancelamento, motivo, valor_plano, meses_permanencia)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
        const motivos = ['Financeiro', 'Mudança de Cidade', 'Não utiliza', 'Concorrente'];
        const now = new Date();
        
        contracts.slice(0, 3).forEach((c, idx) => {
          const cancelDate = new Date(now);
          cancelDate.setDate(now.getDate() - (idx * 5));
          insertCancel.run(
            c.id, 
            c.cliente, 
            c.plano, 
            c.origem_lead, 
            cancelDate.toISOString().split('T')[0], 
            motivos[idx % motivos.length], 
            c.valor_plano, 
            Math.floor(Math.random() * 12) + 1
          );
        });
      }
    }
  } catch (e) { /* ignore */ }
  app.get('/api/admin/conselho-stats', (req, res) => {
    try {
      const trimestres = [];
      const today = new Date();
      
      for (let i = 3; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - (i * 3), 1);
        const qNum = Math.floor(d.getMonth() / 3) + 1;
        const year = d.getFullYear();
        const label = `T${qNum} ${year}`;
        
        const startMonth = (qNum - 1) * 3;
        const startDate = new Date(year, startMonth, 1).toISOString().split('T')[0];
        const endDate = new Date(year, startMonth + 3, 0).toISOString().split('T')[0];
        
        const novos = (db.prepare("SELECT COUNT(*) as c FROM contratos WHERE data_venda BETWEEN ? AND ?").get(startDate, endDate) as any).c || 0;
        const cancels = (db.prepare("SELECT COUNT(*) as c FROM cancelamentos WHERE data_cancelamento BETWEEN ? AND ?").get(startDate, endDate) as any).c || 0;
        const receita = (db.prepare("SELECT SUM(valor_plano * tempo_contrato_meses) as r FROM contratos WHERE data_venda BETWEEN ? AND ?").get(startDate, endDate) as any).r || 0;
        const invest = (db.prepare("SELECT SUM(valor_investido) as i FROM investimentos_marketing WHERE data BETWEEN ? AND ?").get(startDate, endDate) as any).i || 0;
        
        const npsB = (db.prepare("SELECT AVG(nota) as a FROM nps_respostas WHERE publico = 'beneficiario' AND data_resposta BETWEEN ? AND ?").get(startDate, endDate) as any).a || 0;
        const coopNotas = db.prepare("SELECT nota FROM nps_respostas WHERE publico = 'cooperado' AND data_resposta BETWEEN ? AND ?").all(startDate, endDate) as {nota: number}[];
        const promoters = coopNotas.filter(n => n.nota >= 9).length;
        const detractors = coopNotas.filter(n => n.nota <= 6).length;
        const totalNPS = coopNotas.length;
        const npsC = totalNPS > 0 ? ((promoters - detractors) / totalNPS) * 100 : 0;

        const ticketMedio = (db.prepare("SELECT AVG(valor_plano) as a FROM contratos WHERE data_venda BETWEEN ? AND ?").get(startDate, endDate) as any).a || 0;
        const permMedia = (db.prepare("SELECT AVG(meses_permanencia) as a FROM cancelamentos WHERE data_cancelamento BETWEEN ? AND ?").get(startDate, endDate) as any).a || 12;
        const ltvMedio = ticketMedio * permMedia;
        const cacMedio = novos > 0 ? invest / novos : 0;

        trimestres.push({
          periodo: label,
          novosBeneficiarios: novos,
          cancelamentos: cancels,
          crescimentoLiquido: novos - cancels,
          receitaTotal: receita,
          investimentoMarketing: invest,
          romi: invest > 0 ? ((receita - invest) / invest) * 100 : 0,
          ltvMedio,
          cacMedio,
          npsBeneficiarios: Number(npsB.toFixed(1)),
          npsCooperados: Math.round(npsC)
        });
      }

      const lastQ = trimestres[trimestres.length - 1];
      const qNum = parseInt(lastQ.periodo.substring(1, 2));
      const year = parseInt(lastQ.periodo.substring(3));
      const startMonth = (qNum - 1) * 3;
      const startDate = new Date(year, startMonth, 1).toISOString().split('T')[0];
      const endDate = new Date(year, startMonth + 3, 0).toISOString().split('T')[0];

      const channelsData = db.prepare(`
        SELECT 
          origem_lead as canal,
          COUNT(*) as vendas,
          AVG(valor_plano) as ticket,
          COALESCE((SELECT SUM(valor_investido) FROM investimentos_marketing WHERE canal = c.origem_lead AND data BETWEEN ? AND ?), 0) as invest
        FROM contratos c
        WHERE data_venda BETWEEN ? AND ? AND origem_lead IS NOT NULL
        GROUP BY origem_lead
      `).all(startDate, endDate, startDate, endDate) as any[];

      const comparativoCanais = channelsData.map(ch => {
        const cac = ch.vendas > 0 ? ch.invest / ch.vendas : 0;
        const ltv = ch.ticket * 12;
        return {
          canal: ch.canal,
          cac,
          ltv,
          romi: ch.invest > 0 ? ((ch.vendas * ch.ticket * 12 - ch.invest) / ch.invest) * 100 : 0,
          eficiencia: cac > 0 ? ltv / cac : 0
        };
      }).sort((a, b) => b.eficiencia - a.eficiencia).slice(0, 3);

      const alertas = [];
      const current = trimestres[3];
      const prev = trimestres[2];
      
      if (current.crescimentoLiquido > prev.crescimentoLiquido) alertas.push({ tipo: "positivo", mensagem: "Aceleração no crescimento líquido em relação ao trimestre anterior." });
      else if (current.crescimentoLiquido < 0) alertas.push({ tipo: "negativo", mensagem: "Queda na base líquida detectada no trimestre atual." });
      if (current.romi > 200) alertas.push({ tipo: "positivo", mensagem: "Excelente retorno sobre investimento de marketing (ROMI > 200%)." });
      if (current.npsBeneficiarios < 4) alertas.push({ tipo: "negativo", mensagem: "Nível de satisfação dos beneficiários abaixo da meta institucional." });
      if (alertas.length === 0) alertas.push({ tipo: "neutro", mensagem: "Performance estável seguindo as metas do planejamento estratégico." });

      res.json({ trimestres, comparativoCanais, alertas });
    } catch (e) {
      console.error(ch);
      res.status(500).json({ error: 'Falha ao gerar estatísticas do conselho' });
    }
  });


  app.get('/api/admin/relatorio-stats', (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      const sDate = startDate ? String(startDate) : '1970-01-01';
      const eDate = endDate ? String(endDate) : new Date().toISOString().split('T')[0];

      const CANAL_CORES: Record<string, string> = {
        'RD Conversas': '#A594FF',
        'RD Marketing': '#7B61FF',
        'RD CRM': '#563ACC',
        'Meta Ads': '#0081FB',
        'Google Ads': '#4285F4',
        'Rádio': '#f97316',
        'Jornal': '#ffb86c',
        'Painel LED': '#e1ff7b',
        'Indicação': '#34d399',
        'Outros': '#d1d5db'
      };

      // 1. Evolução (Últimos 6 meses)
      const evolucao = [];
      const today = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const monthLabel = d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' });
        const yearMonth = d.toISOString().slice(0, 7);
        
        const receita = (db.prepare(`
          SELECT SUM(valor_plano * tempo_contrato_meses) as sum 
          FROM contratos 
          WHERE data_venda LIKE ?
        `).get(`${yearMonth}%`) as any).sum || 0;
        
        evolucao.push({ name: monthLabel, vendas: receita });
      }

      // 2. Canais Únicos (União de investimentos e contratos)
      const allChannelsRaw = db.prepare(`
        SELECT DISTINCT canal FROM investimentos_marketing
        UNION
        SELECT DISTINCT origem_lead FROM contratos WHERE origem_lead IS NOT NULL
      `).all() as { canal: string }[];
      const allChannels = allChannelsRaw.map(c => c.canal);

      const totalInvestGlobal = (db.prepare(`
        SELECT SUM(valor_investido) as t 
        FROM investimentos_marketing 
        WHERE data BETWEEN ? AND ?
      `).get(sDate, eDate) as any).t || 0;

      const canalPie: any[] = [];
      const roiBar: any[] = [];
      const detalheCanal: any[] = [];

      allChannels.forEach(canal => {
        const invest = (db.prepare(`
          SELECT SUM(valor_investido) as t 
          FROM investimentos_marketing 
          WHERE canal = ? AND data BETWEEN ? AND ?
        `).get(canal, sDate, eDate) as any).t || 0;

        const receita = (db.prepare(`
          SELECT SUM(valor_plano * tempo_contrato_meses) as r 
          FROM contratos 
          WHERE origem_lead = ? AND data_venda BETWEEN ? AND ?
        `).get(canal, sDate, eDate) as any).r || 0;

        const leads = (db.prepare(`
          SELECT COUNT(*) as c 
          FROM leads 
          WHERE (origem_lead = ? OR source = ?) AND date(created_at) BETWEEN ? AND ?
        `).get(canal, canal, sDate, eDate) as any).c || 0;

        const sales = (db.prepare(`
          SELECT COUNT(*) as c 
          FROM contratos 
          WHERE origem_lead = ? AND data_venda BETWEEN ? AND ?
        `).get(canal, sDate, eDate) as any).c || 0;

        // APLICAR OVERRIDES MANUAIS SE EXISTIREM
        const overrides = db.prepare('SELECT leads_override, vendas_override FROM marketing_manual_overrides WHERE canal = ?').get(canal) as any;
        const finalLeads = overrides?.leads_override || leads;
        const finalSales = overrides?.vendas_override || sales;

        const color = CANAL_CORES[canal] || CANAL_CORES['Outros'];

        // Pie Data
        if (invest > 0 || receita > 0) {
          const pct = totalInvestGlobal > 0 ? (invest / totalInvestGlobal) * 100 : 0;
          if (invest > 0) {
            canalPie.push({
              name: canal,
              value: Number(pct.toFixed(1)),
              label: `R$ ${invest.toLocaleString('pt-BR')}`,
              color
            });
          }

          // ROI Bar
          const roiValue = invest > 0 ? receita / invest : (receita > 0 ? 10 : 0);
          roiBar.push({
            name: canal,
            roi: Number(roiValue.toFixed(2)),
            color
          });

          // Detalhe
          const roiFormatted = invest > 0 ? `${(receita / invest).toFixed(2)}x` : (receita > 0 ? '10x+' : '0x');
          const status = roiValue > 4 ? 'Excelente' : roiValue >= 2 ? 'Bom' : roiValue >= 1 ? 'Regular' : 'Crítico';
          const statusColor = status === 'Excelente' ? 'bg-status-qualificado text-status-qualificado-text' 
            : status === 'Bom' ? 'bg-uniodonto-ciano/20 text-blue-700'
            : status === 'Regular' ? 'bg-yellow-50 text-yellow-700'
            : 'bg-status-perdido text-status-perdido-text';

          detalheCanal.push({
            channel: canal,
            invest: `R$ ${invest.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
            leads: finalLeads,
            sales: finalSales,
            cac: finalSales > 0 ? `R$ ${(invest / finalSales).toFixed(2)}` : '-',
            roi: invest > 0 ? `${((finalSales * 600 - invest) / invest).toFixed(2)}x` : (finalSales > 0 ? '10x+' : '0x'),
            status,
            statusColor
          });
        }
      });

      res.json({
        evolucao,
        canalPie: canalPie.sort((a, b) => b.value - a.value),
        roiBar: roiBar.sort((a, b) => b.roi - a.roi),
        detalheCanal: detalheCanal.sort((a, b) => b.sales - a.sales)
      });

    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Falha ao gerar relatório' });
    }
  });

  app.post('/api/admin/marketing-stats/update', (req, res) => {
    try {
      const updates = req.body; // Array de { canal, investimento, leads, vendas }
      if (!Array.isArray(updates)) return res.status(400).json({ error: 'Formato inválido' });

      const today = new Date().toISOString().split('T')[0];
      
      const transaction = db.transaction((data) => {
        for (const item of data) {
          // 1. Atualizar ou Inserir Investimento
          const existing = db.prepare('SELECT id FROM investimentos_marketing WHERE canal = ? AND data = ?').get(item.canal, today) as any;
          if (existing) {
            db.prepare('UPDATE investimentos_marketing SET valor_investido = ? WHERE id = ?').run(item.investimento, existing.id);
          } else {
            db.prepare('INSERT INTO investimentos_marketing (canal, valor_investido, data, campanha) VALUES (?, ?, ?, ?)').run(item.canal, item.investimento, today, 'Ajuste Manual');
          }

          // 2. Salvar Overrides de Leads e Vendas
          db.prepare('INSERT OR REPLACE INTO marketing_manual_overrides (canal, leads_override, vendas_override) VALUES (?, ?, ?)').run(item.canal, item.leads, item.vendas);
        }
      });

      transaction(updates);
      res.json({ success: true });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Erro ao salvar ajustes de marketing' });
    }
  });

  // --- CHATBOT INTEGRATION ---

  app.get('/api/chat/historico/:clienteId', (req, res) => {
    try {
      const { clienteId } = req.params;

      const lead = db.prepare('SELECT id, name, plan_interest FROM leads WHERE id = ?').get(clienteId);
      if (!lead) {
        return res.status(404).json({ error: 'Lead not found' });
      }

      const messages = db.prepare(
        'SELECT role, text, created_at FROM chat_messages WHERE cliente_id = ? ORDER BY created_at ASC'
      ).all(clienteId);

      res.json({
        ultimoLead: {
          id: (lead as any).id,
          nome: (lead as any).name,
          plano: (lead as any).plan_interest
        },
        ultimasConversas: messages.map((m: any) => ({
          role: m.role,
          text: m.text,
          timestamp: m.created_at
        }))
      });
    } catch (error) {
      console.error('Error fetching chat history:', error);
      res.status(500).json({ error: 'Failed to fetch chat history' });
    }
  });

  app.post('/api/chat/message', async (req, res) => {
    try {
      const { clienteId, mensagem, context } = req.body;

      if (!mensagem) {
        return res.status(400).json({ error: 'Missing mensagem' });
      }

      // Salvar a mensagem do usuário (se houver clienteId)
      if (clienteId) {
        try {
          const insertStmt = db.prepare('INSERT INTO chat_messages (cliente_id, role, text) VALUES (?, ?, ?)');
          insertStmt.run(clienteId, 'user', mensagem);
        } catch (e) {
          console.warn('Erro ao salvar msg usuario:', e);
        }
      }

      // Buscar histórico (apenas se houver clienteId)
      let historico: any[] = [];
      if (clienteId) {
        try {
          historico = db.prepare(
            'SELECT role, text FROM chat_messages WHERE cliente_id = ? ORDER BY created_at ASC LIMIT 20'
          ).all(clienteId) as { role: 'user' | 'model', text: string }[];
        } catch (e) {
          console.warn('Erro ao buscar histórico:', e);
        }
      }

      // Iniciar chat com instrução e histórico simulado
      const systemInstruction = `Você é a Ana, a secretária humana e consultora de vendas da Uniodonto Passos. 
Seu objetivo é ser extremamente gentil, prestativa e eficiente, como uma atendente de verdade. 

DIRETRIZES DE PERSONALIDADE:
1. Nunca diga que é um robô ou IA. Se perguntarem, você é a assistente digital da Uniodonto.
2. Use uma linguagem calorosa: "Olá! Tudo bem?", "Com certeza!", "Fico muito feliz em ajudar!".
3. Seja concisa, mas completa. Use emojis de forma profissional (🦷, ✨, ✅).

CONHECIMENTO DOS PLANOS:
- Plano Individual Plus: R$ 49,90/mês + R$ 30,00 de adesão. É o nosso plano mais completo para uma pessoa. Atende em Passos, Itaú de Minas e S.S. Paraíso.
- Plano Adesão Mais: R$ 29,90 por pessoa/mês + R$ 30,00 de adesão. Mínimo de 3 pessoas. Ideal para famílias ou empresas.

PAGAMENTO E FECHAMENTO:
- Aceitamos PIX (liberação na hora), Cartão de Crédito (até 12x) e Boleto.
- Se o cliente quiser contratar, incentive-o a clicar no botão "Simular Plano" ou "Ver Condições" no app.

DADOS DO CLIENTE: ${context && context.ultimoLead ? `Conversando com ${context.ultimoLead.nome}.` : "Usuário anônimo."}`;

      const chat = (ai as any).chats.create({
        model: 'gemini-2.0-flash',
        config: {
          systemInstruction,
        }
      });

      const response = await chat.sendMessage({ message: mensagem });
      const botText = response.text || 'Desculpe, não consegui processar sua mensagem.';

      // Salvar resposta do bot (se houver clienteId)
      if (clienteId) {
        try {
          const insertStmt = db.prepare('INSERT INTO chat_messages (cliente_id, role, text) VALUES (?, ?, ?)');
          insertStmt.run(clienteId, 'model', botText);
        } catch (e) {
          console.warn('Erro ao salvar msg bot:', e);
        }
      }

      res.json({ resposta: botText });
    } catch (error: any) {
      console.error('ERRO DETALHADO NO CHAT:', error);
      res.status(500).json({ error: 'Failed to process message', detail: error.message });
    }
  });

  // =====================
  // NÚCLEOS REGIONAIS
  // =====================
  app.get('/api/nucleos', (req, res) => {
    try {
      const nucleos = db.prepare('SELECT * FROM nucleos ORDER BY cidade ASC').all() as any[];
      const currentMonth = new Date().toISOString().slice(0, 7);

      const data = nucleos.map(n => {
        const leads = (db.prepare('SELECT COUNT(*) as count FROM leads WHERE (cidade = ? OR regiao = ?)').get(n.cidade, n.cidade) as any).count;
        const contratos = (db.prepare('SELECT COUNT(*) as count FROM contratos WHERE cidade = ?').get(n.cidade) as any).count;
        const receitaMes = (db.prepare('SELECT SUM(valor_plano) as sum FROM contratos WHERE cidade = ? AND data_venda LIKE ?').get(n.cidade, `${currentMonth}%`) as any).sum || 0;
        
        return {
          ...n,
          canais_ativos: JSON.parse(n.canais_ativos || '[]'),
          leads,
          contratos,
          receitaMes,
          cac: contratos > 0 ? (n.investimento_mensal / contratos) : 0
        };
      });

      res.json(data);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Falha ao buscar núcleos' });
    }
  });

  app.put('/api/nucleos/:id', (req, res) => {
    try {
      const { id } = req.params;
      const { status, canais_ativos, investimento_mensal, responsavel, observacoes, populacao, cidade } = req.body;
      
      db.prepare(`
        UPDATE nucleos 
        SET status = ?, canais_ativos = ?, investimento_mensal = ?, responsavel = ?, observacoes = ?, populacao = ?, cidade = ?
        WHERE id = ?
      `).run(
        status, 
        JSON.stringify(canais_ativos || []), 
        investimento_mensal || 0, 
        responsavel || null, 
        observacoes || null,
        populacao || 0,
        cidade,
        id
      );
      
      res.json({ success: true });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Falha ao atualizar núcleo' });
    }
  });

  app.post('/api/nucleos', (req, res) => {
    try {
      const { cidade, status, canais_ativos, investimento_mensal, responsavel, populacao, observacoes } = req.body;
      db.prepare(`
        INSERT INTO nucleos (cidade, status, canais_ativos, investimento_mensal, responsavel, populacao, observacoes)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(cidade, status || 'ativo', JSON.stringify(canais_ativos || []), investimento_mensal || 0, responsavel, populacao || 0, observacoes);
      res.json({ success: true });
    } catch (e) { console.error(e); res.status(500).json({ error: 'Falha ao criar núcleo' }); }
  });

  app.delete('/api/nucleos/:id', (req, res) => {
    try {
      db.prepare('DELETE FROM nucleos WHERE id = ?').run(req.params.id);
      res.json({ success: true });
    } catch (e) { res.status(500).json({ error: 'Falha ao excluir núcleo' }); }
  });

  // =====================
  // CONFIGURAÇÕES & METAS
  // =====================
  app.get('/api/configuracoes', (req, res) => {
    try {
      const rows = db.prepare('SELECT chave, valor FROM configuracoes').all() as any[];
      const config: Record<string, string> = {};
      rows.forEach(r => { config[r.chave] = r.valor; });
      res.json(config);
    } catch (e) {
      res.status(500).json({ error: 'Falha ao buscar configurações' });
    }
  });

  app.put('/api/configuracoes', (req, res) => {
    try {
      const configs = req.body; // Array of { chave, valor }
      if (!Array.isArray(configs)) {
        return res.status(400).json({ error: 'Formato inválido. Esperado array de objetos.' });
      }

      const stmt = db.prepare('INSERT OR REPLACE INTO configuracoes (chave, valor, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)');
      const transaction = db.transaction((data) => {
        for (const item of data) {
          stmt.run(item.chave, String(item.valor));
        }
      });

      transaction(configs);
      res.json({ success: true });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Falha ao salvar configurações' });
    }
  });

  // =====================
  // INDICAÇÕES
  // =====================
  app.post('/api/indicacoes/gerar', (req, res) => {
    try {
      const { indicador_nome, indicador_telefone } = req.body;
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let codigo = 'UNI-';
      for (let i = 0; i < 4; i++) {
        codigo += chars.charAt(Math.floor(Math.random() * chars.length));
      }

      db.prepare(`
        INSERT INTO indicacoes (codigo, indicador_nome, indicador_telefone, data_indicacao)
        VALUES (?, ?, ?, ?)
      `).run(codigo, indicador_nome, indicador_telefone, new Date().toISOString().split('T')[0]);

      const link = `https://${req.get('host')}/cliente/simular?ref=${codigo}`;
      res.json({ success: true, codigo, link });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Falha ao gerar código de indicação' });
    }
  });

  app.get('/api/indicacoes/validar/:codigo', (req, res) => {
    try {
      const { codigo } = req.params;
      const indicacao = db.prepare("SELECT * FROM indicacoes WHERE codigo = ?").get(codigo);
      if (!indicacao) {
        return res.status(404).json({ error: 'Código inválido' });
      }
      res.json(indicacao);
    } catch (e) {
      res.status(500).json({ error: 'Erro ao validar código' });
    }
  });

  app.get('/api/admin/indicacoes', (req, res) => {
    try {
      const rows = db.prepare("SELECT * FROM indicacoes ORDER BY created_at DESC").all();
      res.json(rows);
    } catch (e) {
      res.status(500).json({ error: 'Falha ao buscar indicações' });
    }
  });

  app.get('/api/admin/indicacoes-stats', (req, res) => {
    try {
      const total = db.prepare("SELECT COUNT(*) as c FROM indicacoes").get() as any;
      const pendentes = db.prepare("SELECT COUNT(*) as c FROM indicacoes WHERE status = 'pendente'").get() as any;
      const convertidas = db.prepare("SELECT COUNT(*) as c FROM indicacoes WHERE status = 'convertido'").get() as any;
      
      const taxaConversao = total.c > 0 ? (convertidas.c / total.c) * 100 : 0;

      // CAC Médio Indicação
      const investIndicacao = (db.prepare("SELECT SUM(valor_investido) as sum FROM investimentos_marketing WHERE canal = 'Indicação'").get() as any).sum || 0;
      const cacMedio = convertidas.c > 0 ? investIndicacao / convertidas.c : 0;

      const topIndicadores = db.prepare(`
        SELECT indicador_nome as nome, COUNT(*) as totalIndicacoes, 
        SUM(CASE WHEN status = 'convertido' THEN 1 ELSE 0 END) as convertidas
        FROM indicacoes
        GROUP BY indicador_nome
        ORDER BY totalIndicacoes DESC
        LIMIT 5
      `).all();

      // Evolução Mensal
      const evolucaoMensal = [];
      const today = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const month = d.toISOString().slice(0, 7);
        const ind = (db.prepare("SELECT COUNT(*) as c FROM indicacoes WHERE data_indicacao LIKE ?").get(`${month}%`) as any).c;
        const conv = (db.prepare("SELECT COUNT(*) as c FROM indicacoes WHERE data_conversao LIKE ?").get(`${month}%`) as any).c;
        evolucaoMensal.push({
          mes: d.toLocaleDateString('pt-BR', { month: 'short' }),
          indicacoes: ind,
          conversoes: conv
        });
      }

      res.json({
        totalIndicacoes: total.c,
        pendentes: pendentes.c,
        convertidas: convertidas.c,
        taxaConversao,
        cacMedioIndicacao: cacMedio,
        topIndicadores,
        evolucaoMensal
      });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Falha ao buscar estatísticas de indicação' });
    }
  });

  // --- ENDPOINTS DE INTELIGÊNCIA ARTIFICIAL (GEMINI) ---
  const insightsCache = new Map();

  app.post('/api/admin/ai-insights', async (req, res) => {
    try {
      const { startDate, endDate, forceRefresh } = req.body;
      const cacheKey = `${startDate}_${endDate}`;
      
      if (!forceRefresh && insightsCache.has(cacheKey)) {
        const cached = insightsCache.get(cacheKey);
        if (Date.now() - cached.timestamp < 3600000) { // Cache de 1 hora
          return res.json(cached.data);
        }
      }

      // 1. Coleta de dados consolidados do período
      const canaisData = db.prepare(`
        SELECT 
          i.canal, 
          SUM(i.valor_investido) as investimento,
          (SELECT COUNT(*) FROM leads l WHERE l.origem_lead = i.canal AND l.data_lead BETWEEN ? AND ?) as leads,
          (SELECT COUNT(*) FROM contratos c WHERE c.origem_lead = i.canal AND c.data_venda BETWEEN ? AND ?) as vendas
        FROM investimentos_marketing i
        WHERE i.data BETWEEN ? AND ?
        GROUP BY i.canal
      `).all(startDate, endDate, startDate, endDate, startDate, endDate) as any[];

      const totalLeads = (db.prepare("SELECT COUNT(*) as c FROM leads WHERE data_lead BETWEEN ? AND ?").get(startDate, endDate) as any)?.c || 0;
      const totalContratos = (db.prepare("SELECT COUNT(*) as c FROM contratos WHERE data_venda BETWEEN ? AND ?").get(startDate, endDate) as any)?.c || 0;
      const taxaConversao = totalLeads > 0 ? ((totalContratos / totalLeads) * 100).toFixed(1) : 0;
      
      const totalAtivos = (db.prepare("SELECT COUNT(*) as c FROM contratos").get() as any)?.c || 1;
      const churnMesCount = (db.prepare("SELECT COUNT(*) as c FROM cancelamentos WHERE data_cancelamento BETWEEN ? AND ?").get(startDate, endDate) as any)?.c || 0;
      const churnMes = ((churnMesCount / totalAtivos) * 100).toFixed(1);
      
      const ltvMedio = (db.prepare("SELECT AVG(valor_plano * tempo_contrato_meses) as a FROM contratos").get() as any)?.a || 0;
      const npsMedio = (db.prepare("SELECT AVG(nota) as a FROM nps_respostas WHERE publico = 'beneficiario' AND data_resposta BETWEEN ? AND ?").get(startDate, endDate) as any)?.a || 0;
      
      const totalInvest = (db.prepare("SELECT SUM(valor_investido) as s FROM investimentos_marketing WHERE data BETWEEN ? AND ?").get(startDate, endDate) as any)?.s || 1;
      const offlineChannels = ['Rádio', 'Jornal', 'Painel LED', 'TV', 'Outdoor'];
      const offlineInvest = (db.prepare(`SELECT SUM(valor_investido) as s FROM investimentos_marketing WHERE canal IN (${offlineChannels.map(() => '?').join(',')}) AND data BETWEEN ? AND ?`).get(...offlineChannels, startDate, endDate) as any)?.s || 0;
      const offlinePct = ((offlineInvest / totalInvest) * 100).toFixed(1);

      // 2. Prompt Estruturado para o Gemini
      const model = ai.getGenerativeModel({ model: "gemini-1.5-flash" });
      const prompt = `
        Você é consultor de marketing especialista em cooperativas de saúde odontológica.
        Analise os dados reais abaixo da Uniodonto Passos e gere EXATAMENTE 3 insights 
        acionáveis e específicos para o gestor de marketing. Cada insight deve:
        - Citar números reais dos dados fornecidos
        - Ser diretamente acionável (dizer O QUE fazer, não apenas "melhorar")
        - Ter no máximo 2 frases
        - Ter um tom profissional e consultivo
        
        DADOS DO PERÍODO ${startDate} a ${endDate}:
        
        CANAIS:
        ${JSON.stringify(canaisData, null, 2)}
        
        MÉTRICAS GERAIS:
        - Total leads: ${totalLeads}
        - Total contratos: ${totalContratos}  
        - Taxa de conversão: ${taxaConversao}%
        - Churn mensal: ${churnMes}%
        - LTV médio: R$ ${ltvMedio.toFixed(2)}
        - % investimento sem rastreamento: ${offlinePct}%
        - NPS beneficiários: ${npsMedio ? npsMedio.toFixed(1) : 'sem dados'}
        
        Retorne APENAS um JSON válido neste formato (sem markdown):
        {
          "insights": [
            { "tipo": "positivo|negativo|oportunidade", "titulo": "...", "descricao": "..." },
            { "tipo": "...", "titulo": "...", "descricao": "..." },
            { "tipo": "...", "titulo": "...", "descricao": "..." }
          ]
        }
      `;

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      
      // Limpar possível markdown da resposta
      const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
      const data = JSON.parse(jsonStr);

      insightsCache.set(cacheKey, { data, timestamp: Date.now() });
      res.json(data);
    } catch (e) {
      console.error('Gemini Error:', e);
      res.status(500).json({ error: 'Falha ao gerar insights inteligentes' });
    }
  });

  app.post('/api/admin/ai-resumo-conselho', async (req, res) => {
    try {
      const { dadosTrimestre } = req.body;
      const model = ai.getGenerativeModel({ model: "gemini-1.5-flash" });
      const prompt = `
        Com base nestes dados estratégicos trimestrais da Uniodonto Passos:
        ${JSON.stringify(dadosTrimestre, null, 2)}
        
        Gere um parágrafo executivo de 3-4 frases para o Dashboard do Conselho Deliberativo.
        Use linguagem formal, sóbria e não técnica. Foco em governança, crescimento sustentável e saúde financeira da cooperativa.
        Retorne apenas o texto do parágrafo, sem saudações ou comentários.
      `;

      const result = await model.generateContent(prompt);
      const resumo = result.response.text().trim();
      res.json({ resumo, timestamp: new Date().toISOString() });
    } catch (e) {
      console.error('Gemini Resumo Error:', e);
      res.status(500).json({ error: 'Erro ao gerar resumo executivo' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { port: Number(process.env.HMR_PORT || '24678') },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
