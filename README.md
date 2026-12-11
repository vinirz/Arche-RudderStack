# Arché

Loja fictícia de eletrônicos para **testar a instrumentação do RudderStack** em um fluxo de e-commerce completo: catálogo, produto, sacola, login, checkout e pedidos. Não há backend nem pagamento real. Qualquer pessoa pode informar a própria write key e conferir os eventos na sua fonte.

Desenvolvido por [Vinicius Reis](https://github.com/vinirz/).

## Início rápido

```bash
pnpm install        # ou npm install
pnpm dev            # http://localhost:5173
```

1. Abra **Administração > RudderStack** (login de administrador abaixo).
2. Informe a **write key** e a **data plane URL** de uma fonte JavaScript e salve. A página recarrega.
3. Use a loja e compare com a aba **Eventos**, que descreve o que deve chegar.

Sem credenciais, um aviso aparece no topo de todas as telas e nenhum evento é enviado.

## Contas de demonstração

| Perfil | E-mail | Senha |
|---|---|---|
| Administrador | `admin@arche.com` | `admin123` |
| Clientes | `ana@`, `bruno@`, `carla@`, `clayton@`, `jorge@` + `exemplo.com` | `123456` |

## Scripts

| Comando | O que faz |
|---|---|
| `pnpm dev` | Servidor de desenvolvimento (Vite) |
| `pnpm build` | `tsc -b` e build de produção |
| `pnpm preview` | Serve o build |
| `pnpm lint` | Oxlint |

## RudderStack

As credenciais **não ficam no código nem no `.env`**. São salvas no `localStorage` do navegador e lidas pelo snippet de `index.html` antes de carregar o SDK. Por isso, trocar as credenciais recarrega a página.

**Link pré-preenchido.** Abrir a aplicação com `?writeKey=...&dataPlaneUrl=...` faz o botão do aviso levar ao formulário já preenchido (passando pelo login, se preciso). Nada é salvo sem o usuário confirmar.

**Aviso de conexão.** A cada carga a aplicação verifica a conexão e mostra uma faixa quando não há:

| Situação | Causa |
|---|---|
| Não configurado | Falta write key ou data plane URL |
| SDK não carregou | CDN bloqueado ou sem internet |
| Data plane inacessível | URL errada ou fora do ar |
| SDK não inicializou | Data plane responde, mas a write key parece inválida |

**Testar conexão** (aba RudderStack) envia um evento `rudderstack_connection_test` direto ao data plane e distingue data plane inacessível de write key recusada.

## Eventos

A fonte da verdade é a aba **Administração > Eventos**, gerada de `src/lib/tracking/catalog.ts`. O TypeScript exige que todo evento novo de `events.ts` seja descrito ali. Resumo:

| Evento | Quando |
|---|---|
| `page` | Navegação entre telas, exceto `/admin`. `name` fixo por tela (`catalog`, `product`, `cart`, `checkout`, `login`, `orders`), caminho real em `path` |
| `identify` | Login. Traits: `name`, `email`, `role` |
| `product_list_viewed` | Lista carrega ou muda por filtro/busca |
| `products_searched` | Busca com resultados |
| `category_filtered` | Clique em categoria |
| `product_clicked` | Clique em card de produto |
| `product_viewed` | Página de produto carrega |
| `product_added` | Adicionar (card, página do produto ou `+` na sacola) |
| `product_removed` | Remover, `−` na sacola (inclusive até zero) ou Esvaziar sacola |
| `cart_viewed` | Sacola aberta com itens |
| `checkout_started` | Finalizar compra com usuário logado |
| `order_completed` | Pedido confirmado |
| `user_logged_in` / `login_failed` | Resultado do login |
| `user_logged_out` + `reset` | Sair |

Em `product_added` e `product_removed`, `quantity` é a quantidade **da ação**, não o total da sacola. Administradores também enviam eventos; o `role` do `identify` permite filtrá-los.

## Administração

Rota `/admin`, só para o perfil administrador.

| Aba | Função |
|---|---|
| Produtos | Criar, editar e remover (reflete na vitrine na hora) |
| Usuários | Criar, editar e remover; perfil Cliente ou Administrador |
| Pedidos | Ver todos, mudar status, remover |
| RudderStack | Credenciais, status e teste de conexão |
| Eventos | Tabela de eventos, momentos e propriedades |
| Sobre | Guia rápido, contas, limites |

"Restaurar dados de demonstração" apaga as edições de produtos, usuários e pedidos. Não é possível remover o próprio usuário nem rebaixar o último administrador.

## Dados e armazenamento

Tudo fica no navegador (`localStorage`):

| Chave | Conteúdo |
|---|---|
| `electro-store:rudderstack` | Credenciais do RudderStack |
| `electro-store:products` / `users` / `orders` | Catálogo, usuários e pedidos (semeados de `src/data`) |
| `electro-store:cart` | Sacola |
| `electro-store:auth-user` | Sessão |

Outro navegador ou perfil começa do zero.

## Design

Tema escuro de instrumento de precisão: grafite frio, **âmbar** como único acento, tipografia Geist (texto) e Geist Mono (códigos, especificações e valores de dados), instaladas por `@fontsource` (sem CDN). Ícones SVG próprios em traço único. Fotos de produto do Unsplash e do Pexels, carregadas direto dos servidores deles; imagem quebrada mostra o nome do produto no lugar.

## Estrutura

```
src/
  routes/          telas (TanStack Router, por arquivo)
  components/      Header, ProductCard, banner do RudderStack, ...
    admin/         abas da administração
  context/         Auth, Cart, Orders
  api/             camada de dados (localStorage + latência simulada)
  lib/tracking/    wrapper do RudderStack, config, conexão, catálogo de eventos
  data/            catálogo e usuários de semente
  index.css        sistema visual completo
```

Stack: React 19, TypeScript, Vite, TanStack Router e Query, CSS puro.

## Limites conhecidos

- A proteção do `/admin` é só de interface. Sem servidor, quem editar o `localStorage` vira administrador. Use apenas para demonstração.
- Senhas de demonstração ficam em texto puro.
- `pnpm build` para em `tsc -b` por um import `StrictMode` não usado em `src/main.tsx` (anterior ao redesign). `vite build` sozinho funciona.
- A entrega real dos eventos ao RudderStack depende da sua fonte; a aplicação garante a chamada ao SDK.
- `vite.config.ts` libera um hostname de túnel (ngrok) em `allowedHosts`; ajuste ou remova no seu ambiente.
