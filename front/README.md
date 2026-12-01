# Tempus Luanda — Frontend

Interface Angular para a API Laravel Tempus: catálogo público, área de cliente e
painel administrativo.

## Requisitos

- Node.js e npm
- API Laravel iniciada em `http://127.0.0.1:8000` (ver `../back/README.md`)
- Base de dados preparada e seeders executados para ter dados de demonstração

## Iniciar

Executa estes comandos a partir da pasta `front`:

```bash
npm install
npm start
```

Abre `http://localhost:4200`. O endereço da API pode ser alterado em
`src/app/core/api-config.ts` (`API_URL`) se o backend estiver noutro host ou
porta.

## Funcionalidades

- Catálogo público com pesquisa, filtros por marca, categoria, movimento e
  intervalo de preço, paginação e detalhe técnico do relógio.
- Registo e autenticação por token Bearer. Os novos registos são clientes e
  aceitam endereços de email válidos e palavras-passe com os requisitos da API;
  o campo de palavra-passe pode ser mostrado/ocultado tanto no registo como na
  entrada.
- Catálogo inicial e página de coleção completa, com carrinho de vários modelos,
  quantidade por relógio e reserva conjunta após autenticação.
- Área do cliente para acompanhar/cancelar pedidos, consultar faturas e atualizar
  o perfil.
- Painel administrativo para gerir relógios, stock, marcas, categorias,
  utilizadores, validação/rejeição de compras, levantamento e emissão de faturas.
- Alternância entre tema escuro e claro, guardada no navegador.

## Organização do código

- `src/app/core/`: modelos, configuração e serviços de API/autenticação, guards e
  interceptor.
- `src/app/features/`: páginas autónomas do catálogo, autenticação, cliente e
  administração.
- `src/app/layout/`: estrutura comum da aplicação, navegação e rodapé.
- `src/app/app.routes.ts`: rotas e proteção das áreas por perfil.

O acesso administrativo é atribuído pelo backend; o frontend não permite que o
cliente se promova a administrador. As rotas administrativas e de cliente têm
guards e os pedidos protegidos enviam o token Sanctum automaticamente.

## Verificação

```bash
npm run build
npm test
```
