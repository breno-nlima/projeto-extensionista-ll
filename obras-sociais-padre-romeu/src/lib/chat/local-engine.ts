export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export type EntityContext =
  | "ambulatorio"
  | "meu_renascer"
  | "evangelizacao"
  | "seguranca_alimentar"
  | "sorriso_pao"
  | "comipa"
  | "pcd"
  | "idosa"
  | "bazar"
  | "padre_romeu"
  | "doacao"
  | "voluntariado"
  | "documentos"
  | "ods";

export const OUT_OF_SCOPE_REPLY =
  "Paz e bem! Desculpe, mas sou o assistente virtual exclusivo das Obras Sociais Padre Romeu da Fonte e só posso responder perguntas relacionadas à instituição e aos nossos projetos. Posso ajudar com dúvidas sobre o objetivo da obra, nossos projetos sociais, o Ambulatório Santa Luzia, como doar, voluntariado, documentos de transparência, endereços ou contatos.";

export const UNKNOWN_INSTITUTIONAL_REPLY =
  "Não tenho essa informação específica confirmada na minha base sobre as Obras Sociais Padre Romeu da Fonte. Para não passar nenhum dado incorreto, recomendo confirmar diretamente com nossa equipe pelo WhatsApp (81) 98945-7785, pelo telefone (81) 3225-9194 ou pelo e-mail obrassociaispadreromeu@gmail.com.";

const ABBREVIATIONS: Record<string, string> = {
  vc: "voce",
  vcs: "voces",
  pq: "porque",
  tb: "tambem",
  tbm: "tambem",
  qro: "quero",
  pfv: "por favor",
  pfvr: "por favor",
  obg: "obrigado",
  obgd: "obrigado",
  vlw: "obrigado",
  tel: "telefone",
  zap: "whatsapp",
  wpp: "whatsapp",
  end: "endereco",
  hr: "horario",
  hrs: "horario",
  pcd: "pessoa com deficiencia",
  pcds: "pessoas com deficiencia",
  eja: "educacao de jovens e adultos",
  ong: "instituicao",
};

export function normalizeText(raw: string): string {
  const cleaned = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s@./+-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return cleaned
    .split(" ")
    .map((token) => ABBREVIATIONS[token] ?? token)
    .join(" ");
}

export function stripMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/(^|\s)\*(?!\s)([^*\n]+?)\*(?=\s|[.,!?;:]|$)/g, "$1$2")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*•]\s+/gm, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// ---------- 1. Emergências (prioridade máxima) ----------

export function detectEmergency(normalized: string): string | null {
  if (
    /\b(suicid|me matar|tirar a propria vida|tirar minha vida|nao quero mais viver|automutil|cortar os pulsos|acabar com a minha vida)\b/.test(
      normalized
    )
  ) {
    return "Se você está passando por um momento de sofrimento emocional intenso, por favor ligue agora para o CVV pelo número 188 (atendimento gratuito, sigiloso e 24 horas) ou procure o serviço de urgência mais próximo. Você não está sozinho.";
  }

  if (
    /\b(infarto|avc|derrame|desmaiando|nao consegue respirar|hemorragia|violencia domestica|agressao|estou sendo agredid|risco de vida|emergencia grave|tiroteio|assalto agora)\b/.test(
      normalized
    )
  ) {
    return "Em caso de emergência médica ou risco de vida, ligue imediatamente para o SAMU (192) ou Bombeiros (193). Em situações de violência ou perigo, acione a Polícia Militar pelo 190.";
  }

  return null;
}

// ---------- 2. Contexto da conversa ----------

function detectEntityInText(normalized: string): EntityContext | null {
  if (
    /(ambulatorio|santa luzia|odontolog|dentista|fisioterap|nutricao|pediatr|hebiatr|psicolog|sala de medicamentos)/.test(
      normalized
    )
  ) {
    return "ambulatorio";
  }
  if (/(meu renascer|letramento|informatica|apoio escolar|reforco escolar)/.test(normalized)) {
    return "meu_renascer";
  }
  if (
    /(evangelizacao 2000|mafalda da mata|corte e costura|modelagem|croche|fuxico|profissionalizante|alfabetizacao|educacao de jovens e adultos)/.test(
      normalized
    )
  ) {
    return "evangelizacao";
  }
  if (/(comipa|casa do pao|marmita)/.test(normalized)) {
    return "comipa";
  }
  if (/(pastoral do sorriso|pastoral do pao|sorriso e do pao)/.test(normalized)) {
    return "sorriso_pao";
  }
  if (/(seguranca alimentar|acao social|cesta basica|cestas basicas)/.test(normalized)) {
    return "seguranca_alimentar";
  }
  if (/(pessoa com deficiencia|deficiencia|acessibilidade)/.test(normalized)) {
    return "pcd";
  }
  if (/(pessoa idosa|pastoral do idoso|idosos|idoso)/.test(normalized)) {
    return "idosa";
  }
  if (/(bazar|bom samaritano|lojinha|artigos religiosos)/.test(normalized)) {
    return "bazar";
  }
  if (/(padre romeu|monsenhor|romeu gusmao|romeu da fonte)/.test(normalized)) {
    return "padre_romeu";
  }
  if (/\b(ods|agenda 2030|onu|desenvolvimento sustentavel)\b/.test(normalized)) {
    return "ods";
  }
  if (
    /(transparencia|relatorio|esg|plano anual|portfolio|regulamento|documento|prestacao de contas)/.test(
      normalized
    )
  ) {
    return "documentos";
  }
  if (/(voluntari)/.test(normalized)) {
    return "voluntariado";
  }
  if (/(doar|doacao|doacoes|pix|sicoob|mercado pago)/.test(normalized)) {
    return "doacao";
  }
  return null;
}

function getPreviousEntity(history: ChatTurn[]): EntityContext | null {
  for (let i = history.length - 2; i >= Math.max(0, history.length - 6); i--) {
    const entity = detectEntityInText(normalizeText(history[i].content));
    if (entity) return entity;
  }
  return null;
}

function hasInstitutionalAnchor(normalized: string): boolean {
  return /\b(obra|obras|instituicao|instituto|entidade|projeto|projetos|pastoral|pastorais|paroquia|ambulatorio|santa luzia|padre romeu|monsenhor|romeu|meu renascer|evangelizacao|comipa|casa do pao|bom samaritano|mafalda|sede|beneficiario|assistido|assistidos|voluntario|voluntarios|voluntariado|doacao|doacoes|doar|cesta basica|cestas|marmita|marmitas|bazar|lojinha|transparencia|ods|torre|voces|daqui|desse site|deste site|desse portal|deste portal)\b/.test(
    normalized
  );
}

// ---------- 3. Filtro explícito de assuntos fora da obra ----------

const ALWAYS_OFF_TOPIC_PATTERNS: RegExp[] = [
  /\b(conte uma piada|me conta uma piada|fala uma piada|piada)\b/,
  /\b(receita de |como fazer bolo|como fazer pizza|como fazer lasanha|como cozinhar|modo de preparo)\b/,
  /\b(python|javascript|typescript|c\+\+|csharp|php|react|angular|vue|node js|sql|html|css|docker|kubernetes|codigo fonte|compilar|debug|chatgpt|openai)\b/,
  /\b(quanto e \d|calcule \d|raiz quadrada|tabuada|\d+\s*[\+\-\*\/]\s*\d+)\b/,
  /\b(previsao do tempo|vai chover|temperatura hoje|quantos graus|clima hoje|tempo amanha)\b/,
  /\b(mega sena|bitcoin|criptomoeda|bolsa de valores|cotacao do dolar|taxa selic|aposta esportiva|tigrinho|horoscopo|astrologia)\b/,
];

const GENERAL_OFF_TOPIC_PATTERNS: RegExp[] = [
  // Esportes e jogos
  /\b(futebol|brasileirao|copa do mundo|libertadores|champions|flamengo|palmeiras|corinthians|vasco|sport recife|santa cruz|nautico|neymar|messi|cristiano ronaldo|nba|formula 1|f1|placar|videogame|playstation|xbox|minecraft|free fire|fortnite|valorant|league of legends|fifa)\b/,
  // Política e eleições
  /\b(presidente do brasil|eleicoes|eleicao|deputado|senador|governador|prefeito|partido politico|lula|bolsonaro|stf|congresso nacional)\b/,
  // Entretenimento e cultura pop
  /\b(netflix|novela|filme|filmes|serie|series|musica|letra de musica|cantor|bbb|big brother|fofoca|celebridade|anime|manga)\b/,
  // Conhecimentos gerais, matérias escolares, traduções e carreira
  /\b(capital da|capital do|quem descobriu o brasil|historia do brasil|segunda guerra|primeira guerra|revolucao francesa|napoleao|einstein|tabela periodica|planeta|sistema solar|altura do everest|traduza|traduzir|em ingles|escreva uma redacao|faca uma redacao|resolva a equacao|matematica|fisica quantica|quimica organica|fazer um curriculo|entrevista de emprego)\b/,
  // Consumo, fitness e tecnologia pessoal
  /\b(melhor celular|melhor notebook|iphone|android|windows|linux|comprar carro|preco da gasolina|passagem aerea|hotel barato|restaurante bom|dieta para emagrecer|treino de musculacao|academia)\b/,
];

export function isExplicitlyOffTopic(normalized: string): boolean {
  if (ALWAYS_OFF_TOPIC_PATTERNS.some((p) => p.test(normalized))) {
    return true;
  }

  const mentionsInstitutionExplicitly =
    /(obras sociais|padre romeu|monsenhor romeu|ambulatorio santa luzia|meu renascer|evangelizacao 2000|comipa|casa do pao|mafalda da mata|bom samaritano)/.test(
      normalized
    );

  if (mentionsInstitutionExplicitly) {
    return false;
  }

  return GENERAL_OFF_TOPIC_PATTERNS.some((p) => p.test(normalized));
}

// ---------- 4. Respostas contextuais para perguntas curtas de continuação ----------

function tryContextualFollowUp(normalized: string, prevEntity: EntityContext | null): string | null {
  if (!prevEntity) return null;
  if (detectEntityInText(normalized)) return null;

  const asksLocation = /\b(onde|endereco|local|fica|rua|cep|como chegar)\b/.test(normalized);
  const asksHours = /\b(horario|hora|horas|dia|dias|quando|funciona|funcionamento|abre|fecha)\b/.test(normalized);
  const asksPhone = /\b(telefone|contato|whatsapp|ligar|agendar|agendamento|marcar)\b/.test(normalized);
  const asksMore =
    /^(e |mas |fale mais|me conta mais|detalhe|detalhes|como funciona|como participa|como participar|como se inscrever|como se inscreve|e gratuito|custa quanto|quanto custa|tem custo|e de graca)/.test(
      normalized
    );

  if (prevEntity === "ambulatorio") {
    if (asksLocation) {
      return "O Ambulatório Santa Luzia fica na Rua José de Holanda, 1025 – Torre, Recife – PE (CEP: 50710-140).";
    }
    if (asksHours) {
      return "O Ambulatório Santa Luzia funciona de segunda a sexta-feira, das 8h às 17h.";
    }
    if (asksPhone) {
      return "Para informações e agendamentos no Ambulatório Santa Luzia, ligue para (81) 3225-9194 (segunda a sexta-feira, das 8h às 17h).";
    }
    if (asksMore) {
      return "Todos os atendimentos no Ambulatório Santa Luzia são 100% gratuitos, realizados por cerca de 50 profissionais voluntários em especialidades como clínica médica, odontologia, psicologia, pediatria, hebiatria, fisioterapia e nutrição, além de sala de medicamentos. Para agendar, ligue para (81) 3225-9194.";
    }
  }

  if (prevEntity === "evangelizacao") {
    if (asksLocation) {
      return "Os cursos manuais e artísticos do projeto Evangelização 2000 acontecem no Espaço de Cursos Mafalda da Mata, na Rua Aiapuá, 14 – QD J-2A – Torre, Recife – PE (Vila Santa Luzia, CEP: 50620-590).";
    }
    if (asksPhone || asksMore || asksHours) {
      return "O projeto Evangelização 2000 é gratuito e oferece cursos profissionalizantes, EJA, alfabetização de jovens e adultos e cursos de corte e costura, modelagem, crochê e fuxico no Espaço Mafalda da Mata. Para saber datas de turmas e inscrições, fale pelo WhatsApp (81) 98945-7785.";
    }
  }

  if (prevEntity === "comipa") {
    if (asksHours) {
      return "A COMIPA Casa do Pão realiza a distribuição semanal de 220 refeições completas (marmitas) todas as terças-feiras.";
    }
    if (asksLocation || asksPhone || asksMore) {
      return "A COMIPA Casa do Pão distribui gratuitamente 220 refeições completas às terças-feiras, com apoio de 12 voluntários. Para mais informações ou para contribuir, entre em contato pelo WhatsApp (81) 98945-7785 ou visite a Sede na Rua Conde de Irajá, 1052 – Torre.";
    }
  }

  if (prevEntity === "sorriso_pao") {
    if (asksHours) {
      return "A Pastoral do Sorriso e do Pão realiza a distribuição de refeições e pães todos os sábados.";
    }
    if (asksLocation || asksPhone || asksMore) {
      return "A Pastoral do Sorriso e do Pão prepara e distribui refeições e pães todos os sábados para cerca de 150 assistidos, com 38 voluntários. Para informações ou voluntariado, fale pelo WhatsApp (81) 98945-7785.";
    }
  }

  if (prevEntity === "meu_renascer") {
    if (asksLocation || asksPhone || asksMore || asksHours) {
      return "O projeto Meu Renascer é gratuito e oferece acompanhamento escolar, letramento, desenvolvimento artístico e aulas de informática para crianças da comunidade no bairro da Torre. Para saber sobre vagas, local e horários, fale pelo WhatsApp (81) 98945-7785 ou visite a Sede na Rua Conde de Irajá, 1052 – Torre.";
    }
  }

  if (prevEntity === "seguranca_alimentar" && (asksLocation || asksPhone || asksMore || asksHours)) {
    return "A frente de Segurança Alimentar (Ação Social) distribui gratuitamente de 300 a 350 cestas básicas por mês para famílias em vulnerabilidade alimentar. Para orientações sobre cadastro ou doação de alimentos, fale pelo WhatsApp (81) 98945-7785 ou procure a Sede na Rua Conde de Irajá, 1052 – Torre.";
  }

  if (prevEntity === "pcd" && (asksLocation || asksPhone || asksMore || asksHours)) {
    return "A Pastoral da Pessoa com Deficiência oferece acolhimento, palestras, inclusão e acompanhamento gratuito para cerca de 30 assistidos. Para participar ou saber dos encontros, entre em contato pelo WhatsApp (81) 98945-7785.";
  }

  if (prevEntity === "idosa" && (asksLocation || asksPhone || asksMore || asksHours)) {
    return "A Pastoral da Pessoa Idosa realiza acompanhamento, visitas e encontros de integração social para cerca de 40 idosos da comunidade. Para mais informações, entre em contato pelo WhatsApp (81) 98945-7785.";
  }

  if (prevEntity === "doacao" && (asksLocation || asksPhone || asksMore)) {
    return "Você pode doar via PIX (obrassociaispadreromeu@gmail.com), transferência bancária SICOOB (Banco 756, Ag 4293, CC 206.715-3), Mercado Pago no portal ou entregar alimentos, roupas e objetos na Sede: Rua Conde de Irajá, 1052 – Torre, Recife – PE.";
  }

  if (prevEntity === "voluntariado" && (asksLocation || asksPhone || asksMore || asksHours)) {
    return "Para se tornar voluntário, basta enviar mensagem no WhatsApp (81) 98945-7785, falar diretamente com o coordenador da pastoral de interesse ou visitar nossa Sede na Rua Conde de Irajá, 1052 – Torre.";
  }

  return null;
}

// ---------- 5. Base de intenções institucionais ----------

interface IntentRule {
  id: string;
  patterns: { regex: RegExp; weight: number }[];
  answer: (normalized: string) => string;
}

const INTENT_RULES: IntentRule[] = [
  // Conselho médico / diagnóstico / prescrição / jurídico
  {
    id: "medical_advice_guard",
    patterns: [
      {
        regex: /\b(que remedio|qual remedio|posso tomar|estou com dor|estou com febre|sintoma|sintomas|diagnostico|receita medica|tratamento para|estou sentindo|dor de cabeca|dor no peito)\b/,
        weight: 10,
      },
      { regex: /\b(orientacao juridica|advogado|processo judicial|aposentadoria inss)\b/, weight: 10 },
    ],
    answer: () =>
      "Não posso fornecer orientações médicas, psicológicas ou jurídicas por aqui. Mas o Ambulatório Santa Luzia conta com cerca de 50 profissionais de saúde voluntários e atendimento gratuito de segunda a sexta-feira, das 8h às 17h, na Rua José de Holanda, 1025 – Torre. Ligue para (81) 3225-9194 para se informar sobre agendamentos.",
  },

  // Objetivo / Missão / Visão / Quem somos / Sobre a obra ou projeto
  {
    id: "mission_objective",
    patterns: [
      {
        regex: /\b(objetivo|objetivos|missao|visao|proposito|finalidade|razao de existir|intuito)\b/,
        weight: 6,
      },
      {
        regex: /\b(quem somos|quem sao voces|o que e a obra|o que sao as obras|sobre a obra|sobre a instituicao|sobre o projeto|fale sobre o projeto|fale sobre a obra|explique o projeto|explique a obra|como funciona o projeto|o que e esse projeto|o que e este projeto|o que a obra faz|o que voces fazem|para que serve)\b/,
        weight: 9,
      },
      { regex: /\b(valores|principios|principios cristaos)\b/, weight: 5 },
    ],
    answer: (norm) => {
      if (/\bvisao\b/.test(norm) && !/\b(missao|objetivo)\b/.test(norm)) {
        return "A visão das Obras Sociais Padre Romeu da Fonte é ser reconhecida como uma instituição de referência no apoio e desenvolvimento de ações sociais, promoção à saúde e desenvolvimento da educação, com foco na inclusão, cidadania e solidariedade.";
      }
      return "O objetivo das Obras Sociais Padre Romeu da Fonte é promover o bem-estar e a dignidade de pessoas em situação de vulnerabilidade social com base em princípios cristãos, transformando vidas e construindo uma sociedade mais justa e fraterna. Atuamos no bairro da Torre, em Recife, com projetos gratuitos nas áreas de assistência social, educação e saúde, buscando ser referência em inclusão, cidadania e solidariedade.";
    },
  },

  // Métricas / Impacto / Tempo de atuação
  {
    id: "impact_stats",
    patterns: [
      {
        regex: /\b(quantas familias|quantos voluntarios|quantos atendimentos|impacto|numeros|estatistica|estatisticas|ha quanto tempo|quantos anos|desde quando)\b/,
        weight: 7,
      },
      { regex: /\b(1000|450|20000|20 000|37 anos)\b/, weight: 5 },
    ],
    answer: () =>
      "As Obras Sociais Padre Romeu da Fonte acumulam mais de 37 anos de serviço à comunidade no bairro da Torre, em Recife. Hoje assistimos mais de 1.000 famílias, contamos com mais de 450 voluntários e realizamos mais de 20.000 atendimentos gratuitos por ano em assistência social, educação e saúde.",
  },

  // Financiamento / Recursos / Governo / Bazar / Lojinha
  {
    id: "funding_bazar",
    patterns: [
      { regex: /\b(bazar|bom samaritano|lojinha|artigos religiosos)\b/, weight: 8 },
      {
        regex: /\b(como se mantem|como e mantida|como financiam|financiamento|recurso do governo|recursos do governo|dinheiro do governo|apoio do governo|verba do governo|governo|recursos publicos|dinheiro publico|verba publica|sem fins lucrativos|fins lucrativos|como funciona a obra|como funciona a instituicao)\b/,
        weight: 10,
      },
    ],
    answer: () =>
      "As Obras Sociais Padre Romeu da Fonte são uma entidade sem fins lucrativos ligada aos serviços sociais da Paróquia da Torre e não recebem recursos diretos do governo. Todos os projetos são mantidos por doadores (financeiros e de materiais) e pela arrecadação do Bazar O Bom Samaritano e da lojinha de artigos religiosos.",
  },

  // Projeto específico: Meu Renascer
  {
    id: "project_meu_renascer",
    patterns: [
      { regex: /\b(meu renascer)\b/, weight: 10 },
      { regex: /\b(crianca|criancas|apoio escolar|reforco escolar|letramento|aulas de informatica|informatica)\b/, weight: 6 },
    ],
    answer: () =>
      "O projeto Meu Renascer é voltado para crianças da comunidade na Torre, oferecendo acompanhamento escolar, estímulo ao letramento, desenvolvimento artístico e aulas de informática (alcance comunitário de até 120 crianças, turmas acompanhadas com 30 assistidos diretos e 15 voluntários). Para informações sobre vagas e horários, fale pelo WhatsApp (81) 98945-7785 ou visite a Sede na Rua Conde de Irajá, 1052 – Torre.",
  },

  // Projeto específico: Ambulatório Santa Luzia
  {
    id: "project_ambulatorio",
    patterns: [
      { regex: /\b(ambulatorio|santa luzia)\b/, weight: 9 },
      {
        regex: /\b(medico|medica|medicos|saude|dentista|odonto|odontolog|psicolog|pediatr|hebiatr|fisioterap|nutricao|nutricionista|consulta|consultas|especialidade|especialidades|medicamento|medicamentos|clinica)\b/,
        weight: 6,
      },
    ],
    answer: () =>
      "O Ambulatório Santa Luzia oferece atendimentos gratuitos em diversas especialidades com cerca de 50 profissionais voluntários: clínica médica, centro odontológico completo, psicologia, pediatria, hebiatria (saúde do adolescente), fisioterapia, nutrição e sala de medicamentos. Funciona de segunda a sexta-feira, das 8h às 17h, na Rua José de Holanda, 1025 – Torre. Agendamentos e informações pelo telefone (81) 3225-9194.",
  },

  // Projeto específico: Segurança Alimentar / Ação Social / Cestas Básicas
  {
    id: "project_seguranca_alimentar",
    patterns: [
      { regex: /\b(cesta basica|cestas basicas|seguranca alimentar|acao social)\b/, weight: 9 },
      { regex: /\b(alimento mensal|alimentos para familias)\b/, weight: 5 },
    ],
    answer: () =>
      "A frente de Segurança Alimentar (Ação Social) distribui mensalmente de 300 a 350 cestas básicas para famílias em situação de vulnerabilidade alimentar, com o apoio de cerca de 20 voluntários. Para saber sobre cadastro ou como doar alimentos, entre em contato pelo WhatsApp (81) 98945-7785 ou visite nossa Sede na Rua Conde de Irajá, 1052 – Torre.",
  },

  // Projeto específico: Evangelização 2000 / Mafalda da Mata / Cursos
  {
    id: "project_evangelizacao",
    patterns: [
      { regex: /\b(evangelizacao 2000|mafalda da mata|espaco de cursos)\b/, weight: 10 },
      {
        regex: /\b(curso|cursos|profissionalizante|profissionalizantes|alfabetizacao|educacao de jovens e adultos|corte e costura|costura|modelagem|croche|fuxico|maes solteiras)\b/,
        weight: 6,
      },
    ],
    answer: () =>
      "O projeto Evangelização 2000 apoia cerca de 80 famílias oferecendo cursos profissionalizantes, educação de jovens e adultos (EJA), alfabetização e orientações sociais. Os cursos manuais e artísticos (corte e costura, modelagem, crochê e fuxico), muito voltados para mulheres e mães solteiras, acontecem no Espaço de Cursos Mafalda da Mata, na Rua Aiapuá, 14 – Torre (Vila Santa Luzia). Informações pelo WhatsApp (81) 98945-7785.",
  },

  // Projeto específico: COMIPA Casa do Pão
  {
    id: "project_comipa",
    patterns: [
      { regex: /\b(comipa|casa do pao|marmita|marmitas)\b/, weight: 10 },
      { regex: /\b(terca feira|tercas|terca)\b/, weight: 5 },
    ],
    answer: () =>
      "A COMIPA Casa do Pão realiza a distribuição semanal de 220 refeições completas (marmitas) todas as terças-feiras para pessoas em situação de vulnerabilidade, contando com 12 voluntários. Para mais informações ou para ajudar, fale pelo WhatsApp (81) 98945-7785.",
  },

  // Projeto específico: Pastoral do Sorriso e do Pão
  {
    id: "project_sorriso_pao",
    patterns: [
      { regex: /\b(pastoral do sorriso|pastoral do pao|sorriso e do pao|sorriso)\b/, weight: 10 },
      { regex: /\b(paes|pao e sopa|sopa|refeicao aos sabados|sabados|sabado)\b/, weight: 5 },
    ],
    answer: () =>
      "A Pastoral do Sorriso e do Pão prepara e distribui refeições e pães todos os sábados para cerca de 150 pessoas assistidas, com o trabalho de 38 voluntários. Para saber como colaborar ou participar, entre em contato pelo WhatsApp (81) 98945-7785.",
  },

  // Projeto específico: Pastoral da Pessoa com Deficiência
  {
    id: "project_pcd",
    patterns: [
      { regex: /\b(pessoa com deficiencia|pessoas com deficiencia|deficiencia|deficiente|acessibilidade)\b/, weight: 8 },
    ],
    answer: () =>
      "A Pastoral da Pessoa com Deficiência realiza acolhimento, palestras, acompanhamento pastoral e ações de inclusão e acessibilidade para cerca de 30 assistidos, com 15 voluntários. Para saber mais, fale conosco pelo WhatsApp (81) 98945-7785.",
  },

  // Projeto específico: Pastoral da Pessoa Idosa
  {
    id: "project_idosa",
    patterns: [
      { regex: /\b(pessoa idosa|pastoral do idoso|idoso|idosos|terceira idade)\b/, weight: 8 },
    ],
    answer: () =>
      "A Pastoral da Pessoa Idosa promove acolhimento, acompanhamento, visitas e atividades de valorização e integração social para cerca de 40 idosos, com apoio de 10 voluntários. Informações pelo WhatsApp (81) 98945-7785.",
  },

  // Lista geral de Projetos / Pastorais / Serviços / Áreas de atuação
  {
    id: "projects_overview",
    patterns: [
      {
        regex: /\b(quais projetos|quais sao os projetos|projetos sociais|pastorais|quais servicos|servicos oferecidos|areas de atuacao|o que oferecem|frentes sociais|atividades da obra)\b/,
        weight: 8,
      },
      { regex: /\b(projetos|servicos|assistencia social|educacao)\b/, weight: 5 },
    ],
    answer: () =>
      "Atuamos em três áreas (Assistência Social, Educação e Saúde) com projetos gratuitos: Segurança Alimentar (300 a 350 cestas básicas/mês), Pastoral do Sorriso e do Pão (refeições e pães aos sábados), COMIPA Casa do Pão (220 marmitas às terças), Pastorais da Pessoa Idosa e da Pessoa com Deficiência, Meu Renascer (apoio escolar e informática para crianças), Evangelização 2000 (cursos profissionalizantes e EJA) e Ambulatório Santa Luzia (saúde gratuita). Sobre qual deles você gostaria de saber mais?",
  },

  // ODS da ONU
  {
    id: "ods",
    patterns: [
      {
        regex: /\b(ods|agenda 2030|onu|desenvolvimento sustentavel|objetivos de desenvolvimento|sustentabilidade)\b/,
        weight: 9,
      },
    ],
    answer: () =>
      "As Obras Sociais alinham suas ações a 6 Objetivos de Desenvolvimento Sustentável (ODS) da ONU: ODS 1 (Erradicação da Pobreza), ODS 2 (Fome Zero), ODS 3 (Saúde e Bem-Estar), ODS 4 (Educação de Qualidade), ODS 10 (Redução das Desigualdades) e ODS 16 (Paz, Justiça e Instituições Eficazes).",
  },

  // Transparência / Documentos / Relatórios
  {
    id: "documents_transparency",
    patterns: [
      {
        regex: /\b(transparencia|documento|documentos|relatorio|relatorios|prestacao de contas|esg|plano anual|portfolio|regulamento|compras e contratacoes|estatuto|pdf|baixar)\b/,
        weight: 8,
      },
    ],
    answer: () =>
      "Na seção 'Documentos e Relatórios' aqui do portal, você pode visualizar e baixar gratuitamente em PDF o Relatório Anual 2025, o Relatório ESG 2025, o Plano Anual 2026, o Portfólio Institucional e o Regulamento de Compras e Contratações.",
  },

  // Doações (PIX, SICOOB, Mercado Pago, Itens materiais)
  {
    id: "donation",
    patterns: [
      {
        regex: /\b(doar|doacao|doacoes|pix|sicoob|mercado pago|transferencia|conta bancaria|conta corrente|agencia|ajuda financeira|contribuir|contribuicao|dinheiro|doador)\b/,
        weight: 8,
      },
      { regex: /\b(doar roupas|doar alimentos|doar moveis|doar objetos|entregar doacao|roupa|roupas)\b/, weight: 7 },
    ],
    answer: (norm) => {
      if (/\b(roupa|roupas|alimento|alimentos|objeto|objetos|material|materiais|item|itens)\b/.test(norm)) {
        return "Recebemos com muita gratidão doações de alimentos não perecíveis, insumos alimentícios perecíveis, roupas e objetos para o Bazar O Bom Samaritano e materiais para cursos. As entregas podem ser feitas na Sede: Rua Conde de Irajá, 1052 – Torre, Recife – PE (CEP: 50710-310). Dúvidas pelo WhatsApp (81) 98945-7785.";
      }
      if (/\bpix\b/.test(norm)) {
        return "Você pode doar via PIX usando a chave E-mail: obrassociaispadreromeu@gmail.com. Também é possível contribuir por transferência bancária SICOOB (Banco 756, Agência 4293, Conta Corrente 206.715-3) ou pelo botão Mercado Pago na seção 'Doe Agora' do portal.";
      }
      return "Agradecemos muito pelo seu gesto de solidariedade! Você pode doar via PIX (chave e-mail: obrassociaispadreromeu@gmail.com), transferência bancária SICOOB (Banco 756, Agência 4293, Conta Corrente 206.715-3) ou pelo Mercado Pago no portal. Também recebemos alimentos, roupas, objetos para o Bazar e materiais para cursos na Sede (Rua Conde de Irajá, 1052 – Torre).";
    },
  },

  // Voluntariado
  {
    id: "volunteering",
    patterns: [
      {
        regex: /\b(voluntario|voluntaria|voluntarios|voluntariado|ser voluntario|como ajudar|quero ajudar|trabalhar como voluntario|colaborar|participar como voluntario)\b/,
        weight: 8,
      },
    ],
    answer: () =>
      "Será uma alegria contar com você! Temos frentes de voluntariado nas áreas de saúde, educação, alimentação e acolhimento comunitário. Para se voluntariar, fale com nossa equipe pelo WhatsApp (81) 98945-7785, procure o coordenador da pastoral de interesse ou visite a Sede na Rua Conde de Irajá, 1052 – Torre.",
  },

  // Como ser atendido / Beneficiário / Gratuidade / Inscrição
  {
    id: "beneficiary_access",
    patterns: [
      {
        regex: /\b(ser atendido|como me cadastrar|como fazer cadastro|beneficiario|preciso de ajuda|preciso de cesta|preciso de atendimento|como participar|inscricao|inscrever|gratuito|de graca|e pago|tem custo|quanto custa|fila de espera)\b/,
        weight: 7,
      },
    ],
    answer: () =>
      "Todos os atendimentos das Obras Sociais Padre Romeu da Fonte são gratuitos. Para consultas no Ambulatório Santa Luzia, ligue para (81) 3225-9194 (segunda a sexta, 8h às 17h, na Rua José de Holanda, 1025 – Torre). Para cadastro e orientações sobre cestas básicas, cursos ou demais pastorais, fale pelo WhatsApp (81) 98945-7785 ou visite a Sede na Rua Conde de Irajá, 1052 – Torre.",
  },

  // Área da Pastoral / Login / Painel
  {
    id: "pastoral_panel",
    patterns: [
      {
        regex: /\b(area da pastoral|painel|fazer login|entrar no sistema|minha senha|esqueci a senha|criar conta|cadastro de agente|agente pastoral)\b/,
        weight: 8,
      },
    ],
    answer: () =>
      "A Área da Pastoral no portal é o sistema interno exclusivo para agentes, equipe médica e coordenadores previamente cadastrados pela coordenação (com acesso por e-mail e senha). Visitantes e pessoas que buscam atendimento não precisam criar conta no site: basta procurar nossos canais oficiais pelo WhatsApp (81) 98945-7785 ou telefone (81) 3225-9194.",
  },

  // Endereços e Localização
  {
    id: "addresses",
    patterns: [
      {
        regex: /\b(endereco|enderecos|onde fica|onde ficam|localizacao|local|como chegar|bairro|rua|cep|mapa|polos)\b/,
        weight: 8,
      },
    ],
    answer: () =>
      "Nossos três polos ficam no bairro da Torre, em Recife – PE: Sede na Rua Conde de Irajá, 1052 (CEP 50710-310); Ambulatório Santa Luzia na Rua José de Holanda, 1025 (CEP 50710-140); e Espaço de Cursos Mafalda da Mata na Rua Aiapuá, 14 – QD J-2A, Vila Santa Luzia (CEP 50620-590).",
  },

  // Horários e Dias de Funcionamento
  {
    id: "schedule",
    patterns: [
      {
        regex: /\b(horario|horarios|funcionamento|que horas|abre|fecha|dias de atendimento|quando funciona)\b/,
        weight: 7,
      },
    ],
    answer: () =>
      "O Ambulatório Santa Luzia funciona de segunda a sexta-feira, das 8h às 17h. A COMIPA Casa do Pão distribui marmitas às terças-feiras e a Pastoral do Sorriso e do Pão distribui refeições e pães aos sábados. Para confirmar horários de outros projetos ou da secretaria, fale pelo WhatsApp (81) 98945-7785.",
  },

  // Contato / Telefone / WhatsApp / E-mail / Instagram
  {
    id: "contact",
    patterns: [
      {
        regex: /\b(contato|contatos|telefone|telefones|whatsapp|fone|numero de telefone|numero do whatsapp|numero para contato|email|e-mail|instagram|rede social|redes sociais|secretaria|falar com alguem|atendente)\b/,
        weight: 8,
      },
    ],
    answer: () =>
      "Você pode falar conosco pelo WhatsApp (81) 98945-7785, pelo telefone fixo (81) 3225-9194 (Ambulatório e Secretaria), pelo e-mail obrassociaispadreromeu@gmail.com ou acompanhar nossas ações no Instagram @obrassociaisperomeu.",
  },

  // Padre Romeu / Monsenhor Romeu / Biografia / In Memoriam
  {
    id: "padre_romeu",
    patterns: [
      {
        regex: /\b(padre romeu|monsenhor|romeu gusmao|romeu da fonte|in memoriam|biografia|quem foi|historia do padre|historia dele|quando nasceu|quando faleceu|quando morreu|ordenacao|batizados|livro pensamentos)\b/,
        weight: 9,
      },
      { regex: /\b(historia|fundador|fundacao|legado|paroquia da torre)\b/, weight: 6 },
    ],
    answer: (norm) => {
      if (/\b(faleceu|morreu|morte|falecimento|idade)\b/.test(norm)) {
        return "Monsenhor Romeu Gusmão da Fonte faleceu em 22 de março de 2026, aos 96 anos de idade, após 72 anos de sacerdócio e 65 anos à frente da Paróquia da Torre, deixando um legado vivo nas Obras Sociais Padre Romeu da Fonte.";
      }
      if (/\b(nasceu|nascimento|ordenado|ordenacao|seminario)\b/.test(norm)) {
        return "Monsenhor Romeu Gusmão da Fonte nasceu em 13 de maio de 1929, em Pernambuco, ingressou no Seminário de Olinda em 1941 e foi ordenado sacerdote em 20 de junho de 1954. Em 1958 chegou à Paróquia Nossa Senhora do Rosário e Santa Luzia, na Torre, onde serviu por 65 anos.";
      }
      return "Monsenhor Romeu Gusmão da Fonte (1929–2026) foi pároco da Paróquia Nossa Senhora do Rosário e Santa Luzia, na Torre, por 65 anos, onde batizou mais de 90 mil pessoas e fundou as obras de caridade que hoje formam o Instituto das Obras Sociais Padre Romeu da Fonte. Recebeu o título de Monsenhor em 2005 e ficou marcado pela frase: 'Minha alegria é servir. O povo é que faz o padre feliz.'";
    },
  },
];

function trySocialTurn(normalized: string): string | null {
  const words = normalized.split(" ").filter(Boolean);
  if (words.length > 8) return null;

  if (/^(obrigado|obrigada|muito obrigado|muito obrigada|valeu|agradeco|deus abencoe)\b/.test(normalized)) {
    return "Por nada! Deus abençoe você. Se tiver qualquer outra dúvida sobre as Obras Sociais Padre Romeu da Fonte, estarei por aqui para ajudar.";
  }
  if (/^(tchau|ate mais|ate logo|adeus|falou|flw)\b/.test(normalized)) {
    return "Paz e bem! Até logo. Sempre que precisar de informações sobre as Obras Sociais Padre Romeu da Fonte, pode voltar por aqui.";
  }
  if (
    /^(oi|ola|bom dia|boa tarde|boa noite|paz e bem|e ai|tudo bem|ola tudo bem|oi tudo bem|como vai|hello|hi)$/.test(
      normalized
    ) ||
    /^(quem e voce|o que voce faz|como voce pode ajudar|em que voce pode ajudar)$/.test(normalized)
  ) {
    return "Paz e bem! Sou o assistente virtual das Obras Sociais Padre Romeu da Fonte. Posso responder dúvidas sobre o objetivo da obra, nossos projetos sociais, o Ambulatório Santa Luzia, como doar, voluntariado, transparência, história de Monsenhor Romeu e nossos endereços ou contatos. Como posso te orientar?";
  }
  return null;
}

export function generateLocalChatResponse(history: ChatTurn[]): string {
  const lastUserTurn = [...history].reverse().find((m) => m.role === "user");
  if (!lastUserTurn) return OUT_OF_SCOPE_REPLY;

  const normalized = normalizeText(lastUserTurn.content);
  if (!normalized) return OUT_OF_SCOPE_REPLY;

  // 1. Emergência (prioridade absoluta)
  const emergency = detectEmergency(normalized);
  if (emergency) return emergency;

  // 2. Pergunta explicitamente fora do escopo -> rejeição clara e educada
  if (isExplicitlyOffTopic(normalized)) {
    return OUT_OF_SCOPE_REPLY;
  }

  // 3. Saudação/agradecimento/despedida pura
  const social = trySocialTurn(normalized);
  if (social) return social;

  // 4. Continuação contextual curta (ex.: "E o horário?", "Onde fica?")
  const prevEntity = getPreviousEntity(history);
  const contextual = tryContextualFollowUp(normalized, prevEntity);
  if (contextual) return contextual;

  // 5. Pontuação de intenções institucionais
  let bestRule: IntentRule | null = null;
  let bestScore = 0;

  for (const rule of INTENT_RULES) {
    let score = 0;
    for (const p of rule.patterns) {
      if (p.regex.test(normalized)) {
        score += p.weight;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if (bestRule && bestScore >= 5) {
    // Evita falso positivo de palavras genéricas ("objetivo", "finalidade") sem contexto institucional
    if (
      bestRule.id === "mission_objective" &&
      !hasInstitutionalAnchor(normalized) &&
      !/\b(missao|visao|quem somos|quem sao)\b/.test(normalized)
    ) {
      return OUT_OF_SCOPE_REPLY;
    }
    return bestRule.answer(normalized);
  }

  // 6. Pergunta explicitamente sobre a obra/instituição, mas sem dado confirmado na base
  if (hasInstitutionalAnchor(normalized)) {
    return UNKNOWN_INSTITUTIONAL_REPLY;
  }

  // 7. Qualquer outra pergunta fora do escopo da obra -> rejeição coerente
  return OUT_OF_SCOPE_REPLY;
}
