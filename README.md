# SWEG SIDE

![Node.js](https://img.shields.io/badge/Node.js_22-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=flat-square&logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=flat-square&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)

E-commerce full stack de streetwear minimalista: vitrine, carrinho, checkout com o pedido enviado pelo WhatsApp e painel administrativo protegido para gerenciar o catálogo.

> Projeto freelance desenvolvido e vendido para um cliente.

## 📸 Telas

<!--
Tire os prints com a loja rodando (Win + Shift + S), salve numa pasta "docs" na raiz do projeto
e apague as marcações de comentário em volta das linhas abaixo.

![Vitrine](docs/home.png)
![Página do produto](docs/produto.png)
![Carrinho e checkout](docs/checkout.png)
![Painel admin](docs/admin.png)
-->

## ✨ Funcionalidades

**Loja**
- Vitrine com busca por nome e filtro por categoria
- Página do produto com galeria de imagens e escolha de cor, tamanho e quantidade
- Carrinho lateral salvo no navegador, que continua lá ao recarregar a página
- Checkout com endereço de entrega: o pedido é registrado na API e o cliente é levado ao WhatsApp da loja com a mensagem pronta
- Preços no formato brasileiro e layout responsivo

**Painel administrativo**
- Acesso só para usuários com papel `ADMIN`
- Cadastro, edição e exclusão de produtos, com tamanhos, cores, estoque e destaque
- Upload de imagens para o Cloudinary
- Indicadores de produtos, itens em estoque e destaques

## 🛠️ Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Back-end | Node.js 22, Express 5, Prisma 6, Zod, JWT, bcryptjs, Multer |
| Banco de dados | PostgreSQL |
| Front-end | React 19, React Router 7, Axios, CSS |
| Serviços | Cloudinary (imagens) |
| Segurança | Helmet, CORS configurável, rate limit, cookies httpOnly |

## 🏗️ Arquitetura

```mermaid
flowchart LR
  C[Cliente] -->|navega e monta o carrinho| F[Front-end React]
  F -->|REST + cookies httpOnly| A[API Express]
  A -->|Prisma| D[(PostgreSQL)]
  A -->|upload de imagens| CL[Cloudinary]
  F -->|mensagem com o pedido| W[WhatsApp da loja]
```

A API é organizada em camadas: **rota → middlewares** (autenticação e validação com Zod) **→ controller → service** (regras de negócio) **→ Prisma**.

```
SWAG_SIDE/
├── backend/
│   ├── prisma/           # schema, migrations e seed
│   ├── src/
│   │   ├── config/       # variáveis de ambiente e cliente do Prisma
│   │   ├── controllers/  # recebem a requisição e devolvem a resposta
│   │   ├── middlewares/  # autenticação, validação e tratamento de erros
│   │   ├── routes/       # definição dos endpoints
│   │   ├── services/     # regras de negócio
│   │   ├── utils/
│   │   └── validators/   # schemas do Zod
│   └── tests/
└── swag-side-admin/      # front-end React (loja + painel admin)
    └── src/
```

## 🔐 Segurança

- **Sessão com dois tokens:** um access token de curta duração (15 min) e um refresh token (7 dias), os dois em **cookies httpOnly**, fora do alcance do JavaScript da página.
- **Refresh token rotativo:** a cada renovação o token antigo é revogado. No banco fica só o hash SHA-256, nunca o token em si.
- **Senhas** com bcrypt (custo 12).
- **Controle de acesso por papel** (`CUSTOMER` e `ADMIN`) nas rotas do painel.
- **Validação de todas as entradas** com Zod, além de Helmet, CORS com lista de origens permitidas, rate limit e tratamento de erros centralizado.

## ▶️ Como rodar

**Pré-requisitos:** Node.js 22 e PostgreSQL.

### 1. Back-end

```bash
cd backend
cp .env.example .env
# edite o .env: DATABASE_URL e DIRECT_URL apontando para o seu PostgreSQL
npm install
npm run prisma:migrate
npm run seed
npm run dev
```

A API sobe em `http://localhost:3333` (teste em `http://localhost:3333/health`).

### 2. Front-end

```bash
cd swag-side-admin
cp .env.example .env
# edite o .env: REACT_APP_API_URL=http://localhost:3333 e o número de WhatsApp da loja
npm install
npm start
```

A loja abre em `http://localhost:3000`.

> No PowerShell, troque `cp` por `copy`.

**Usuário admin de teste** (criado pelo seed, só para ambiente local):
`admin@swegside.com` / `Admin@123456`

## ⚙️ Variáveis de ambiente

**Back-end** (`backend/.env`)

| Variável | Para que serve |
| --- | --- |
| `DATABASE_URL` | Conexão com o PostgreSQL |
| `DIRECT_URL` | Conexão direta usada pelas migrations (localmente, igual à `DATABASE_URL`) |
| `PORT` | Porta da API (padrão `3333`) |
| `CORS_ORIGINS` | Endereços do front-end que podem acessar a API, separados por vírgula |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Chaves que assinam os tokens. Use valores longos e diferentes entre si |
| `ACCESS_TOKEN_TTL` / `REFRESH_TOKEN_DAYS` | Duração dos tokens (padrão `15m` e `7` dias) |
| `COOKIE_SECURE` | `true` em produção (HTTPS) |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Upload de imagens dos produtos |

**Front-end** (`swag-side-admin/.env`)

| Variável | Para que serve |
| --- | --- |
| `REACT_APP_API_URL` | Endereço da API |
| `REACT_APP_WHATSAPP_NUMBER` | Número que recebe os pedidos, só dígitos, com DDI e DDD (ex.: `5592900000000`) |

## 📡 Endpoints da API

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| GET | `/health` | Público | Verifica se a API está no ar |
| POST | `/auth/register` | Público | Cria conta de cliente |
| POST | `/auth/login` | Público | Faz login e define os cookies de sessão |
| POST | `/auth/refresh` | Público | Renova a sessão com o refresh token |
| POST | `/auth/logout` | Público | Encerra a sessão e revoga o refresh token |
| GET | `/auth/me` | Logado | Dados do usuário atual |
| GET | `/products` | Público | Lista os produtos ativos |
| GET | `/products/:id` | Público | Detalhes de um produto |
| POST | `/products` | Admin | Cadastra um produto |
| PUT | `/products/:id` | Admin | Atualiza um produto |
| DELETE | `/products/:id` | Admin | Desativa um produto (exclusão lógica) |
| POST | `/orders` | Público | Registra um pedido do checkout |
| GET | `/orders` | Admin | Lista os pedidos |
| GET | `/orders/:id` | Admin | Detalhes de um pedido |
| PATCH | `/orders/:id/status` | Admin | Atualiza o status e grava o histórico |
| POST | `/uploads/images` | Admin | Envia imagens para o Cloudinary (campo `images`) |

## 🧪 Testes

```bash
cd backend
npm test
```

Os testes usam o runner nativo do Node (`node:test`) e cobrem os schemas de validação.

## 🧭 Decisões técnicas

- **Checkout pelo WhatsApp:** em lojas pequenas, o atendimento e o pagamento já acontecem pelo WhatsApp. O pedido é registrado na API antes de abrir a conversa, então a loja tem o histórico de tudo.
- **Itens do pedido guardam nome e preço da compra:** se o produto mudar de preço depois, os pedidos antigos continuam corretos.
- **Exclusão lógica de produtos:** o produto excluído só fica inativo e some da vitrine, sem quebrar pedidos antigos.
- **Transações no banco:** pedido, itens, endereço e histórico de status são gravados juntos. Se uma parte falhar, nada é salvo.
- **Status com histórico:** cada mudança de status do pedido fica registrada com data e responsável.

## 🚧 Próximos passos

- [ ] Calcular o total do pedido no servidor a partir dos preços do banco e dar baixa no estoque na mesma transação
- [ ] Tela de pedidos no painel admin, com troca de status e resumo de vendas
- [ ] Tela de cadastro de clientes (a API já tem `/auth/register`)
- [ ] Usar as tabelas já modeladas: avaliações, favoritos, lista de desejos, cupons e banners
- [ ] Revisar o Docker Compose (variável `DIRECT_URL` e Prisma CLI na imagem do back-end)
- [ ] Ampliar os testes para services e rotas

## 👤 Autor

**Geovanni Veras**, desenvolvido com apoio de ferramentas de IA.

[LinkedIn](https://www.linkedin.com/in/geovanni-veras-1b4231252/) · [GitHub](https://github.com/geovanniveras)
