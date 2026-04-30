const pptxgen = require("pptxgenjs");

// Brand Colors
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

const mkShadow     = () => ({ type: "outer", blur: 10, offset: 3, angle: 145, color: "000000", opacity: 0.10 });
const mkWineShadow = () => ({ type: "outer", blur: 16, offset: 4, angle: 145, color: WINE,     opacity: 0.30 });

let pres = new pptxgen();
pres.layout = "LAYOUT_16x9";
pres.title  = "Sistema de Inteligência de Marketing e Crescimento - Uniodonto Passos";
pres.author = "FerTaise Tech";

// =============================================
// SLIDE 1: CAPA
// =============================================
{
  let s = pres.addSlide();
  s.background = { color: DARK_BG };

  s.addShape(pres.shapes.OVAL, { x: 6.2, y: -2.5, w: 7.5, h: 7.5, fill: { color: WINE,  transparency: 88 }, line: { color: WINE  } });
  s.addShape(pres.shapes.OVAL, { x: -1.2, y: 3.5,  w: 3.8, h: 3.8, fill: { color: CYAN,  transparency: 90 }, line: { color: CYAN  } });

  // Logo
  s.addShape(pres.shapes.OVAL, { x: 0.6, y: 0.75, w: 1.55, h: 1.55, fill: { color: WINE }, line: { color: WHITE, width: 2.5 }, shadow: mkWineShadow() });
  s.addText("U", { x: 0.6, y: 0.75, w: 1.55, h: 1.55, fontSize: 46, bold: true, color: WHITE, align: "center", valign: "middle", fontFace: "Arial Black", margin: 0 });

  // Label
  s.addText("UNIODONTO PASSOS", { x: 2.42, y: 0.85, w: 7.2, h: 0.4, fontSize: 10, bold: true, color: CYAN, fontFace: "Arial", charSpacing: 5, margin: 0 });

  // Main title
  s.addText("Sistema de Inteligência de", { x: 2.42, y: 1.32, w: 7.2, h: 0.72, fontSize: 34, bold: true, color: WHITE, fontFace: "Arial Black", margin: 0 });
  s.addText("Marketing e Crescimento", { x: 2.42, y: 2.02, w: 7.2, h: 0.72, fontSize: 34, bold: true, color: WINE, fontFace: "Arial Black", margin: 0 });

  // Subtitle banner
  s.addShape(pres.shapes.RECTANGLE, { x: 2.42, y: 2.92, w: 7.16, h: 0.46, fill: { color: WINE, transparency: 82 }, line: { color: WINE } });
  s.addText("Apresentação do MVP + Coleta de Feedback Estratégico", { x: 2.42, y: 2.92, w: 7.16, h: 0.46, fontSize: 12, bold: true, color: WHITE, align: "center", valign: "middle", fontFace: "Calibri", margin: 0 });

  // Date badge
  s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 4.42, w: 2.3, h: 0.36, fill: { color: WINE }, line: { color: WINE } });
  s.addText("01 de Maio de 2026", { x: 0.6, y: 4.42, w: 2.3, h: 0.36, fontSize: 10, bold: true, color: WHITE, align: "center", valign: "middle", fontFace: "Calibri", margin: 0 });

  s.addText("Desenvolvido por FerTaise Tech", { x: 0.5, y: 5.22, w: 9.0, h: 0.25, fontSize: 9, color: "888888", align: "center", fontFace: "Calibri", margin: 0 });
}

// =============================================
// SLIDE 2: OBJETIVO DA REUNIÃO
// =============================================
{
  let s = pres.addSlide();
  s.background = { color: LIGHT_BG };

  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.12, h: 5.625, fill: { color: WINE }, line: { color: WINE } });

  s.addText("🎯", { x: 0.38, y: 0.28, w: 0.52, h: 0.52, fontSize: 24, align: "center", margin: 0 });
  s.addText("Objetivo da Reunião", { x: 0.9, y: 0.3, w: 8.7, h: 0.55, fontSize: 30, bold: true, color: DARK_TEXT, fontFace: "Arial Black", margin: 0 });

  const goals = [
    "Apresentar o MVP do sistema",
    "Demonstrar visão de controle e crescimento",
    "Validar com a diretoria",
    "Coletar feedback estratégico",
    "Alinhar próximos passos",
  ];

  goals.forEach((g, i) => {
    const y = 1.05 + i * 0.47;
    s.addShape(pres.shapes.OVAL, { x: 0.38, y: y + 0.08, w: 0.3, h: 0.3, fill: { color: WINE }, line: { color: WINE } });
    s.addText(String(i + 1), { x: 0.38, y: y + 0.08, w: 0.3, h: 0.3, fontSize: 11, bold: true, color: WHITE, align: "center", valign: "middle", fontFace: "Arial Black", margin: 0 });
    s.addText(g, { x: 0.82, y, w: 8.8, h: 0.44, fontSize: 15, color: DARK_TEXT, fontFace: "Calibri", valign: "middle", margin: 0 });
  });

  // Quote box
  s.addShape(pres.shapes.RECTANGLE, { x: 0.38, y: 3.6, w: 9.2, h: 1.55, fill: { color: WINE, transparency: 92 }, line: { color: WINE } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0.38, y: 3.6, w: 0.07, h: 1.55, fill: { color: WINE }, line: { color: WINE } });
  s.addText("\"Hoje não é sobre um sistema pronto —", { x: 0.6, y: 3.72, w: 8.9, h: 0.42, fontSize: 15, italic: true, bold: true, color: WINE_DARK, fontFace: "Calibri", margin: 0 });
  s.addText("é sobre validar um caminho que pode melhorar as decisões da empresa.\"", { x: 0.6, y: 4.12, w: 8.9, h: 0.42, fontSize: 15, italic: true, bold: true, color: WINE_DARK, fontFace: "Calibri", margin: 0 });
  s.addText("— Fala de abertura", { x: 0.6, y: 4.72, w: 8.9, h: 0.3, fontSize: 11, bold: true, color: WINE, fontFace: "Calibri", margin: 0 });
}

// =============================================
// SLIDE 3: CENÁRIO ATUAL (PROBLEMA)
// =============================================
{
  let s = pres.addSlide();
  s.background = { color: DARK_BG };

  s.addShape(pres.shapes.OVAL, { x: 7.5, y: -1.2, w: 4.8, h: 4.8, fill: { color: PEACH, transparency: 93 }, line: { color: PEACH } });
  s.addShape(pres.shapes.OVAL, { x: -0.8, y: 3.5, w: 2.8, h: 2.8, fill: { color: WINE, transparency: 90 }, line: { color: WINE } });

  s.addText("🚨", { x: 0.4, y: 0.28, w: 0.55, h: 0.55, fontSize: 24, align: "center", margin: 0 });
  s.addText("Cenário Atual", { x: 0.95, y: 0.3, w: 8.5, h: 0.55, fontSize: 30, bold: true, color: WHITE, fontFace: "Arial Black", margin: 0 });

  const problems = [
    { emoji: "💸", text: "Investimentos distribuídos em vários canais" },
    { emoji: "🔍", text: "Falta de visão centralizada dos dados" },
    { emoji: "📉", text: "Dificuldade de medir retorno real de cada canal" },
    { emoji: "🤔", text: "Decisões baseadas em percepção, não em dados" },
    { emoji: "⚠️", text: "Possível desperdício de investimento" },
  ];

  // 2 col layout, 5th item centered
  const pW = 4.42, pH = 0.95, pGapX = 0.32, pGapY = 0.18;
  const pSX = 0.42, pSY = 1.05;

  problems.forEach((p, i) => {
    let x, y;
    if (i < 4) {
      x = pSX + (i % 2) * (pW + pGapX);
      y = pSY + Math.floor(i / 2) * (pH + pGapY);
    } else {
      x = (10 - pW) / 2;
      y = pSY + 2 * (pH + pGapY);
    }

    s.addShape(pres.shapes.RECTANGLE, { x, y, w: pW, h: pH, fill: { color: WHITE, transparency: 93 }, line: { color: PEACH } });
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.07, h: pH, fill: { color: PEACH }, line: { color: PEACH } });
    s.addText(p.emoji, { x: x + 0.15, y: y + 0.15, w: 0.55, h: 0.65, fontSize: 22, align: "center", valign: "middle", margin: 0 });
    s.addText(p.text,  { x: x + 0.78, y: y + 0.18, w: pW - 0.92, h: 0.58, fontSize: 13, color: WHITE, fontFace: "Calibri", valign: "middle", margin: 0 });
  });
}

// =============================================
// SLIDE 4: A SOLUÇÃO
// =============================================
{
  let s = pres.addSlide();
  s.background = { color: DARK_BG };

  s.addShape(pres.shapes.OVAL, { x: 7.6, y: 0.3, w: 4.5, h: 4.5, fill: { color: CYAN, transparency: 92 }, line: { color: CYAN } });

  s.addText("💡", { x: 0.42, y: 0.28, w: 0.55, h: 0.55, fontSize: 24, align: "center", margin: 0 });
  s.addText("A Solução", { x: 0.95, y: 0.3, w: 8.5, h: 0.55, fontSize: 30, bold: true, color: WHITE, fontFace: "Arial Black", margin: 0 });
  s.addText("Sistema que centraliza:", { x: 0.42, y: 0.94, w: 9, h: 0.34, fontSize: 13, color: CYAN, fontFace: "Calibri", margin: 0 });

  const solutions = [
    { icon: "📣", text: "Investimentos em marketing" },
    { icon: "🎯", text: "Leads e vendas"            },
    { icon: "💰", text: "Custo de aquisição (CAC)"  },
    { icon: "📈", text: "Retorno sobre investimento (ROI)" },
    { icon: "🔄", text: "Cancelamentos (Churn)"     },
    { icon: "⭐", text: "Satisfação (NPS)"           },
  ];

  const sW = 4.2, sH = 0.76, sGapX = 0.28, sGapY = 0.18;
  const sSX = 0.42, sSY = 1.42;

  solutions.forEach((sol, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = sSX + col * (sW + sGapX);
    const y = sSY + row * (sH + sGapY);

    s.addShape(pres.shapes.RECTANGLE, { x, y, w: sW, h: sH, fill: { color: WHITE, transparency: 93 }, line: { color: CYAN } });
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.07, h: sH, fill: { color: CYAN }, line: { color: CYAN } });
    s.addText(sol.icon, { x: x + 0.15, y: y + 0.1, w: 0.5, h: 0.56, fontSize: 20, align: "center", valign: "middle", margin: 0 });
    s.addText(sol.text, { x: x + 0.72, y: y + 0.1, w: sW - 0.85, h: 0.56, fontSize: 13, bold: true, color: WHITE, fontFace: "Calibri", valign: "middle", margin: 0 });
  });

  // Quote
  s.addShape(pres.shapes.RECTANGLE, { x: 0.42, y: 4.9, w: 9.16, h: 0.5, fill: { color: WINE, transparency: 84 }, line: { color: WINE } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0.42, y: 4.9, w: 0.07, h: 0.5, fill: { color: WINE }, line: { color: WINE } });
  s.addText("\"O objetivo é transformar marketing em um setor previsível, não um custo incerto.\"", { x: 0.62, y: 4.93, w: 8.9, h: 0.44, fontSize: 12, italic: true, color: PEACH, fontFace: "Calibri", valign: "middle", margin: 0 });
}

// =============================================
// SLIDE 5: INVESTIMENTOS ATUAIS
// =============================================
{
  let s = pres.addSlide();
  s.background = { color: LIGHT_BG };

  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.12, h: 5.625, fill: { color: WINE }, line: { color: WINE } });

  s.addText("📊", { x: 0.38, y: 0.28, w: 0.5, h: 0.5, fontSize: 22, align: "center", margin: 0 });
  s.addText("Investimentos Atuais", { x: 0.88, y: 0.3, w: 8.7, h: 0.52, fontSize: 28, bold: true, color: DARK_TEXT, fontFace: "Arial Black", margin: 0 });

  // ---- DIGITAL COLUMN ----
  s.addShape(pres.shapes.RECTANGLE, { x: 0.42, y: 1.0, w: 4.38, h: 0.37, fill: { color: WINE }, line: { color: WINE } });
  s.addText("Marketing Digital", { x: 0.55, y: 1.0, w: 4.25, h: 0.37, fontSize: 12, bold: true, color: WHITE, fontFace: "Arial Black", valign: "middle", margin: 0 });

  const digital = [
    { name: "RD Station", value: "R$ 3.994,28" },
    { name: "Meta Ads",   value: "R$ 1.557,22" },
    { name: "Google Ads", value: "R$ 911,72"   },
  ];
  digital.forEach((d, i) => {
    const y = 1.48 + i * 0.66;
    s.addShape(pres.shapes.RECTANGLE, { x: 0.42, y, w: 4.38, h: 0.56, fill: { color: WHITE }, line: { color: CARD_LINE, width: 1 }, shadow: { type: "outer", blur: 6, offset: 2, angle: 145, color: "000000", opacity: 0.06 } });
    s.addShape(pres.shapes.RECTANGLE, { x: 0.42, y, w: 0.06, h: 0.56, fill: { color: WINE }, line: { color: WINE } });
    s.addText(d.name,  { x: 0.58, y: y + 0.1, w: 2.4, h: 0.36, fontSize: 13, bold: true, color: DARK_TEXT, fontFace: "Calibri", margin: 0 });
    s.addText(d.value, { x: 2.9,  y: y + 0.1, w: 1.8, h: 0.36, fontSize: 14, bold: true, color: WINE, fontFace: "Arial Black", align: "right", margin: 0 });
  });
  const dSubY = 1.48 + 3 * 0.66;
  s.addShape(pres.shapes.RECTANGLE, { x: 0.42, y: dSubY, w: 4.38, h: 0.4, fill: { color: WINE, transparency: 88 }, line: { color: WINE } });
  s.addText("Subtotal Digital",  { x: 0.55, y: dSubY + 0.06, w: 2.4, h: 0.3, fontSize: 11, bold: true, color: WINE_DARK, fontFace: "Calibri", margin: 0 });
  s.addText("R$ 6.463,22",       { x: 2.7,  y: dSubY + 0.06, w: 2.0, h: 0.3, fontSize: 13, bold: true, color: WINE_DARK, fontFace: "Arial Black", align: "right", margin: 0 });

  // ---- OFFLINE COLUMN ----
  s.addShape(pres.shapes.RECTANGLE, { x: 5.2, y: 1.0, w: 4.38, h: 0.37, fill: { color: DARK_TEXT }, line: { color: DARK_TEXT } });
  s.addText("Offline", { x: 5.33, y: 1.0, w: 4.25, h: 0.37, fontSize: 12, bold: true, color: WHITE, fontFace: "Arial Black", valign: "middle", margin: 0 });

  const offline = [
    { name: "Rádio",      value: "R$ 2.430,50" },
    { name: "Painel LED", value: "R$ 400,00"   },
  ];
  offline.forEach((o, i) => {
    const y = 1.48 + i * 0.66;
    s.addShape(pres.shapes.RECTANGLE, { x: 5.2, y, w: 4.38, h: 0.56, fill: { color: WHITE }, line: { color: CARD_LINE, width: 1 }, shadow: { type: "outer", blur: 6, offset: 2, angle: 145, color: "000000", opacity: 0.06 } });
    s.addShape(pres.shapes.RECTANGLE, { x: 5.2, y, w: 0.06, h: 0.56, fill: { color: DARK_TEXT }, line: { color: DARK_TEXT } });
    s.addText(o.name,  { x: 5.36, y: y + 0.1, w: 2.4, h: 0.36, fontSize: 13, bold: true, color: DARK_TEXT, fontFace: "Calibri", margin: 0 });
    s.addText(o.value, { x: 6.5,  y: y + 0.1, w: 2.98, h: 0.36, fontSize: 14, bold: true, color: DARK_TEXT, fontFace: "Arial Black", align: "right", margin: 0 });
  });
  const oSubY = 1.48 + 2 * 0.66;
  s.addShape(pres.shapes.RECTANGLE, { x: 5.2, y: oSubY, w: 4.38, h: 0.4, fill: { color: "DDDDDD" }, line: { color: "DDDDDD" } });
  s.addText("Subtotal Offline",  { x: 5.33, y: oSubY + 0.06, w: 2.4, h: 0.3, fontSize: 11, bold: true, color: DARK_TEXT, fontFace: "Calibri", margin: 0 });
  s.addText("R$ 2.830,50",       { x: 6.5,  y: oSubY + 0.06, w: 2.98, h: 0.3, fontSize: 13, bold: true, color: DARK_TEXT, fontFace: "Arial Black", align: "right", margin: 0 });

  // ---- TOTALS ROW ----
  s.addShape(pres.shapes.RECTANGLE, { x: 0.42, y: 4.5, w: 4.78, h: 0.9, fill: { color: WINE }, line: { color: WINE }, shadow: mkShadow() });
  s.addText("INVESTIMENTO TOTAL MENSAL", { x: 0.55, y: 4.56, w: 4.6, h: 0.28, fontSize: 9, bold: true, color: PEACH, fontFace: "Arial", charSpacing: 2, margin: 0 });
  s.addText("R$ 9.293,72",               { x: 0.55, y: 4.83, w: 4.6, h: 0.48, fontSize: 26, bold: true, color: WHITE, fontFace: "Arial Black", margin: 0 });

  s.addShape(pres.shapes.RECTANGLE, { x: 5.38, y: 4.5, w: 4.2, h: 0.9, fill: { color: DARK_TEXT }, line: { color: DARK_TEXT }, shadow: mkShadow() });
  s.addText("BASE ATUAL DE BENEFICIÁRIOS", { x: 5.5, y: 4.56, w: 4.0, h: 0.28, fontSize: 9, bold: true, color: CYAN, fontFace: "Arial", charSpacing: 2, margin: 0 });
  s.addText("10.289",                       { x: 5.5, y: 4.83, w: 4.0, h: 0.48, fontSize: 26, bold: true, color: WHITE, fontFace: "Arial Black", margin: 0 });
}

// =============================================
// SLIDE 6: DEMONSTRAÇÃO DO MVP (telas)
// =============================================
{
  let s = pres.addSlide();
  s.background = { color: LIGHT_BG };

  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.12, h: 5.625, fill: { color: WINE }, line: { color: WINE } });

  s.addText("📱", { x: 0.38, y: 0.28, w: 0.5, h: 0.5, fontSize: 22, align: "center", margin: 0 });
  s.addText("Demonstração do MVP", { x: 0.88, y: 0.3, w: 8.7, h: 0.52, fontSize: 28, bold: true, color: DARK_TEXT, fontFace: "Arial Black", margin: 0 });
  s.addText("Capturas de tela do sistema em funcionamento", { x: 0.88, y: 0.83, w: 8.7, h: 0.28, fontSize: 12, color: MID_GRAY, fontFace: "Calibri", margin: 0 });

  const TELAS_PATH = "C:\\Users\\Public\\APPs\\02_APPs_FerTaiseFixos\\1.1_Dashboard\\2.1-Imagens\\Telas\\";

  const screens = [
    { label: "Dashboard de Investimentos", desc: "Visão geral e ROI por canal",  img: TELAS_PATH + "2.png"                                       },
    { label: "Tabela de Canais",           desc: "Google, Instagram, Rádio etc.", img: TELAS_PATH + "ChatGPT Image 28 de abr. de 2026, 01_25_25.png" },
    { label: "Crescimento Beneficiários",  desc: "Evolução mensal da base",       img: TELAS_PATH + "ChatGPT Image 28 de abr. de 2026, 01_25_49.png" },
  ];

  const scW = 2.9, scImgH = 2.35, scLabelH = 0.72;
  const scGap = 0.15, scSX = 0.42, scY = 1.22;

  screens.forEach((sc, i) => {
    const x = scSX + i * (scW + scGap);

    // Real screenshot with thin border
    s.addImage({ path: sc.img, x, y: scY, w: scW, h: scImgH, sizing: { type: "cover", w: scW, h: scImgH } });
    // Thin wine border overlay
    s.addShape(pres.shapes.RECTANGLE, { x, y: scY, w: scW, h: scImgH, fill: { color: WHITE, transparency: 100 }, line: { color: WINE, width: 1 } });

    // Label card
    const labelY = scY + scImgH + 0.06;
    s.addShape(pres.shapes.RECTANGLE, { x, y: labelY, w: scW, h: scLabelH, fill: { color: WHITE }, line: { color: CARD_LINE, width: 1 }, shadow: mkShadow() });
    s.addShape(pres.shapes.RECTANGLE, { x, y: labelY, w: scW, h: 0.06, fill: { color: WINE }, line: { color: WINE } });
    s.addText(sc.label, { x: x + 0.12, y: labelY + 0.1, w: scW - 0.24, h: 0.32, fontSize: 11, bold: true, color: DARK_TEXT, fontFace: "Arial Black", margin: 0 });
    s.addText(sc.desc,  { x: x + 0.12, y: labelY + 0.4, w: scW - 0.24, h: 0.26, fontSize: 9,  color: MID_GRAY,  fontFace: "Calibri", margin: 0 });
  });

  // Speaker note at bottom
  s.addShape(pres.shapes.RECTANGLE, { x: 0.42, y: 5.0, w: 9.16, h: 0.42, fill: { color: WINE, transparency: 90 }, line: { color: WINE } });
  s.addText("Fala: \"Aqui já conseguimos visualizar onde o dinheiro está sendo melhor aproveitado.\"", { x: 0.55, y: 5.02, w: 9.0, h: 0.38, fontSize: 10, italic: true, color: WINE_DARK, fontFace: "Calibri", valign: "middle", margin: 0 });
}

// =============================================
// SLIDE 7: COLETA DE DADOS E INTEGRAÇÃO
// =============================================
{
  let s = pres.addSlide();
  s.background = { color: DARK_BG };

  s.addShape(pres.shapes.OVAL, { x: 7.8, y: 0.3, w: 3.8, h: 3.8, fill: { color: WINE, transparency: 92 }, line: { color: WINE } });

  s.addText("⚠️", { x: 0.4, y: 0.25, w: 0.55, h: 0.55, fontSize: 24, align: "center", margin: 0 });
  s.addText("Coleta de Dados e Integração", { x: 0.94, y: 0.28, w: 8.6, h: 0.55, fontSize: 26, bold: true, color: WHITE, fontFace: "Arial Black", margin: 0 });
  s.addText("Para funcionamento completo, existem 3 cenários:", { x: 0.42, y: 0.9, w: 9.0, h: 0.34, fontSize: 12, color: CYAN, fontFace: "Calibri", margin: 0 });

  const scenarios = [
    {
      num: "1", badge: "IDEAL", accentColor: CYAN,
      title: "Integração Automática",
      items: ["Via API / MCP com Odontosfera", "Dados sincronizados automaticamente"],
    },
    {
      num: "2", badge: "INTERMEDIÁRIO", accentColor: LIME,
      title: "Importação por Relatório",
      items: ["Exportação de dados do sistema atual", "Upload manual no sistema"],
    },
    {
      num: "3", badge: "TEMPORÁRIO", accentColor: PEACH,
      title: "Lançamento Manual",
      items: ["Inserção manual de dados", "Pode gerar retrabalho operacional"],
    },
  ];

  const cW = 2.9, cH = 3.1, cGap = 0.15, cSX = 0.42, cY = 1.38;

  scenarios.forEach((sc, i) => {
    const x = cSX + i * (cW + cGap);

    s.addShape(pres.shapes.RECTANGLE, { x, y: cY, w: cW, h: cH, fill: { color: WHITE, transparency: 93 }, line: { color: sc.accentColor } });
    s.addShape(pres.shapes.RECTANGLE, { x, y: cY, w: cW, h: 0.07, fill: { color: sc.accentColor }, line: { color: sc.accentColor } });

    // Number circle
    s.addShape(pres.shapes.OVAL, { x: x + 0.18, y: cY + 0.18, w: 0.52, h: 0.52, fill: { color: sc.accentColor }, line: { color: sc.accentColor } });
    s.addText(sc.num, { x: x + 0.18, y: cY + 0.18, w: 0.52, h: 0.52, fontSize: 14, bold: true, color: DARK_BG, align: "center", valign: "middle", fontFace: "Arial Black", margin: 0 });

    // Badge
    s.addShape(pres.shapes.RECTANGLE, { x: x + 0.82, y: cY + 0.23, w: cW - 1.0, h: 0.32, fill: { color: sc.accentColor, transparency: 80 }, line: { color: sc.accentColor } });
    s.addText(sc.badge, { x: x + 0.82, y: cY + 0.23, w: cW - 1.0, h: 0.32, fontSize: 9, bold: true, color: sc.accentColor, align: "center", valign: "middle", fontFace: "Arial", charSpacing: 2, margin: 0 });

    // Title
    s.addText(sc.title, { x: x + 0.14, y: cY + 0.82, w: cW - 0.28, h: 0.52, fontSize: 14, bold: true, color: WHITE, fontFace: "Arial Black", margin: 0 });

    // Items
    sc.items.forEach((item, j) => {
      s.addShape(pres.shapes.OVAL, { x: x + 0.15, y: cY + 1.5 + j * 0.52, w: 0.16, h: 0.16, fill: { color: sc.accentColor }, line: { color: sc.accentColor } });
      s.addText(item, { x: x + 0.38, y: cY + 1.44 + j * 0.52, w: cW - 0.5, h: 0.42, fontSize: 11, color: "DDDDDD", fontFace: "Calibri", margin: 0 });
    });
  });

  // Strategic quote
  s.addShape(pres.shapes.RECTANGLE, { x: 0.42, y: 4.68, w: 9.16, h: 0.68, fill: { color: WINE, transparency: 84 }, line: { color: WINE } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0.42, y: 4.68, w: 0.07, h: 0.68, fill: { color: WINE }, line: { color: WINE } });
  s.addText("\"O ideal é automatizar via integração. Caso não seja possível, temos alternativas — mas isso impacta a operação e precisa ser decidido junto com vocês.\"", {
    x: 0.62, y: 4.71, w: 8.9, h: 0.62,
    fontSize: 11, italic: true, color: PEACH, fontFace: "Calibri", valign: "middle", margin: 0
  });
}

// =============================================
// SLIDE 8: ENCERRAMENTO
// =============================================
{
  let s = pres.addSlide();
  s.background = { color: DARK_BG };

  s.addShape(pres.shapes.OVAL, { x: 2.8, y: -2.5, w: 9.0, h: 9.0, fill: { color: WINE, transparency: 91 }, line: { color: WINE } });
  s.addShape(pres.shapes.OVAL, { x: -0.8, y: 3.2, w: 3.2, h: 3.2, fill: { color: CYAN, transparency: 90 }, line: { color: CYAN } });

  // Logo
  s.addShape(pres.shapes.OVAL, { x: 3.9, y: 0.38, w: 2.2, h: 2.2, fill: { color: WINE }, line: { color: WHITE, width: 3 }, shadow: mkWineShadow() });
  s.addText("U", { x: 3.9, y: 0.38, w: 2.2, h: 2.2, fontSize: 64, bold: true, color: WHITE, align: "center", valign: "middle", fontFace: "Arial Black", margin: 0 });

  s.addText("Obrigado!", { x: 1.0, y: 2.82, w: 8.0, h: 0.82, fontSize: 52, bold: true, color: WHITE, fontFace: "Arial Black", align: "center", margin: 0 });

  s.addText("\"O sistema já mostra o potencial —", { x: 1.0, y: 3.75, w: 8.0, h: 0.38, fontSize: 14, italic: true, color: CYAN, fontFace: "Calibri", align: "center", margin: 0 });
  s.addText("o próximo passo é alinhar como isso funcionará na prática.\"", { x: 1.0, y: 4.12, w: 8.0, h: 0.38, fontSize: 14, italic: true, color: CYAN, fontFace: "Calibri", align: "center", margin: 0 });

  s.addShape(pres.shapes.LINE, { x: 3.5, y: 4.62, w: 3.0, h: 0, line: { color: WINE, width: 1.5 } });

  s.addText("Desenvolvido por FerTaise Tech  ·  2026", { x: 1.0, y: 4.82, w: 8.0, h: 0.28, fontSize: 10, color: "AAAAAA", fontFace: "Calibri", align: "center", margin: 0 });
}

// =============================================
// WRITE FILE
// =============================================
pres.writeFile({ fileName: "Dashboard_MVP_Uniodonto_v2.pptx" })
  .then(() => console.log("✅ Criada: Dashboard_MVP_Uniodonto_v2.pptx"))
  .catch(err => console.error("❌ Erro:", err));
