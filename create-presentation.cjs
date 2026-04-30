const pptxgen = require("pptxgenjs");

// Brand Colors (from index.css)
const DARK_BG   = "12000D";
const WINE      = "C1005B";
const WINE_DARK = "8E0043";
const CYAN      = "60EBFF";
const PURPLE    = "BF9CFF";
const PEACH     = "FF9FAD";
const LIME      = "E1FF7B";
const WHITE     = "FFFFFF";
const LIGHT_BG  = "F8F9FA";
const DARK_TEXT = "111827";
const MID_GRAY  = "6B7280";
const CARD_LINE = "E5E7EB";

const mkShadow  = () => ({ type: "outer", blur: 10, offset: 3, angle: 145, color: "000000", opacity: 0.10 });
const mkWineShadow = () => ({ type: "outer", blur: 16, offset: 4, angle: 145, color: WINE, opacity: 0.30 });

let pres = new pptxgen();
pres.layout = "LAYOUT_16x9";
pres.title  = "Dashboard Inteligente - Uniodonto Passos MVP";
pres.author = "FerTaise Tech";

// =============================================
// SLIDE 1: CAPA
// =============================================
{
  let s = pres.addSlide();
  s.background = { color: DARK_BG };

  // Decorative circles
  s.addShape(pres.shapes.OVAL, { x: 6.5, y: -2.2, w: 6.5, h: 6.5, fill: { color: WINE, transparency: 88 }, line: { color: WINE } });
  s.addShape(pres.shapes.OVAL, { x: -1.0, y: 3.5, w: 3.2, h: 3.2, fill: { color: CYAN, transparency: 90 }, line: { color: CYAN } });
  s.addShape(pres.shapes.OVAL, { x: 0.2, y: 4.2, w: 1.2, h: 1.2, fill: { color: WINE, transparency: 80 }, line: { color: WINE } });

  // Logo circle
  s.addShape(pres.shapes.OVAL, { x: 0.65, y: 1.05, w: 1.7, h: 1.7, fill: { color: WINE }, line: { color: WHITE, width: 2.5 }, shadow: mkWineShadow() });
  s.addText("U", { x: 0.65, y: 1.05, w: 1.7, h: 1.7, fontSize: 50, bold: true, color: WHITE, align: "center", valign: "middle", fontFace: "Arial Black", margin: 0 });

  // Company name
  s.addText("UNIODONTO PASSOS", { x: 2.6, y: 1.15, w: 7.0, h: 0.42, fontSize: 10, bold: true, color: CYAN, fontFace: "Arial", charSpacing: 5, margin: 0 });

  // Main title
  s.addText("Dashboard", { x: 2.6, y: 1.58, w: 7.0, h: 0.85, fontSize: 52, bold: true, color: WHITE, fontFace: "Arial Black", margin: 0 });
  s.addText("Inteligente", { x: 2.6, y: 2.42, w: 7.0, h: 0.85, fontSize: 52, bold: true, color: WINE, fontFace: "Arial Black", margin: 0 });

  // MVP badge
  s.addShape(pres.shapes.RECTANGLE, { x: 2.6, y: 3.48, w: 2.5, h: 0.38, fill: { color: WINE }, line: { color: WINE } });
  s.addText("Apresentação do MVP  ·  2026", { x: 2.6, y: 3.48, w: 2.5, h: 0.38, fontSize: 10, bold: true, color: WHITE, align: "center", valign: "middle", fontFace: "Arial", margin: 0 });

  // Footer
  s.addText("Desenvolvido por FerTaise Tech", { x: 0.5, y: 5.18, w: 9.0, h: 0.28, fontSize: 9, color: "999999", align: "center", fontFace: "Calibri", margin: 0 });
}

// =============================================
// SLIDE 2: O DESAFIO
// =============================================
{
  let s = pres.addSlide();
  s.background = { color: LIGHT_BG };

  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.12, h: 5.625, fill: { color: WINE }, line: { color: WINE } });

  s.addText("O Desafio da Gestão", { x: 0.42, y: 0.35, w: 9.2, h: 0.55, fontSize: 30, bold: true, color: DARK_TEXT, fontFace: "Arial Black", margin: 0 });
  s.addText("Problemas que motivaram o desenvolvimento da plataforma", { x: 0.42, y: 0.92, w: 9.2, h: 0.30, fontSize: 12, color: MID_GRAY, fontFace: "Calibri", margin: 0 });

  const problems = [
    { emoji: "📊", title: "Dados Fragmentados",    desc: "Informações espalhadas em planilhas isoladas, sem consolidação dos indicadores da cooperativa." },
    { emoji: "⏱️", title: "Processos Manuais",     desc: "Geração de relatórios lenta e propensa a erros, comprometendo a agilidade na tomada de decisão." },
    { emoji: "👁️", title: "Sem Visibilidade Real", desc: "Líderes sem acesso rápido a métricas de leads, NPS, cancelamentos e performance em tempo real." },
  ];

  const cX = [0.42, 3.58, 6.74];
  const cW = 2.9, cH = 3.2, cY = 1.38;

  problems.forEach((p, i) => {
    s.addShape(pres.shapes.RECTANGLE, { x: cX[i], y: cY, w: cW, h: cH, fill: { color: WHITE }, line: { color: CARD_LINE, width: 1 }, shadow: mkShadow() });
    s.addShape(pres.shapes.RECTANGLE, { x: cX[i], y: cY, w: cW, h: 0.07, fill: { color: WINE }, line: { color: WINE } });

    s.addShape(pres.shapes.OVAL, { x: cX[i] + 0.25, y: cY + 0.22, w: 0.72, h: 0.72, fill: { color: WINE, transparency: 88 }, line: { color: WINE } });
    s.addText(p.emoji, { x: cX[i] + 0.25, y: cY + 0.22, w: 0.72, h: 0.72, fontSize: 22, align: "center", valign: "middle", margin: 0 });

    s.addText(p.title, { x: cX[i] + 0.2, y: cY + 1.15, w: cW - 0.4, h: 0.48, fontSize: 14, bold: true, color: DARK_TEXT, fontFace: "Arial Black", margin: 0 });
    s.addText(p.desc,  { x: cX[i] + 0.2, y: cY + 1.68, w: cW - 0.4, h: 1.32, fontSize: 11, color: MID_GRAY, fontFace: "Calibri", margin: 0 });
  });
}

// =============================================
// SLIDE 3: A SOLUÇÃO
// =============================================
{
  let s = pres.addSlide();
  s.background = { color: DARK_BG };

  s.addShape(pres.shapes.OVAL, { x: 7.2, y: 0.3, w: 4.2, h: 4.2, fill: { color: WINE, transparency: 90 }, line: { color: WINE } });
  s.addShape(pres.shapes.OVAL, { x: -0.5, y: 3.5, w: 2.5, h: 2.5, fill: { color: CYAN, transparency: 92 }, line: { color: CYAN } });

  s.addText("A SOLUÇÃO", { x: 0.6, y: 0.45, w: 7, h: 0.38, fontSize: 10, bold: true, color: CYAN, fontFace: "Arial", charSpacing: 5, margin: 0 });
  s.addText("Uma plataforma de", { x: 0.6, y: 0.85, w: 7, h: 0.75, fontSize: 44, bold: true, color: WHITE, fontFace: "Arial Black", margin: 0 });
  s.addText("gestão inteligente", { x: 0.6, y: 1.58, w: 7, h: 0.75, fontSize: 44, bold: true, color: WINE, fontFace: "Arial Black", margin: 0 });
  s.addText("para a Uniodonto.", { x: 0.6, y: 2.31, w: 7, h: 0.75, fontSize: 44, bold: true, color: WHITE, fontFace: "Arial Black", margin: 0 });

  const stats = [
    { value: "18+",  label: "Módulos de gestão\nintegrados", color: CYAN },
    { value: "2",    label: "Plataformas:\nAdmin + Cliente", color: PURPLE },
    { value: "100%", label: "Dados\nem tempo real", color: LIME },
  ];

  const sX = [0.5, 3.65, 6.8];
  stats.forEach((st, i) => {
    s.addShape(pres.shapes.RECTANGLE, { x: sX[i], y: 3.7, w: 2.8, h: 1.58, fill: { color: WHITE, transparency: 94 }, line: { color: st.color, transparency: 70 } });
    s.addShape(pres.shapes.RECTANGLE, { x: sX[i], y: 3.7, w: 0.07, h: 1.58, fill: { color: st.color }, line: { color: st.color } });
    s.addText(st.value, { x: sX[i] + 0.2, y: 3.78, w: 2.5, h: 0.65, fontSize: 36, bold: true, color: st.color, fontFace: "Arial Black", margin: 0 });
    s.addText(st.label, { x: sX[i] + 0.2, y: 4.46, w: 2.5, h: 0.70, fontSize: 11, color: WHITE, fontFace: "Calibri", margin: 0 });
  });
}

// =============================================
// SLIDE 4: DUAS PLATAFORMAS
// =============================================
{
  let s = pres.addSlide();
  s.background = { color: LIGHT_BG };

  // Left half - dark
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 5.0, h: 5.625, fill: { color: WINE_DARK }, line: { color: WINE_DARK } });

  // Admin side
  s.addText("PAINEL", {        x: 0.45, y: 0.55, w: 4.1, h: 0.7, fontSize: 30, bold: true, color: WHITE, fontFace: "Arial Black", margin: 0 });
  s.addText("ADMINISTRATIVO", { x: 0.45, y: 1.22, w: 4.1, h: 0.55, fontSize: 22, bold: true, color: PEACH,  fontFace: "Arial Black", margin: 0 });
  s.addText("Para gestores e diretores", { x: 0.45, y: 1.85, w: 4.1, h: 0.32, fontSize: 11, color: "DDDDDD", fontFace: "Calibri", margin: 0 });

  const adminFeats = [
    "Dashboard de KPIs em tempo real",
    "Gestão de Leads e Vendas",
    "Controle de Beneficiários",
    "Análise de Cancelamentos e NPS",
    "Relatórios e Investimentos",
    "Gestão de Núcleos e Dentistas",
  ];
  adminFeats.forEach((f, i) => {
    s.addShape(pres.shapes.OVAL, { x: 0.42, y: 2.32 + i * 0.48, w: 0.18, h: 0.18, fill: { color: CYAN }, line: { color: CYAN } });
    s.addText(f, { x: 0.72, y: 2.26 + i * 0.48, w: 3.9, h: 0.36, fontSize: 11, color: WHITE, fontFace: "Calibri", margin: 0 });
  });

  // Client side
  s.addText("PORTAL",    { x: 5.35, y: 0.55, w: 4.2, h: 0.7,  fontSize: 30, bold: true, color: DARK_TEXT, fontFace: "Arial Black", margin: 0 });
  s.addText("DO CLIENTE", { x: 5.35, y: 1.22, w: 4.2, h: 0.55, fontSize: 22, bold: true, color: WINE,       fontFace: "Arial Black", margin: 0 });
  s.addText("Para beneficiários e leads", { x: 5.35, y: 1.85, w: 4.2, h: 0.32, fontSize: 11, color: MID_GRAY, fontFace: "Calibri", margin: 0 });

  const clientFeats = [
    "Simulação de planos online",
    "Indicação de amigos",
    "Consulta de benefícios",
    "Busca de dentistas credenciados",
    "Informações sobre planos",
    "Canal de contato direto",
  ];
  clientFeats.forEach((f, i) => {
    s.addShape(pres.shapes.OVAL, { x: 5.33, y: 2.32 + i * 0.48, w: 0.18, h: 0.18, fill: { color: WINE }, line: { color: WINE } });
    s.addText(f, { x: 5.63, y: 2.26 + i * 0.48, w: 4.0, h: 0.36, fontSize: 11, color: DARK_TEXT, fontFace: "Calibri", margin: 0 });
  });

  // Center divider
  s.addShape(pres.shapes.LINE, { x: 5.0, y: 0.25, w: 0, h: 5.1, line: { color: WINE, width: 2.5 } });
}

// =============================================
// SLIDE 5: MÓDULOS ADMINISTRATIVOS
// =============================================
{
  let s = pres.addSlide();
  s.background = { color: LIGHT_BG };

  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.12, h: 5.625, fill: { color: WINE }, line: { color: WINE } });

  s.addText("Módulos do Painel Administrativo", { x: 0.42, y: 0.3, w: 9.2, h: 0.55, fontSize: 28, bold: true, color: DARK_TEXT, fontFace: "Arial Black", margin: 0 });
  s.addText("18 módulos integrados para gestão completa da cooperativa", { x: 0.42, y: 0.88, w: 9.2, h: 0.28, fontSize: 12, color: MID_GRAY, fontFace: "Calibri", margin: 0 });

  const modules = [
    "Dashboard",     "Indicadores",   "Leads",
    "Vendas",        "Beneficiários", "Cancelamentos",
    "NPS",           "Contratos",     "Investimentos",
    "Marketing",     "Orig. Clientes","Indicações",
    "Dentistas",     "Núcleos",       "Alertas",
    "Hierarquia",    "Envio de Dados","Relatórios",
  ];

  const mW = 2.85, mH = 0.60, mGapX = 0.16, mGapY = 0.09;
  const mSX = 0.42, mSY = 1.30;

  modules.forEach((mod, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = mSX + col * (mW + mGapX);
    const y = mSY + row * (mH + mGapY);

    s.addShape(pres.shapes.RECTANGLE, { x, y, w: mW, h: mH, fill: { color: WHITE }, line: { color: CARD_LINE, width: 1 }, shadow: { type: "outer", blur: 6, offset: 2, angle: 145, color: "000000", opacity: 0.07 } });
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.07, h: mH, fill: { color: WINE }, line: { color: WINE } });
    s.addText(mod, { x: x + 0.18, y: y + 0.12, w: mW - 0.25, h: mH - 0.24, fontSize: 12, bold: true, color: DARK_TEXT, fontFace: "Calibri", margin: 0 });
  });
}

// =============================================
// SLIDE 6: KPIs EM TEMPO REAL
// =============================================
{
  let s = pres.addSlide();
  s.background = { color: DARK_BG };

  s.addShape(pres.shapes.OVAL, { x: -1.5, y: -1.8, w: 5.5, h: 5.5, fill: { color: WINE, transparency: 90 }, line: { color: WINE } });
  s.addShape(pres.shapes.OVAL, { x: 8.0, y: 2.5, w: 3.5, h: 3.5, fill: { color: CYAN, transparency: 92 }, line: { color: CYAN } });

  s.addText("KPIs EM TEMPO REAL", { x: 0.5, y: 0.35, w: 9, h: 0.38, fontSize: 10, bold: true, color: CYAN, fontFace: "Arial", charSpacing: 5, margin: 0 });
  s.addText("Indicadores do Dashboard Principal", { x: 0.5, y: 0.75, w: 9, h: 0.52, fontSize: 28, bold: true, color: WHITE, fontFace: "Arial Black", margin: 0 });

  const kpis = [
    { value: "145",    label: "Leads\nAtivos",          color: CYAN,   change: "+12% este mês" },
    { value: "12,4%",  label: "Taxa de\nConversão",      color: PURPLE, change: "+2.1pp vs anterior" },
    { value: "42",     label: "Novos\nBeneficiários",    color: PEACH,  change: "Mês atual" },
    { value: "R$ 125k",label: "Receita\nEstimada",       color: LIME,   change: "Projeção mensal" },
  ];

  const kX = [0.38, 2.84, 5.30, 7.76];
  const kW = 2.12, kH = 3.45, kY = 1.6;

  kpis.forEach((k, i) => {
    s.addShape(pres.shapes.RECTANGLE, { x: kX[i], y: kY, w: kW, h: kH, fill: { color: WHITE, transparency: 93 }, line: { color: k.color, transparency: 70 } });
    s.addShape(pres.shapes.RECTANGLE, { x: kX[i], y: kY, w: kW, h: 0.07, fill: { color: k.color }, line: { color: k.color } });

    s.addText(k.value, { x: kX[i] + 0.1, y: kY + 0.3, w: kW - 0.2, h: 1.0, fontSize: 34, bold: true, color: k.color, fontFace: "Arial Black", align: "center", margin: 0 });

    s.addText(k.label, { x: kX[i] + 0.1, y: kY + 1.42, w: kW - 0.2, h: 0.85, fontSize: 13, color: WHITE, fontFace: "Calibri", align: "center", margin: 0 });

    s.addShape(pres.shapes.RECTANGLE, { x: kX[i] + 0.14, y: kY + 2.7, w: kW - 0.28, h: 0.5, fill: { color: k.color, transparency: 82 }, line: { color: k.color, transparency: 82 } });
    s.addText(k.change, { x: kX[i] + 0.14, y: kY + 2.7, w: kW - 0.28, h: 0.5, fontSize: 9, color: k.color, fontFace: "Calibri", align: "center", valign: "middle", margin: 0 });
  });

  s.addText("* Dados de demonstração do MVP", { x: 0.5, y: 5.25, w: 9, h: 0.22, fontSize: 8, color: "888888", fontFace: "Calibri", margin: 0 });
}

// =============================================
// SLIDE 7: PORTAL DO CLIENTE
// =============================================
{
  let s = pres.addSlide();
  s.background = { color: LIGHT_BG };

  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.12, h: 5.625, fill: { color: WINE }, line: { color: WINE } });

  s.addText("Portal do Cliente", { x: 0.42, y: 0.3, w: 9.2, h: 0.55, fontSize: 28, bold: true, color: DARK_TEXT, fontFace: "Arial Black", margin: 0 });
  s.addText("Interface voltada ao beneficiário — acessível e intuitiva", { x: 0.42, y: 0.88, w: 9.2, h: 0.28, fontSize: 12, color: MID_GRAY, fontFace: "Calibri", margin: 0 });

  const features = [
    { emoji: "🏠", title: "Home",              desc: "Visão geral do plano e atalhos rápidos para os principais recursos" },
    { emoji: "💰", title: "Simular Plano",     desc: "Cotação online em tempo real com diferentes modalidades" },
    { emoji: "👥", title: "Indicar Amigos",    desc: "Programa de indicações com rastreamento e bonificações" },
    { emoji: "📋", title: "Meus Planos",       desc: "Consulta detalhada de coberturas e condições do plano" },
    { emoji: "✅", title: "Benefícios",        desc: "Lista completa de benefícios e procedimentos cobertos" },
    { emoji: "🦷", title: "Buscar Dentista",   desc: "Mapa interativo com dentistas credenciados na região" },
  ];

  const fW = 2.88, fH = 1.88, fGapX = 0.18, fGapY = 0.20;
  const fSX = 0.42, fSY = 1.35;

  features.forEach((f, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = fSX + col * (fW + fGapX);
    const y = fSY + row * (fH + fGapY);

    s.addShape(pres.shapes.RECTANGLE, { x, y, w: fW, h: fH, fill: { color: WHITE }, line: { color: CARD_LINE, width: 1 }, shadow: mkShadow() });
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: fW, h: 0.07, fill: { color: WINE }, line: { color: WINE } });

    s.addText(f.emoji, { x: x + 0.22, y: y + 0.16, w: 0.58, h: 0.52, fontSize: 22, align: "center", valign: "middle", margin: 0 });
    s.addText(f.title, { x: x + 0.9,  y: y + 0.20, w: fW - 1.05, h: 0.40, fontSize: 13, bold: true, color: DARK_TEXT, fontFace: "Arial Black", margin: 0 });
    s.addText(f.desc,  { x: x + 0.2,  y: y + 0.80, w: fW - 0.4,  h: 0.95, fontSize: 11, color: MID_GRAY, fontFace: "Calibri", margin: 0 });
  });
}

// =============================================
// SLIDE 8: TECNOLOGIA
// =============================================
{
  let s = pres.addSlide();
  s.background = { color: DARK_BG };

  s.addShape(pres.shapes.OVAL, { x: 7.8, y: 1.5, w: 4.0, h: 4.0, fill: { color: CYAN, transparency: 92 }, line: { color: CYAN } });
  s.addShape(pres.shapes.OVAL, { x: -0.5, y: -0.5, w: 3.0, h: 3.0, fill: { color: WINE, transparency: 90 }, line: { color: WINE } });

  s.addText("TECNOLOGIA", { x: 0.6, y: 0.4, w: 8, h: 0.38, fontSize: 10, bold: true, color: CYAN, fontFace: "Arial", charSpacing: 5, margin: 0 });
  s.addText("Stack do MVP", { x: 0.6, y: 0.8, w: 7, h: 0.6, fontSize: 34, bold: true, color: WHITE, fontFace: "Arial Black", margin: 0 });

  const tech = [
    { name: "React + TypeScript", role: "Frontend — interface e componentização",        color: CYAN   },
    { name: "Vite",               role: "Build tool — compilação ultra-rápida",           color: PURPLE },
    { name: "Tailwind CSS v4",    role: "Estilização — design system da marca",           color: PEACH  },
    { name: "Firebase Hosting",   role: "Hospedagem — deploy contínuo e CDN global",      color: LIME   },
    { name: "Framer Motion",      role: "Animações — transições e micro-interações",      color: CYAN   },
    { name: "Recharts",           role: "Gráficos — visualização de dados e dashboards", color: PURPLE },
  ];

  const tW = 4.1, tH = 0.82, tGapX = 0.5, tGapY = 0.14;
  const tSX = 0.5, tSY = 1.65;

  tech.forEach((t, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = tSX + col * (tW + tGapX);
    const y = tSY + row * (tH + tGapY);

    s.addShape(pres.shapes.RECTANGLE, { x, y, w: tW, h: tH, fill: { color: WHITE, transparency: 93 }, line: { color: t.color, transparency: 75 } });
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.07, h: tH, fill: { color: t.color }, line: { color: t.color } });

    s.addText(t.name, { x: x + 0.2, y: y + 0.1, w: tW - 0.25, h: 0.36, fontSize: 14, bold: true, color: t.color, fontFace: "Arial Black", margin: 0 });
    s.addText(t.role, { x: x + 0.2, y: y + 0.46, w: tW - 0.25, h: 0.28, fontSize: 10, color: "CCCCCC", fontFace: "Calibri", margin: 0 });
  });
}

// =============================================
// SLIDE 9: PRÓXIMOS PASSOS
// =============================================
{
  let s = pres.addSlide();
  s.background = { color: LIGHT_BG };

  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.12, h: 5.625, fill: { color: WINE }, line: { color: WINE } });

  s.addText("Próximos Passos", { x: 0.42, y: 0.3, w: 9.2, h: 0.55, fontSize: 28, bold: true, color: DARK_TEXT, fontFace: "Arial Black", margin: 0 });
  s.addText("Roadmap de evolução do MVP para a versão de produção", { x: 0.42, y: 0.88, w: 9.2, h: 0.28, fontSize: 12, color: MID_GRAY, fontFace: "Calibri", margin: 0 });

  const steps = [
    { num: "1", title: "Autenticação Real",      desc: "Integração com Firebase Auth — login seguro com múltiplos perfis e hierarquia de acesso",     status: "Em andamento", sTextColor: "E65100", sBgColor: "FFF3E0" },
    { num: "2", title: "Banco de Dados",         desc: "Migração dos dados mockados para Firestore — atualização em tempo real e sincronização",       status: "Planejado",    sTextColor: "1976D2", sBgColor: "E3F2FD" },
    { num: "3", title: "Integração de Sistemas", desc: "Conexão com sistemas existentes da cooperativa — importação de dados reais e histórico",       status: "Futuro",       sTextColor: "2E7D32", sBgColor: "E8F5E9" },
    { num: "4", title: "Go Live em Produção",    desc: "Domínio personalizado, testes de carga, treinamento da equipe e lançamento oficial",           status: "Futuro",       sTextColor: "2E7D32", sBgColor: "E8F5E9" },
  ];

  steps.forEach((st, i) => {
    const y = 1.35 + i * 0.98;

    s.addShape(pres.shapes.OVAL, { x: 0.42, y: y + 0.06, w: 0.58, h: 0.58, fill: { color: WINE }, line: { color: WINE } });
    s.addText(st.num, { x: 0.42, y: y + 0.06, w: 0.58, h: 0.58, fontSize: 16, bold: true, color: WHITE, align: "center", valign: "middle", fontFace: "Arial Black", margin: 0 });

    s.addShape(pres.shapes.RECTANGLE, { x: 1.2, y, w: 8.4, h: 0.82, fill: { color: WHITE }, line: { color: CARD_LINE, width: 1 }, shadow: { type: "outer", blur: 6, offset: 2, angle: 145, color: "000000", opacity: 0.06 } });

    s.addText(st.title, { x: 1.42, y: y + 0.08, w: 4.5, h: 0.32, fontSize: 13, bold: true, color: DARK_TEXT, fontFace: "Arial Black", margin: 0 });
    s.addText(st.desc,  { x: 1.42, y: y + 0.44, w: 5.8, h: 0.30, fontSize: 10, color: MID_GRAY, fontFace: "Calibri", margin: 0 });

    s.addShape(pres.shapes.RECTANGLE, { x: 8.0, y: y + 0.2, w: 1.42, h: 0.34, fill: { color: st.sBgColor }, line: { color: st.sBgColor } });
    s.addText(st.status, { x: 8.0, y: y + 0.2, w: 1.42, h: 0.34, fontSize: 9, bold: true, color: st.sTextColor, align: "center", valign: "middle", fontFace: "Calibri", margin: 0 });
  });
}

// =============================================
// SLIDE 10: ENCERRAMENTO
// =============================================
{
  let s = pres.addSlide();
  s.background = { color: DARK_BG };

  s.addShape(pres.shapes.OVAL, { x: 2.8, y: -2.0, w: 8.5, h: 8.5, fill: { color: WINE, transparency: 91 }, line: { color: WINE } });
  s.addShape(pres.shapes.OVAL, { x: -0.8, y: 3.2, w: 3.2, h: 3.2, fill: { color: CYAN, transparency: 90 }, line: { color: CYAN } });

  // Logo
  s.addShape(pres.shapes.OVAL, { x: 3.9, y: 0.45, w: 2.2, h: 2.2, fill: { color: WINE }, line: { color: WHITE, width: 3 }, shadow: mkWineShadow() });
  s.addText("U", { x: 3.9, y: 0.45, w: 2.2, h: 2.2, fontSize: 64, bold: true, color: WHITE, align: "center", valign: "middle", fontFace: "Arial Black", margin: 0 });

  s.addText("Obrigado!", { x: 1.0, y: 2.9, w: 8.0, h: 0.85, fontSize: 52, bold: true, color: WHITE, fontFace: "Arial Black", align: "center", margin: 0 });
  s.addText("Uniodonto Passos  ·  Dashboard Inteligente MVP", { x: 1.0, y: 3.82, w: 8.0, h: 0.40, fontSize: 14, color: CYAN, fontFace: "Calibri", align: "center", margin: 0 });

  s.addShape(pres.shapes.LINE, { x: 3.5, y: 4.42, w: 3.0, h: 0, line: { color: WINE, width: 1.5 } });

  s.addText("Desenvolvido por FerTaise Tech  ·  2026", { x: 1.0, y: 4.62, w: 8.0, h: 0.30, fontSize: 10, color: "AAAAAA", fontFace: "Calibri", align: "center", margin: 0 });
}

// =============================================
// WRITE FILE
// =============================================
pres.writeFile({ fileName: "Dashboard_MVP_Uniodonto.pptx" })
  .then(() => console.log("✅ Apresentação criada: Dashboard_MVP_Uniodonto.pptx"))
  .catch(err => console.error("❌ Erro ao criar:", err));
