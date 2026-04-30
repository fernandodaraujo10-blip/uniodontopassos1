import { initializeApp } from 'firebase-admin/app';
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

  const collections = [
    { table: 'usuarios', collection: 'usuarios', id: 'id' },
    { table: 'leads', collection: 'leads', id: 'id' },
    { table: 'contratos', collection: 'contratos', id: 'id' },
    { table: 'cancelamentos', collection: 'cancelamentos', id: 'id' },
    { table: 'nucleos', collection: 'nucleos', id: 'id' },
    { table: 'configuracoes', collection: 'configuracoes', id: 'chave' }
  ];

  for (const item of collections) {
    console.log(`📦 Migrando ${item.table}...`);
    try {
      const data = dbSqlite.prepare(`SELECT * FROM ${item.table}`).all() as any[];
      console.log(`Found ${data.length} records in ${item.table}`);
      
      for (const row of data) {
        const docId = String(row[item.id]);
        const cleanedRow = { ...row };
        
        // Transformações específicas
        if (item.table === 'usuarios') {
          try {
             cleanedRow.telas_permitidas = JSON.parse(row.telas_permitidas || '[]');
          } catch(e) { cleanedRow.telas_permitidas = []; }
        }
        
        // Converter campos de data para Timestamp
        for (const key in cleanedRow) {
          if (key.includes('data') || key.includes('created_at')) {
            if (cleanedRow[key]) {
              cleanedRow[key] = Timestamp.fromDate(new Date(cleanedRow[key]));
            }
          }
          // Converter números
          if (['valor_estimado', 'valor_mensal', 'permanencia_meses', 'valor_perdido', 'investimento'].includes(key)) {
            cleanedRow[key] = Number(cleanedRow[key]) || 0;
          }
          if (key === 'ativo') cleanedRow[key] = Number(cleanedRow[key]);
        }

        await dbFirestore.collection(item.collection).doc(docId).set(cleanedRow);
      }
      console.log(`✅ ${item.table} migrado.`);
    } catch (err) {
      console.error(`❌ Erro em ${item.table}:`, err);
    }
  }

  console.log('🏁 Processo finalizado.');
  process.exit(0);
}

migrate();
