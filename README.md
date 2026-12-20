# Feedback Campus

Plataforma web para alunos enviarem feedbacks sobre o campus e acompanharem respostas, enquanto a administração organiza manifestações, categorias e contas de usuários.

## Tecnologias

- Frontend: Vue 3, Vue Router e Vite, com JavaScript e CSS próprio.
- Backend: Node.js e Express.
- Banco de dados: MariaDB, acessado por `mysql2`.
- Autenticação: JWT; senhas armazenadas com bcrypt.
- API: REST sob o prefixo `/api`.

## Estrutura

```text
backend/
  database/       schema.sql e seed.js
  src/
    config/       conexão com MariaDB e configuração JWT
    controllers/  controladores HTTP
    middlewares/  autenticação e autorização por perfil
    routes/       rotas da API
    services/     regras de negócio e acesso a dados
frontend/
  src/
    components/   navegação compartilhada
    router/       rotas e proteção por perfil
    services/     chamadas HTTP e autenticação
    styles/       estilos globais e responsivos
    views/        páginas de aluno e administração
docs/
  der.mmd         diagrama ER em Mermaid
  *.png           imagem de referência do modelo
```

## Pré-requisitos

- Node.js 22.x (o backend declara suporte a Node.js 18 ou superior; o frontend usa Vite 8).
- npm.
- MariaDB disponível localmente ou em um servidor acessível.

## Primeira configuração

Faça estes passos uma vez para preparar o projeto neste computador:

1. Inicie o MariaDB e execute `backend/database/schema.sql` para criar o banco e as seis tabelas do sistema.
2. Copie `backend/.env.example` para `backend/.env` e preencha os valores locais. No Windows PowerShell, na pasta raiz do projeto, use:

   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```

   Configure, no mínimo, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET` e `JWT_EXPIRES_IN`. `PORT` define a porta da API e usa `3000` como padrão. Para preparar a conta administrativa inicial, configure também `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD`. A senha do administrador deve ter pelo menos 12 caracteres.

   O arquivo `backend/.env` contém configurações locais e não deve ser compartilhado nem versionado. Use credenciais próprias e guarde-as em segurança.
3. Instale as dependências do backend e prepare os dados iniciais:

   ```powershell
   cd backend
   npm install
   npm run db:seed
   ```

   O seed cria a conta administrativa inicial, se ela ainda não existir, e prepara as categorias padrão. **Ele não apaga os dados existentes**: preserva a conta se o e-mail já pertencer a um administrador e mantém as categorias existentes. Se o e-mail pertencer a uma conta de aluno, o seed cancela sem promovê-la. Não é necessário executar o seed a cada inicialização.
4. Em outro terminal, instale as dependências do frontend:

   ```powershell
   cd frontend
   npm install
   ```

## Iniciar o projeto

Depois da configuração inicial, inicie o MariaDB e abra **dois terminais** na pasta raiz do projeto.

No primeiro terminal, inicie a API e deixe o terminal aberto:

```powershell
cd backend
npm start
```

No segundo terminal, inicie o frontend e deixe o terminal aberto:

```powershell
cd frontend
npm run dev
```

Abra no navegador o endereço local informado pelo Vite, normalmente `http://localhost:5173`. O frontend depende da API, então os dois terminais e o MariaDB precisam continuar ativos enquanto você usa o projeto.

Não é necessário repetir `npm install` a cada inicialização; use-o novamente se as dependências mudarem ou se a pasta `node_modules` tiver sido removida. Também não é necessário repetir `npm run db:seed` no uso normal. O `npm run dev` é executado dentro de `frontend`; não há um comando de desenvolvimento configurado na raiz do projeto.

O backend testa a conexão com MariaDB antes de começar a escutar. A rota de saúde é `http://localhost:3000/api/health`. O Vite encaminha requisições `/api` para `http://localhost:3000`.

## Perfis e funcionalidades

### Aluno

- Cadastro público e login.
- Listagem e consulta dos próprios feedbacks.
- Criação, edição quando o status é `recebido`, envio anônimo ou identificado e seleção de categorias ativas.
- Mensagens e histórico do feedback.
- Arquivamento permitido pelo backend apenas para feedbacks do próprio aluno em status `recebido`.

### Administrador

- Painel com total e contagem de feedbacks ativos por status, além dos registros recentes.
- Consulta de feedbacks ativos e arquivados, respostas, histórico, transições de status e arquivamento.
- Cadastro, edição e desativação de categorias.
- Consulta, cadastro de alunos, edição de campos permitidos, ativação e desativação de contas.
- As rotas `/admin` e suas páginas relacionadas exigem sessão autenticada com perfil `administrador`; o backend também aplica autenticação e autorização.
- Os dados administrativos de feedback respeitam o anonimato fornecido pela API. Respostas da administração aparecem ao aluno como “Administração”.

## Endpoints existentes

Todas as rotas abaixo são prefixadas por `/api`.

### Saúde e autenticação

| Método | Rota | Acesso / finalidade |
| --- | --- | --- |
| `GET` | `/health` | Verificação da API |
| `POST` | `/auth/register` | Cadastro público de aluno |
| `POST` | `/auth/login` | Login |
| `GET` | `/auth/me` | Usuário da sessão autenticada |

### Feedbacks e mensagens

| Método | Rota | Acesso / finalidade |
| --- | --- | --- |
| `GET` | `/feedbacks` | Aluno: próprios ativos. Administrador: ativos por padrão; aceita `?arquivados=true` ou `?arquivados=false` |
| `POST` | `/feedbacks` | Aluno cria feedback |
| `GET` | `/feedbacks/:id` | Consulta de feedback autorizado |
| `PATCH` | `/feedbacks/:id` | Aluno proprietário edita feedback ativo em status `recebido` |
| `DELETE` | `/feedbacks/:id` | Arquivamento lógico conforme o perfil e as regras do backend |
| `PATCH` | `/feedbacks/:id/status` | Administrador altera status somente pela transição aceita |
| `GET` | `/feedbacks/:id/historico` | Histórico de status |
| `GET` | `/feedbacks/:id/mensagens` | Mensagens em ordem cronológica |
| `POST` | `/feedbacks/:id/mensagens` | Envio de mensagem em feedback não arquivado |

### Categorias

| Método | Rota | Acesso / finalidade |
| --- | --- | --- |
| `GET` | `/categories` | Lista categorias ativas |
| `GET` | `/categories/:id` | Consulta categoria ativa |
| `POST` | `/categories` | Administrador cadastra categoria |
| `PATCH` | `/categories/:id` | Administrador altera nome e/ou descrição |
| `DELETE` | `/categories/:id` | Administrador desativa logicamente; backend impede desativar a última categoria ativa associada a feedback não arquivado |

### Usuários

| Método | Rota | Acesso / finalidade |
| --- | --- | --- |
| `GET` | `/users` | Administrador lista usuários |
| `GET` | `/users/:id` | Administrador consulta usuário |
| `POST` | `/users` | Administrador cadastra aluno |
| `PATCH` | `/users/:id` | Administrador altera nome, e-mail ou situação |
| `DELETE` | `/users/:id` | Administrador desativa conta logicamente |

## Limitações conhecidas

- A API de categorias lista e consulta apenas categorias ativas e não oferece operação para reativar uma categoria desativada. A interface não simula reativação.
- A exclusão de feedbacks, categorias e usuários é lógica; não há exclusão física na interface.
- O cadastro administrativo cria alunos, não novas contas de administrador.
- O logout remove o JWT do armazenamento da sessão do navegador. A API não revoga tokens já copiados; eles continuam válidos até a expiração configurada, embora JWT expirado seja rejeitado e a sessão do frontend seja encerrada após receber HTTP 401.
- A etapa não introduz paginação ou gráficos; o painel resume a lista de feedbacks ativos retornada pela API.
- As operações protegidas dependem de uma configuração válida de MariaDB e JWT em `backend/.env`.

## Verificações

Os comandos disponíveis incluem `npm run build` no frontend, `npm ls --depth=0` nas pastas do projeto e `npm run db:seed` no backend. O backend não define script `build`; use `node --check` nos arquivos JavaScript para verificação sintática. Os resultados de testes integrados devem ser relatados somente quando executados contra os serviços reais.
