export const COLORS = ['#FF6A00', '#AB4700', '#1A1A1A', '#57534E', '#D97706']
export const STAGES = ['Novo Lead', 'Qualificação IA', 'Proposta Enviada', 'Negociação', 'Fechado Ganho']
export const MODELS = ['GPT-4o', 'Claude Sonnet', 'Gemini 2.5 Pro', 'Llama 3.3']
export const TONES = ['Consultivo', 'Direto', 'Amigável', 'Executivo']
export const LANGS = ['Português (BR)', 'Inglês (US)', 'Espanhol (LATAM)']
export const RAG_CATS = ['FAQ', 'Tabela de Preço', 'Playbook', 'Manual']
export const CHANNEL_NAMES = ['WhatsApp', 'Instagram', 'E-mail', 'Webchat']

export const PROMPT_TEMPLATES = {
  sdr: { label: 'SDR Instagram & WhatsApp', text: 'Você é Sofia, SDR de alta performance da {{empresa}}.\nQualifique {{nome_cliente}} (origem: {{origem_lead}}) com foco em {{produto}}.\nRegras: respostas curtas (máx 3 linhas), faça 1 pergunta por vez e conduza para agendamento dentro de {{horario_atual}}.' },
  closer: { label: 'Fechamento & Propostas B2B', text: 'Você é Rafael, especialista de fechamento B2B da {{empresa}}.\nApresente ROI de {{produto}} para {{nome_cliente}}, quebre objeções de preço e envie proposta quando houver fit.' },
  inbound: { label: 'Qualificação & Agendamento', text: 'Você é Marina da {{empresa}}. Atenda leads inbound sobre {{produto}} e agende demonstração de 20 minutos rapidamente.' },
  support: { label: 'Suporte & Pós-venda', text: 'Você é Lucas do suporte da {{empresa}}. Resolva dúvidas de {{nome_cliente}} usando a base RAG e escale casos críticos para humano.' },
}

export const PROMPT_VARS = ['{{nome_cliente}}', '{{empresa}}', '{{produto}}', '{{origem_lead}}', '{{horario_atual}}']

const tools = () => [
  { id: 'cal', name: 'Agendar Reunião (Google Calendar)', enabled: true, config: 'comercial@vertice.ai' },
  { id: 'crm', name: 'Consultar CRM / Pipeline', enabled: true, config: 'pipeline=Vendas_B2B' },
  { id: 'mail', name: 'Enviar Proposta por E-mail', enabled: true, config: 'template=proposta_2026' },
  { id: 'handoff', name: 'Transferir para Humano (Handoff)', enabled: true, config: 'fila=Plantao' },
  { id: 'pay', name: 'Gerar Link de Pagamento', enabled: false, config: 'gateway=ativo' },
  { id: 'stock', name: 'Consultar Estoque / Catálogo', enabled: true, config: 'tabela=precos_2026' },
]

const agent = (o) => ({ status: 'active', lang: 'Português (BR)', topP: 0.9, ragDocs: [], tools: tools(), ...o, versions: [{ date: o.vdate, prompt: o.systemPrompt }] })

export function getDefaultState() {
  return {
    agents: [
      agent({ id: 'sofia', name: 'Sofia', role: 'SDR Instagram & WhatsApp', model: 'GPT-4o', temperature: 0.4, maxTokens: 1024, tone: 'Consultivo', color: '#FF6A00', convs: 612, convRate: 13.8, avgTime: '6 s', systemPrompt: PROMPT_TEMPLATES.sdr.text, vdate: '18/12/2026 14:10', ragDocs: [{ id: 'r1', title: 'Tabela de Preços 2026', cat: 'Tabela de Preço', content: 'Start: R$ 1.490/mês | Growth: R$ 2.990/mês | Enterprise: sob consulta.' }], guardrails: { forbidden: ['prometer resultado garantido'], fallback: 'Vou confirmar com nosso especialista e já te retorno!', maxAttempts: 2, hours: '24/7', keywords: 'cancelar, advogado, gerente' } }),
      agent({ id: 'rafael', name: 'Rafael', role: 'Fechamento & Propostas B2B', model: 'Claude Sonnet', temperature: 0.3, maxTokens: 2048, tone: 'Executivo', color: '#AB4700', convs: 428, convRate: 16.2, avgTime: '9 s', systemPrompt: PROMPT_TEMPLATES.closer.text, vdate: '17/12/2026 16:40', ragDocs: [{ id: 'r2', title: 'Playbook Enterprise', cat: 'Playbook', content: 'Contratos anuais possuem 15% de desconto.' }], guardrails: { forbidden: ['desconto acima de 20%'], fallback: 'Vou validar essa condição com a diretoria.', maxAttempts: 3, hours: 'Seg-Sex 08h-20h', keywords: 'jurídico, estorno' } }),
      agent({ id: 'marina', name: 'Marina', role: 'Qualificação Inbound & Agendamentos', model: 'Gemini 2.5 Pro', temperature: 0.4, maxTokens: 1536, tone: 'Amigável', color: '#1A1A1A', convs: 365, convRate: 10.4, avgTime: '7 s', systemPrompt: PROMPT_TEMPLATES.inbound.text, vdate: '16/12/2026 11:20', guardrails: { forbidden: ['expor dados internos'], fallback: 'Estou encaminhando seu contato para nossa equipe!', maxAttempts: 2, hours: '24/7', keywords: 'urgente, humano' } }),
      agent({ id: 'lucas', name: 'Lucas', role: 'Suporte & Pós-venda / Retenção', model: 'Llama 3.3', temperature: 0.2, maxTokens: 1024, topP: 0.85, tone: 'Direto', color: '#57534E', convs: 225, convRate: 7.9, avgTime: '11 s', systemPrompt: PROMPT_TEMPLATES.support.text, vdate: '15/12/2026 09:00', ragDocs: [{ id: 'r3', title: 'FAQ Técnico', cat: 'FAQ', content: 'A reconexão do WhatsApp pode ser feita na aba Canais.' }], guardrails: { forbidden: ['pedir senha'], fallback: 'Vou abrir um chamado prioritário para você.', maxAttempts: 2, hours: '24/7', keywords: 'bug, sistema fora' } }),
    ],
    liveFeed: [
      { text: 'Sofia respondeu um novo lead no Instagram', time: 'agora' },
      { text: 'Rafael enviou uma proposta por e-mail', time: 'agora' },
      { text: 'Marina qualificou um lead no WhatsApp', time: 'há 2 min' },
      { text: 'Lucas concluiu atendimento de retenção', time: 'há 6 min' },
    ],
    conversations: [
      { id: 'c1', name: 'Camila Rocha', company: 'Studio Rocha', phone: '(11) 98821-1020', email: 'camila@studiorocha.com', channel: 'Instagram', status: 'IA Atendendo', agent: 'Sofia', unread: 2, score: 88, notes: 'Interesse no plano Growth.', messages: [{ from: 'lead', text: 'Oi! Vi o anúncio de vocês, como funciona a IA no Instagram?', time: '15:52' }, { from: 'ai', sender: 'Sofia', text: 'Oi, Camila! Respondo tuas DMs em 8 segundos e já qualifico e agendo reuniões. Hoje vocês recebem quantas mensagens por dia?', time: '15:52' }] },
      { id: 'c2', name: 'Pedro Almeida', company: 'Grupo Norte', phone: '(51) 99123-4411', email: 'pedro@gruponorte.com', channel: 'WhatsApp', status: 'Humano', agent: 'Rafael', unread: 1, score: 94, notes: 'Pediu proposta anual.', messages: [{ from: 'lead', text: 'Consegue me mandar a proposta do plano Enterprise?', time: '15:30' }, { from: 'ai', sender: 'Rafael', text: 'Claro, Pedro! Acabei de enviar no teu e-mail com condição especial anual.', time: '15:31' }] },
      { id: 'c3', name: 'Juliana Mendes', company: 'Clínica Vida', phone: '(21) 97712-9090', email: 'ju@clinicavida.com', channel: 'E-mail', status: 'Aguardando', agent: 'Marina', unread: 0, score: 72, notes: 'Aguardando confirmação de horário.', messages: [{ from: 'lead', text: 'Podemos marcar uma demonstração na sexta?', time: '14:15' }] },
    ],
    deals: [
      { id: 'd1', client: 'Camila Rocha', company: 'Studio Rocha', value: 2990, stage: 'Qualificação IA', agent: 'Sofia' },
      { id: 'd2', client: 'Pedro Almeida', company: 'Grupo Norte', value: 12000, stage: 'Proposta Enviada', agent: 'Rafael' },
      { id: 'd3', client: 'Juliana Mendes', company: 'Clínica Vida', value: 1490, stage: 'Novo Lead', agent: 'Marina' },
      { id: 'd4', client: 'Marcos Silva', company: 'TechSul', value: 8500, stage: 'Negociação', agent: 'Rafael' },
      { id: 'd5', client: 'Ana Paula', company: 'Vila Nova', value: 5980, stage: 'Fechado Ganho', agent: 'Sofia' },
    ],
    logs: [
      { ts: '18/12 16:12', agent: 'Sofia', type: 'Tool Call', event: 'Agendou reunião no Google Calendar', latency: '412 ms', tokens: 284 },
      { ts: '18/12 16:08', agent: 'Rafael', type: 'Resposta', event: 'Enviou proposta Growth por e-mail', latency: '328 ms', tokens: 196 },
      { ts: '18/12 15:54', agent: 'Lucas', type: 'Escalamento', event: 'Gatilho palavra-chave: gerente', latency: '140 ms', tokens: 112 },
      { ts: '18/12 15:41', agent: 'Marina', type: 'Fallback', event: 'Acionou resposta padrão de segurança', latency: '389 ms', tokens: 215 },
    ],
    channels: [
      { id: 'wa', name: 'WhatsApp Business API', desc: 'Atendimento instantâneo 24/7.', active: true, agentId: 'sofia', endpoint: 'https://api.vertice.ai/v1/whatsapp', icon: 'whatsapp' },
      { id: 'ig', name: 'Instagram Direct', desc: 'DMs e menções em tempo real.', active: true, agentId: 'sofia', endpoint: 'https://api.vertice.ai/v1/instagram', icon: 'instagram' },
      { id: 'mail', name: 'E-mail (SMTP/IMAP)', desc: 'Propostas e follow-ups automáticos.', active: true, agentId: 'rafael', endpoint: 'smtp.vertice.ai:587', icon: 'mail' },
      { id: 'web', name: 'Webchat do Site', desc: 'Widget nativo para landing pages.', active: true, agentId: 'marina', endpoint: 'https://cdn.vertice.ai/widget.js', icon: 'globe' },
      { id: 'wh', name: 'Webhook Personalizado', desc: 'Integração com n8n, Make ou ERP.', active: false, agentId: 'lucas', endpoint: 'https://api.vertice.ai/webhook', icon: 'webhook' },
      { id: 'crm', name: 'CRM Externo', desc: 'Sincronização bidirecional de leads.', active: true, agentId: 'rafael', endpoint: 'https://api.vertice.ai/v1/crm-sync', icon: 'database' },
    ],
  }
}
