# Histórico de Versões - Uniodonto MVP

Este documento registra as implementações recém integradas e o avanço de escopo ao longo do desenvolvimento do painel administrativo e do frontend comercial (Simulação de Planos).

---

## 🚀 Versão 1.3 (Atual)

Nesta versão, o foco principal foi voltado para a **conversão, controle do relacionamento com clientes (CRM)** e para a **análise de performance financeira**. As seguintes funcionalidades prioritárias foram entregues:

### 1. Integração Chatbot + Histórico do Cliente (P3)
- **Status:** Entregue ✅
- **Detalhes:** O sistema de chatbot da Home Page e do painel do Beneficiário aprende contexto via IA através do histórico salvo no banco (`SQLite`). Clientes que já realizaram simulações recentemente são saudados utilizando seu último plano de escolha ("Olá João! 👋 Vejo que se interessou pelo nosso **Plano Individual Plus**...").
- **Backend Centralizado:** Foi feita a migração da chamada da API (`Google GenAI`) do Frontend para rotas de back-end (`GET /api/chat/historico/:clienteId` e `POST /api/chat/message`), proporcionando muito mais segurança ao esconder as chaves de API e injetando contexto restrito do Servidor perante a base de dados em tempo real.

### 2. Dashboard ROI (Receita vs Investimento) (P4)
- **Status:** Entregue ✅
- **Detalhes:** A página administrativa de "Indicadores" ganhou um dashboard robusto para acompanhamento monetário das campanhas (`/admin/indicadores`).
- **Análise Lógica:** A aplicação puxa os montantes de receita (`ticket médio de vendas atreladas ao filtro` vs `R$ Investido na tabela ads_investments`) e projeta as cards correspondentes ao % do Retorno do Investimento (ROI), à métrica de Payback de Retorno, CPL, além de um demonstrativo em formato de linha utilizando a biblioteca **Recharts** com o progresso de ganho ao longo dos dias.

### 3. Explicitação de CRM no Fluxo (Notice LGPD) (P5)
- **Status:** Entregue ✅
- **Detalhes:** Visando total transparência e concordância com os novos regulamentos de coleta e proteção de dados, implementamos o componente `<CRMNotice />`.
- **Tela de Planos e Simulação:** Nos momentos cruciais de fechamento, usuários são proativamente avisados pelo sistema através de informativos que explicam que os dados são armazenados de forma confiável através do *CRM* e que um consultor entrará em contato em breve. A aplicação também ganhou uma rota de `/politica-privacidade` acessível globalmente a partir da interatividade de link destes avisos.

---

## 🛠️ Versão 1.2
*(Abaixo está um breve panorama do que antecedeu a versão atual, focando na base do sistema)*
- **Dashboard e Menu Admin:** Dashboard inicial com gestão de status do Lead (Novo > Vendas).
- **Simulador de Faturamento do Cliente:** Fluxo online de captação, salvando no DB através das etapas de Cadastro > Plano > Opção Financeira.
- **Estruturação do Sistema SQLite:** Criação da tabela principal (`leads`) em `server.ts`. Múltiplos status integrados.
