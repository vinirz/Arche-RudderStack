# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Todos os públicos (confirmado pelo usuário): compradores de alto padrão, entusiastas que comparam especificações e compradores ocasionais. Compram eletrônicos de consumo em pt-BR (R$) em desktop e mobile.

## Product Purpose
Loja de eletrônicos online (demo/POC): catálogo, página de produto, carrinho, checkout, login e pedidos. A aplicação serve para demonstrar a instrumentação de eventos do RudderStack em um fluxo de e-commerce completo.

## Positioning
Posicionamento pedido: e-commerce de luxo e tecnologia. Sucesso do redesign: a loja parece uma casa de curadoria de eletrônicos premium, sem aparência de template.

## Capabilities and Constraints
- Stack existente: React 19, Vite, TanStack Router e Query, CSS puro em `src/index.css`.
- Funcionalidades e eventos RudderStack são inegociáveis: `product_list_viewed`, `product_viewed`, `product_clicked`, `product_added`, `product_removed`, `cart_viewed`, `checkout_started`, `order_completed`, `user_logged_in`, `login_failed`, `user_logged_out`, `products_searched`, `category_filtered`, mais `page` e `identify`. Nomes, payloads e pontos de disparo não mudam.
- Rotas: `/`, `/product/$productId`, `/cart`, `/checkout`, `/login`, `/orders`.
- Todo o visual pode mudar (confirmado). O nome da loja pode mudar (confirmado). Nomes de produtos e marcas do catálogo ficam.
- Idioma pt-BR e moeda BRL mantidos (premissa, não confirmada explicitamente).
- Dados mock: usuários em `src/data/users.json`, catálogo em `src/data/products.ts`.

## Brand Commitments
Nome atual "ElectroStore" pode ser substituído. Nenhum asset de marca existente a preservar além disso.

## Evidence on Hand
Imagens de produto vêm do Unsplash (URLs em `src/data/products.ts`). Não há depoimentos, prêmios, press ou números reais; nada disso deve ser inventado.

## Product Principles
- A instrumentação de analytics vem antes da estética: o redesign não altera eventos.
- O produto precisa servir quem quer decidir por emoção e quem quer decidir por especificação.
- Nenhuma alegação, selo ou prova social que os dados não sustentem.
