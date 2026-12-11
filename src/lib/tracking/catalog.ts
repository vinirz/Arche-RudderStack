import type { TrackingEventName } from './events'
import { pageNames } from './pages'

/**
 * Documentação viva dos eventos. A tabela da administração (aba Eventos) lê
 * este arquivo. `trackEvents` é um Record exaustivo de `TrackingEventName`:
 * ao criar um evento em events.ts, o TypeScript exige documentá-lo aqui.
 */
export interface EventProperty {
  name: string
  description: string
}

export interface EventDoc {
  /** Nome enviado ao RudderStack. */
  name: string
  /** Tipo de chamada do SDK. */
  call: 'track' | 'page' | 'identify' | 'reset'
  /** Momento em que dispara. */
  trigger: string
  /** Tela ou componente onde acontece. */
  where: string
  properties: EventProperty[]
}

type TrackDoc = Omit<EventDoc, 'name' | 'call'>

const product: EventProperty[] = [
  {
    name: 'product_id, name, brand, category, price',
    description: 'dados do produto: código (ex.: sm-001), nome, marca, categoria e preço em reais',
  },
]

const quantity: EventProperty = { name: 'quantity', description: 'quantidade' }

const productsList = (withQuantity: boolean): EventProperty => ({
  name: 'products',
  description: withQuantity
    ? 'lista de produtos, cada um com os dados do produto e quantity'
    : 'lista de produtos, cada um com os dados do produto',
})

const trackEvents: Record<TrackingEventName, TrackDoc> = {
  product_list_viewed: {
    trigger:
      'Quando a lista de produtos termina de carregar ou muda por filtro de categoria ou busca.',
    where: 'Catálogo (/)',
    properties: [
      { name: 'category', description: "'all' ou a categoria selecionada" },
      { name: 'search_term', description: 'texto da busca; só vai quando há busca' },
      productsList(false),
    ],
  },
  products_searched: {
    trigger: 'Quando há texto na busca e os resultados carregam.',
    where: 'Catálogo (/)',
    properties: [
      { name: 'search_term', description: 'texto buscado' },
      { name: 'result_count', description: 'quantidade de produtos encontrados' },
    ],
  },
  category_filtered: {
    trigger: 'Ao clicar em uma categoria do filtro.',
    where: 'Catálogo (/)',
    properties: [{ name: 'category', description: "'all' ou a categoria clicada" }],
  },
  product_clicked: {
    trigger: 'Ao clicar em um card de produto, antes de abrir a página dele.',
    where: 'Catálogo (/)',
    properties: product,
  },
  product_viewed: {
    trigger: 'Quando a página de um produto abre e o produto carrega.',
    where: 'Produto (/product/:id)',
    properties: product,
  },
  product_added: {
    trigger:
      'Ao adicionar um produto à sacola: botão Adicionar do card (quantidade 1), Adicionar à sacola da página do produto (quantidade escolhida) ou botão + de um item na sacola (quantidade 1).',
    where: 'Catálogo (/), Produto (/product/:id) e Sacola (/cart)',
    properties: [
      ...product,
      { ...quantity, description: 'quantidade adicionada nessa ação (não o total da sacola)' },
    ],
  },
  product_removed: {
    trigger:
      'Ao tirar produto da sacola: Remover (quantidade inteira do item), botão − de um item (quantidade 1, inclusive quando chega a zero e o item sai) ou Esvaziar sacola (um evento por item, com a quantidade dele). O pedido concluído limpa a sacola sem enviar este evento.',
    where: 'Sacola (/cart)',
    properties: [
      ...product,
      { ...quantity, description: 'quantidade removida nessa ação (não o total que sobra)' },
    ],
  },
  cart_viewed: {
    trigger: 'Ao abrir a sacola com ao menos um item. Uma vez por visita à tela.',
    where: 'Sacola (/cart)',
    properties: [
      productsList(true),
      { name: 'cart_total', description: 'total da sacola em reais' },
    ],
  },
  checkout_started: {
    trigger:
      'Ao clicar em Finalizar compra com usuário logado. Sem login o usuário vai para o login e o evento não dispara.',
    where: 'Sacola (/cart)',
    properties: [
      productsList(true),
      { name: 'cart_total', description: 'total da sacola em reais' },
    ],
  },
  order_completed: {
    trigger: 'Ao confirmar o pedido, depois do processamento simulado de cerca de 1 s.',
    where: 'Checkout (/checkout)',
    properties: [
      { name: 'order_id', description: 'identificador do pedido (ex.: ord-1700000000000)' },
      { name: 'total', description: 'total do pedido em reais' },
      { name: 'payment_method', description: "'credit', 'pix' ou 'boleto'" },
      productsList(true),
    ],
  },
  user_logged_in: {
    trigger: 'Depois de um login bem-sucedido, logo após o identify.',
    where: 'Login (/login)',
    properties: [{ name: 'method', description: "sempre 'password'" }],
  },
  login_failed: {
    trigger: 'Quando o login falha por e-mail ou senha incorretos.',
    where: 'Login (/login)',
    properties: [{ name: 'reason', description: 'mensagem de erro exibida ao usuário' }],
  },
  user_logged_out: {
    trigger: 'Ao clicar em Sair no menu do usuário, logo antes do reset.',
    where: 'Cabeçalho (menu do usuário)',
    properties: [],
  },
}

const sdkCalls: EventDoc[] = [
  {
    name: 'page',
    call: 'page',
    trigger:
      'A cada navegação entre telas, depois que a tela carrega. As telas de /admin não enviam.',
    where: 'Todas as telas, exceto Administração',
    properties: [
      {
        name: 'name',
        description: 'nome fixo da tela (tabela abaixo); todos os produtos usam o mesmo nome',
      },
      { name: 'path', description: 'caminho real visitado (ex.: /product/sm-001)' },
      { name: 'search', description: 'parâmetros da URL (query string); objeto vazio se não houver' },
    ],
  },
  {
    name: 'identify',
    call: 'identify',
    trigger: 'Depois de um login bem-sucedido.',
    where: 'Login (/login)',
    properties: [
      { name: 'userId', description: 'id do usuário (ex.: usr-001)' },
      { name: 'name', description: 'nome do usuário' },
      { name: 'email', description: 'e-mail do usuário' },
      { name: 'role', description: "'admin' ou 'customer'; permite filtrar administradores" },
    ],
  },
  {
    name: 'reset',
    call: 'reset',
    trigger: 'Ao sair, logo depois de user_logged_out. Limpa a identidade do usuário no SDK.',
    where: 'Cabeçalho (menu do usuário)',
    properties: [],
  },
]

export const eventCatalog: EventDoc[] = [
  ...sdkCalls.filter((d) => d.call === 'page' || d.call === 'identify'),
  ...(Object.entries(trackEvents) as [TrackingEventName, TrackDoc][]).map(
    ([name, doc]): EventDoc => ({ name, call: 'track', ...doc }),
  ),
  ...sdkCalls.filter((d) => d.call === 'reset'),
]

/** Evento de teste: vai direto ao data plane por HTTP, sem passar pelo SDK. */
export const connectionTestDoc: EventDoc = {
  name: 'rudderstack_connection_test',
  call: 'track',
  trigger: 'Ao clicar em Testar conexão na aba RudderStack.',
  where: 'Administração > RudderStack',
  properties: [
    { name: 'source', description: "sempre 'arche-admin'" },
    { name: 'anonymousId', description: "fixo: 'arche-connection-test'" },
  ],
}

/** Nomes enviados no `page`, na ordem de uso. Lido de pages.ts (mesma fonte do envio). */
export const pageNameDocs = pageNames.map((p) => ({
  name: p.name,
  screen: p.screen,
  path: p.path,
}))
