import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import Database from 'better-sqlite3';

// Inicializa Firebase Admin
initializeApp({
  projectId: 'uniodonto-passos1'
});

const dbFirestore = getFirestore();
const dbSqlite = new Database('../core.db');

async function migrate() {
  console.log('🚀 Iniciando migração para Firestore...');

  // 1. Usuários
  console.log('👥 Migrando Usuários...');
  const usuarios = dbSqlite.prepare('SELECT * FROM usuarios').all() as any[];
  for (const user of usuarios) {
    // Tratamento de telas_permitidas (JSON no SQLite)
    let telas = [];
    try {
      telas = JSON.parse(user.telas_permitidas || '[]');
    } catch (e) {
      telas = [];
    }
    
    await dbFirestore.collection('usuarios').doc(String(user.id)).set({
      nome: user.nome,
      email: user.email,
      senha: user.senha,
      perfil: user.perfil,
      status: user.status || 'Ativo',
      telas_permitidas: telas,
      avatar_url: user.avatar_url || '',
      created_at: Timestamp.fromDate(new Date(user.created_at))
    });
  }

  // 2. Leads
  console.log('📈 Migrando Leads...');
  const leads = dbSqlite.prepare('SELECT * FROM leads').all() as any[];
  for (const lead of leads) {
    await dbFirestore.collection('leads').doc(String(lead.id)).set({
      nome: lead.nome,
      email: lead.email || '',
      telefone: lead.telefone || '',
      cidade: lead.cidade || 'Passos',
      status: lead.status || 'Novo',
      origem: lead.origem || 'Site',
      valor_estimado: Number(lead.valor_estimado) || 0,
      created_at: Timestamp.fromDate(new Date(lead.created_at))
    });
  }

  // 3. Contratos
  console.log('📑 Migrando Contratos...');
  const contratos = dbSqlite.prepare('SELECT * FROM contratos').all() as any[];
  for (const c of contratos) {
    await dbFirestore.collection('contratos').doc(String(c.id)).set({
      lead_id: c.lead_id,
      plano: c.plano || 'Essencial',
      valor_mensal: Number(c.valor_mensal) || 0,
      data_inicio: Timestamp.fromDate(new Date(c.data_inicio)),
      status: c.status || 'Ativo',
      ativo: c.ativo !== undefined ? Number(c.ativo) : 1,
      data_cancelamento: c.data_cancelamento ? Timestamp.fromDate(new Date(c.data_cancelamento)) : null
    });
  }

  // 4. Cancelamentos (Churn)
  console.log('📉 Migrando Cancelamentos...');
  const cancelamentos = dbSqlite.prepare('SELECT * FROM cancelamentos').all() as any[];
  for (const can of cancelamentos) {
    await dbFirestore.collection('cancelamentos').doc(String(can.id)).set({
      contrato_id: can.contrato_id,
      motivo: can.motivo || 'Outros',
      data_cancelamento: Timestamp.fromDate(new Date(can.data_cancelamento)),
      permanencia_meses: Number(can.permanencia_meses) || 0,
      valor_perdido: Number(can.valor_perdido) || 0
    });
  }

  // 5. Núcleos
  console.log('📍 Migrando Núcleos...');
  const nucleos = dbSqlite.prepare('SELECT * FROM nucleos').all() as any[];
  for (const n of nucleos) {
    await dbFirestore.collection('nucleos').doc(String(n.id)).set({
      nome: n.nome,
      status: n.status || 'Planejamento',
      investimento: Number(n.investimento) || 0,
      responsavel: n.responsavel || '',
      canais: n.canais || ''
    });
  }

  // 6. Configurações
  console.log('⚙️ Migrando Configurações...');
  const configs = dbSqlite.prepare('SELECT * FROM configuracoes').all() as any[];
  for (const conf of configs) {
    await dbFirestore.collection('configuracoes').doc(conf.chave).set({
      valor: conf.valor
    });
  }

  console.log('✅ Migração concluída com sucesso!');
  process.exit(0);
}

migrate().catch(err => {
  console.error('❌ Erro na migração:', err);
  process.exit(1);
});
