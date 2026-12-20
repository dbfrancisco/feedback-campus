# Registro de prompts — Feedback Campus

Este documento registra os prompts usados no desenvolvimento, as ferramentas empregadas e os resultados observados. Os textos originais abaixo foram comparados com as mensagens disponíveis nesta conversa. A ferramenta comprovável nesta sessão é o Copilot SDK no VS Code; atribuições a outras ferramentas são identificadas separadamente quando não há registro que as comprove. Registros futuros devem ser acrescentados somente depois que a etapa correspondente for realizada.

## Etapa 01 — Planejamento e modelagem

- **Fidelidade do texto:** Integral confirmado — corresponde à mensagem original disponível nesta conversa.
- **Ferramenta comprovável:** Copilot SDK no VS Code. A atribuição anterior a ChatGPT não é sustentada pelo registro disponível desta sessão.
- **Finalidade:** Planejar o escopo do sistema, modelar os dados e avaliar regras de negócio, estrutura, endpoints e requisitos acadêmicos antes de iniciar a implementação.
- **Prompt completo efetivamente utilizado:**

```text
# Prompt 01 — Planejamento e modelagem do Feedback Campus
Estou desenvolvendo individualmente um projeto acadêmico para a disciplina de Programação Web II.

O projeto se chama **Feedback Campus** e será uma plataforma de comunicação entre alunos e administração de uma instituição de ensino.

## 1. Objetivo do sistema
Permitir que alunos enviem opiniões, sugestões e reclamações sobre diferentes aspectos do campus. A administração poderá visualizar essas manifestações, responder e atualizar seu status. O aluno poderá acompanhar as respostas e o andamento de seus feedbacks.

O sistema não tem como objetivo gerenciar disciplinas, matrículas, notas ou atividades acadêmicas. Sua finalidade é exclusivamente oferecer um canal de comunicação institucional.

## 2. Tecnologias definidas

- Backend: Node.js + Express.
- Frontend: Vue 3 + Vite.
- Linguagem: JavaScript.
- Banco de dados: MariaDB.
- Comunicação: API REST.
- Autenticação: JWT.
- Hash de senhas: bcrypt.
- Acesso ao banco: mysql2.
- Estilização: CSS próprio.
Não sugira a substituição dessas tecnologias sem apresentar uma justificativa técnica relevante.

## 3. Perfis de acesso
**Aluno:**

- Criar uma conta e realizar login.
- Enviar feedbacks.
- Selecionar uma ou mais categorias.
- Escolher entre envio identificado ou anônimo.
- Consultar seus próprios feedbacks.
- Acompanhar respostas e alterações de status.
**Administrador:**

- Realizar login em uma área própria.
- Visualizar e gerenciar feedbacks.
- Responder às manifestações.
- Atualizar o status dos feedbacks.
- Gerenciar categorias.
- Consultar o histórico das manifestações.
O cadastro público deve criar somente usuários com perfil de aluno. Administradores devem ser cadastrados por procedimento protegido.

## 4. Funcionalidades principais

1. Cadastro e autenticação de usuários.
2. Envio de feedback identificado ou anônimo.
3. Seleção de uma ou mais categorias para cada feedback.
4. Consulta dos próprios feedbacks.
5. Comunicação entre aluno e administração por mensagens vinculadas ao feedback.
6. Atualização do status: Recebido, Em análise, Respondido e Concluído.
7. Registro das alterações de status.
8. Gerenciamento de categorias pelo administrador.
As categorias serão assuntos abrangentes, como estrutura física, ensino e práticas pedagógicas, atendimento e serviços, limpeza e conservação, organização do campus e sugestões gerais.

Não haverá cadastro individual de disciplinas, professores ou turmas.

## 5. Modelagem inicial do banco de dados
Considere inicialmente as seguintes seis entidades:

- usuarios
- feedbacks
- categorias
- feedback_categorias
- mensagens
- historico_status
O relacionamento entre feedbacks e categorias deverá ser N:N, utilizando a tabela associativa feedback_categorias.

Também deverão existir relacionamentos 1:N coerentes com as funcionalidades.

Todas as entidades precisam ter uma finalidade real no funcionamento do sistema.

## 6. Regras de negócio importantes

- Um aluno só pode consultar e acompanhar seus próprios feedbacks.
- O administrador pode consultar as manifestações recebidas.
- A identidade do autor de um feedback anônimo não pode ser exposta nas respostas da API administrativa.
- O aluno deve conseguir acompanhar seus feedbacks anônimos por meio da própria conta.
- Somente administradores podem gerenciar categorias e responder às manifestações.
- Toda alteração de status deve gerar um registro no histórico.
- As permissões devem ser verificadas no backend, não apenas na interface.
- Um feedback deve possuir pelo menos uma categoria.
- Um feedback pode possuir várias categorias.
- Uma categoria pode estar associada a vários feedbacks.

## 7. Estrutura de pastas definida
O projeto deverá seguir inicialmente esta organização:

feedback-campus/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middlewares/
│   │   ├── app.js
│   │   └── server.js
│   ├── database/
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── views/
│   │   ├── router/
│   │   ├── services/
│   │   ├── assets/
│   │   ├── App.vue
│   │   └── main.js
│   └── package.json
│
├── docs/
├── .gitignore
├── README.md
└── PROMPTS.md

Essa estrutura foi definida considerando os requisitos do trabalho acadêmico. Não crie nem altere pastas ou arquivos nesta etapa.

Explique a responsabilidade de cada pasta e arquivo e identifique se existe alguma necessidade técnica de ajuste. Caso exista, apresente a justificativa antes de sugerir qualquer mudança.

## 8. Requisitos acadêmicos obrigatórios
O projeto precisa atender às seguintes exigências:

- No mínimo cinco entidades relacionadas, incluindo usuários.
- Pelo menos um relacionamento 1:N e um N:N com tabela associativa.
- DER com chaves primárias, estrangeiras e atributos principais.
- Backend em Node.js + Express.
- API REST com rotas organizadas por recurso.
- CRUD completo de pelo menos três entidades.
- Validação de dados e tratamento de erros.
- Banco MariaDB com script SQL ou migrations.
- Seed com administrador e dados de exemplo.
- Cadastro e login com senhas protegidas por hash.
- JWT ou sessão, com logout funcional.
- Pelo menos dois perfis de acesso.
- Middlewares de autenticação e autorização.
- Frontend separado, consumindo a API real.
- Telas de login, listagem, cadastro, edição e exclusão para as entidades com CRUD.
- README.md e PROMPTS.md completos.

## 9. Sua tarefa nesta etapa
Antes de escrever qualquer código:

1. Analise os requisitos e identifique possíveis inconsistências.
2. Apresente o modelo de dados com atributos, tipos de dados sugeridos, chaves primárias e estrangeiras.
3. Explique os relacionamentos 1:N e N:N.
4. Apresente as principais regras de negócio.
5. Identifique quais entidades terão CRUD completo e quais terão operações específicas.
6. Explique a responsabilidade das pastas e arquivos definidos.
7. Apresente os principais endpoints REST previstos.
8. Identifique riscos técnicos, especialmente relacionados ao anonimato, autenticação e permissões.
9. Verifique se o modelo atende a todos os requisitos acadêmicos.
**Importante:**

Não crie arquivos, não instale dependências e não implemente funcionalidades ainda.

Não gere o sistema completo.

Quero somente uma análise técnica e um planejamento inicial para que eu possa revisar e aprovar as decisões antes de começarmos a implementação.

Apresente a resposta de maneira organizada, com explicações claras e adequadas a um estudante de nível iniciante/intermediário em desenvolvimento web.
```

- **Resultado obtido:** Foi elaborado um planejamento do escopo, das seis entidades iniciais, de relacionamentos, regras de negócio, CRUDs, estrutura, endpoints e riscos. Nenhum arquivo ou funcionalidade foi criado nessa etapa.
- **Aproveitado, alterado ou descartado:** Foram mantidas as tecnologias e as seis entidades propostas. A sugestão de considerar uma entidade adicional para revogação de tokens foi posteriormente descartada na Etapa 02, conforme a decisão final de manter somente seis entidades.

## Etapa 02 — Revisão e consolidação do planejamento

- **Fidelidade do texto:** Integral confirmado — corresponde à mensagem original disponível nesta conversa.
- **Ferramenta comprovável:** Copilot SDK no VS Code. A atribuição anterior a ChatGPT não é sustentada pelo registro disponível desta sessão.
- **Finalidade:** Consolidar as decisões finais sobre o modelo de dados, anonimato, exclusão lógica, logout e estrutura do frontend.
- **Prompt completo efetivamente utilizado:**

```text
# Prompt 02 — Revisão e consolidação do planejamento
Analise o planejamento anterior do Feedback Campus e considere as seguintes decisões finais:

1. Manter somente as seis entidades propostas: usuarios, feedbacks, categorias, feedback_categorias, mensagens e historico_status.
2. Não adicionar uma entidade de sessões ou tokens revogáveis. O logout será realizado removendo o JWT armazenado no frontend, com tempo de expiração definido para o token.
3. No historico_status, o campo usuario_id deverá aceitar NULL, pois o primeiro registro de status será criado pelo sistema no momento do envio do feedback.
4. O anonimato deverá ser protegido em todas as respostas da API administrativa, incluindo listagens, detalhes e mensagens. O administrador não poderá identificar o autor de um feedback anônimo.
5. Manter os três CRUDs completos: usuarios, categorias e feedbacks. As operações de exclusão serão lógicas, por desativação ou arquivamento, preservando os relacionamentos e históricos.
6. Acrescentar a pasta frontend/src/styles/ para os estilos globais.
7. Manter as tecnologias Node.js, Express, Vue 3, Vite, JavaScript, MariaDB, mysql2, JWT e bcrypt.

## Sua tarefa
Atualize o planejamento anterior considerando essas decisões.

Verifique especialmente:

- Se o modelo de dados continua correto.
- Se os relacionamentos e as chaves estrangeiras estão coerentes.
- Se o CRUD das três entidades atende ao requisito acadêmico.
- Se o anonimato pode ser preservado durante toda a comunicação.
- Se as operações precisam de transações no banco.
- Se os endpoints apresentados são suficientes.
Não crie arquivos, não instale dependências e não escreva código de implementação.

Ao final, apresente uma versão consolidada do planejamento para aprovação antes do início do desenvolvimento.
```

- **Resultado obtido:** O planejamento foi consolidado com seis entidades, `historico_status.usuario_id` anulável para o primeiro evento, anonimato nas respostas administrativas, exclusão lógica dos três CRUDs e `frontend/src/styles/`. Também foi registrada a limitação de logout: sem revogação no servidor, um token copiado permanece válido até expirar.
- **Aproveitado, alterado ou descartado:** As sete decisões do prompt foram incorporadas ao planejamento. A entidade adicional de sessões/tokens revogáveis foi descartada. Não foram criadas tabelas nem implementadas as funcionalidades nesta etapa.

## Etapa 03 — Criação da estrutura inicial

- **Fidelidade do texto:** Integral confirmado — corresponde à mensagem original disponível nesta conversa.
- **Ferramenta comprovável:** Copilot SDK no VS Code. Não há registro que confirme uma execução independente do produto GitHub Copilot.
- **Finalidade:** Criar somente a estrutura inicial do projeto, inicializar Express e Vue + Vite em JavaScript e disponibilizar uma rota de verificação.
- **Prompt completo efetivamente utilizado:**

```text
# Prompt 03 — Criação da estrutura inicial do Feedback Campus
O planejamento do Feedback Campus foi aprovado.

Agora vamos iniciar a implementação, mas somente a estrutura inicial do projeto.

## Tecnologias

- Node.js
- Express
- Vue 3
- Vite
- JavaScript

## Estrutura definida
feedback-campus/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middlewares/
│   │   ├── app.js
│   │   └── server.js
│   ├── database/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── views/
│   │   ├── router/
│   │   ├── services/
│   │   ├── assets/
│   │   ├── styles/
│   │   ├── App.vue
│   │   └── main.js
│   └── package.json
├── docs/
├── .gitignore
├── README.md
└── PROMPTS.md

## Tarefas desta etapa

1. Criar a estrutura de diretórios definida.
2. Inicializar o backend com Node.js e Express.
3. Criar o servidor Express com uma rota simples de verificação, como GET /api/health.
4. Separar a configuração da aplicação da inicialização do servidor.
5. Inicializar o frontend utilizando Vue 3 e Vite.
6. Garantir que frontend e backend tenham seus próprios package.json.
7. Configurar o .gitignore para ignorar node_modules, arquivos .env e outros arquivos locais.
8. Criar o arquivo backend/.env.example com as variáveis necessárias, sem valores secretos.
9. Criar os arquivos README.md e PROMPTS.md inicialmente, mesmo que ainda incompletos.

## Restrições

- Não implementar cadastro, login ou autenticação ainda.
- Não criar tabelas ou implementar conexão com MariaDB ainda.
- Não criar telas funcionais do sistema ainda.
- Não instalar bibliotecas desnecessárias.
- Não utilizar TypeScript.
- Não criar uma estrutura diferente da definida sem justificar previamente.

## Explicação obrigatória
Depois de realizar as alterações:

1. Apresente a árvore de diretórios criada.
2. Explique a função de cada arquivo criado.
3. Liste as dependências instaladas e suas finalidades.
4. Apresente os comandos para executar o backend e o frontend.
5. Explique como testar a rota GET /api/health.
Trabalhe somente nesta etapa. Não avance para a modelagem do banco ou implementação das funcionalidades.
```

- **Resultado obtido:** Foram criados os diretórios e arquivos iniciais, dois `package.json`, a configuração Express separada entre aplicação e servidor, o endpoint `GET /api/health`, e o frontend Vue + Vite em JavaScript. O backend usa Express e dotenv; o frontend usa Vue, Vite e o plugin Vue. Não foram implementados banco de dados, autenticação, cadastro ou CRUDs.
- **Aproveitado, alterado ou descartado:** A estrutura e o endpoint foram criados conforme solicitado. O primeiro scaffold do Vite veio em TypeScript, contrariando a restrição; ele foi ajustado para JavaScript e os arquivos TypeScript do scaffold foram removidos. Um teste inicial com argumentos extras para o Vite resultou em erro/404; a execução exata de `npm run dev`, sem argumentos extras, funcionou e a página retornou HTTP 200. A página inicial permanece apenas como placeholder, sem telas funcionais do sistema.

## Etapa 2.1 — Criação e revisão do DER

- **Ferramentas e fidelidade:** O prompt original da Etapa 2.1 e a correção documental posterior estão integralmente confirmados pelas mensagens originais disponíveis nesta conversa. A ferramenta comprovável nesta sessão é o Copilot SDK no VS Code; não há registro de uma execução independente do produto GitHub Copilot.
- **Finalidade:** Criar e revisar o diagrama entidade-relacionamento do Feedback Campus, documentando as seis entidades, seus atributos, chaves e cardinalidades.
- **Prompts utilizados:** Os dois textos integrais abaixo foram recuperados do histórico disponível desta conversa.

### Prompt original — Criação do DER (Etapa 2.1)

```text
# Etapa 2.1 — Modelagem do banco de dados e criação do DER
Estamos desenvolvendo o Feedback Campus, um projeto acadêmico individual para a disciplina de Programação Web II.

A estrutura inicial do projeto já foi criada. Agora vamos trabalhar exclusivamente na modelagem do banco de dados e no Diagrama Entidade-Relacionamento (DER).

## 1. Tecnologias

- Banco de dados: MariaDB.
- Backend: Node.js + Express.
- Acesso ao banco futuramente: mysql2.
- Linguagem: JavaScript.

## 2. Entidades obrigatórias
O modelo deve possuir exatamente estas seis entidades principais:

1. usuarios
2. feedbacks
3. categorias
4. feedback_categorias
5. mensagens
6. historico_status
Não adicione entidades extras, como sessões, tokens ou notificações.

## 3. Atributos e regras iniciais

### usuarios

- id: chave primária.
- nome.
- email: único.
- senha_hash.
- perfil: aluno ou administrador.
- ativo: booleano.
- criado_em.
- atualizado_em.

### feedbacks

- id: chave primária.
- usuario_id: chave estrangeira para usuarios.
- titulo.
- descricao.
- anonimo: booleano.
- status: recebido, em_analise, respondido ou concluido.
- criado_em.
- atualizado_em.
- arquivado_em: permite exclusão lógica.

### categorias

- id: chave primária.
- nome: único.
- descricao: opcional.
- ativa: booleano.
- criado_em.
- atualizado_em.

### feedback_categorias

- feedback_id: chave estrangeira para feedbacks.
- categoria_id: chave estrangeira para categorias.
- Chave primária composta por feedback_id e categoria_id.

### mensagens

- id: chave primária.
- feedback_id: chave estrangeira para feedbacks.
- autor_usuario_id: chave estrangeira para usuarios.
- conteudo.
- criado_em.

### historico_status

- id: chave primária.
- feedback_id: chave estrangeira para feedbacks.
- usuario_id: chave estrangeira para usuarios, permitindo NULL.
- status_anterior: permite NULL no primeiro registro.
- status_novo.
- observacao: opcional.
- criado_em.

## 4. Relacionamentos
O DER precisa representar corretamente:

- usuarios 1:N feedbacks.
- feedbacks N:N categorias, utilizando feedback_categorias.
- feedbacks 1:N mensagens.
- usuarios 1:N mensagens.
- feedbacks 1:N historico_status.
- usuarios 1:N historico_status, considerando que usuario_id pode ser NULL.
Indique claramente as cardinalidades e as chaves primárias e estrangeiras.

## 5. Regras de negócio que devem ser consideradas

- Um aluno pode enviar vários feedbacks.
- Um feedback deve possuir pelo menos uma categoria ativa.
- Um feedback pode possuir várias categorias.
- O autor de um feedback anônimo continua registrado internamente para que possa consultar sua manifestação.
- A API administrativa não deve expor a identidade do autor de um feedback anônimo.
- A primeira entrada de histórico é gerada pelo sistema e pode ter usuario_id e status_anterior nulos.
- Usuários e categorias serão desativados, não excluídos fisicamente.
- Feedbacks serão arquivados, preservando mensagens e histórico.
- Não haverá exclusão física em cascata como comportamento normal da aplicação.

## 6. Sua tarefa

1. Analise se os atributos e relacionamentos estão coerentes.
2. Identifique possíveis problemas de modelagem.
3. Verifique se o modelo atende aos requisitos acadêmicos de pelo menos cinco entidades, relacionamento 1:N e relacionamento N:N com tabela associativa.
4. Sugira tipos de dados adequados ao MariaDB, incluindo tamanhos, tipos de data e booleanos.
5. Explique as chaves primárias e estrangeiras.
6. Explique a função da chave primária composta de feedback_categorias.
7. Apresente o modelo final das seis entidades.
8. Crie o DER visual na pasta docs/.

## 7. Arquivos esperados
Crie:

- `docs/der.mmd`: arquivo-fonte do diagrama, preferencialmente em Mermaid ER Diagram.
- `docs/der.png` ou `docs/der.pdf`: representação visual exportada do DER, caso exista uma ferramenta disponível no ambiente.
Se não houver ferramenta de exportação instalada, não instale dependências automaticamente. Informe como posso exportar o diagrama para PNG ou PDF.

## 8. Restrições

- Não crie tabelas SQL ainda.
- Não crie migrations.
- Não crie seeds.
- Não implemente conexão com o banco.
- Não instale dependências.
- Não altere arquivos do backend ou frontend.
- Não modifique o README.md.
- Não altere o PROMPTS.md nesta execução.
- Não adicione entidades além das seis definidas.
Ao terminar, apresente o DER, explique os relacionamentos e liste os arquivos criados ou modificados.

Trabalhe somente nesta etapa.
```

### Correção documental posterior — Tipos do DER

```text
Revise o arquivo `docs/der.mmd` do projeto Feedback Campus.

A modelagem atual foi analisada e os seis elementos e seus relacionamentos foram aprovados conceitualmente. Não refaça o modelo nem altere suas entidades.

Faça somente os seguintes ajustes:

1. Corrija o comentário que afirma que `BIGINT` representa `BIGINT UNSIGNED`. Essa afirmação está incorreta no MariaDB.
2. Deixe explícito na documentação do diagrama que todos os identificadores primários `id` e as respectivas chaves estrangeiras utilizam `BIGINT UNSIGNED`.
3. Mantenha a indicação de que os campos `id` das entidades principais utilizam `AUTO_INCREMENT`.
4. Mantenha `historico_status.usuario_id` como chave estrangeira anulável.
5. Preserve a chave primária composta de `feedback_categorias`.
6. Preserve todas as cardinalidades e os atributos atuais.
Não altere outros arquivos, não crie SQL, migrations ou seeds e não instale dependências.

Ao terminar, mostre o conteúdo atualizado de `docs/der.mmd` e confirme quais arquivos foram modificados.
```

- **Resultado obtido:** `docs/der.mmd` foi criado com as seis entidades e seus relacionamentos. Não havia ferramenta de exportação instalada, então não foi gerado PNG ou PDF. Depois, o arquivo foi revisado para corrigir a documentação dos tipos.
- **Aproveitamento e alterações:** A estrutura do DER, as seis entidades, seus atributos, a chave composta e as cardinalidades foram mantidos. A revisão esclareceu que as colunas PK e FK utilizam `BIGINT UNSIGNED`, que as chaves primárias simples `id` usam `AUTO_INCREMENT` e que `feedback_categorias` usa chave primária composta, sem coluna `id`. `historico_status.usuario_id` permaneceu anulável. Somente `docs/der.mmd` foi criado e posteriormente modificado nesta etapa.

## Etapa 2.2 — Criação do schema do banco de dados

- **Ferramenta utilizada:** Copilot SDK no VS Code, conforme o histórico comprovável.
- **Arquivo criado:** `backend/database/schema.sql`.
- **Finalidade:** Criar as seis tabelas relacionais definidas no DER.
- **Prompt completo efetivamente utilizado:**

```text
Estamos desenvolvendo o projeto Feedback Campus. A estrutura inicial do projeto já existe e o DER foi definido e documentado em `docs/der.mmd`.

Nesta tarefa, implemente exclusivamente o arquivo `backend/database/schema.sql`, responsável pela criação do banco de dados relacional MariaDB.

Antes de escrever o SQL:

1. Leia `docs/der.mmd` para respeitar a modelagem definida.
2. Leia a estrutura atual do projeto para confirmar o caminho correto.
3. Não invente entidades ou altere os relacionamentos aprovados.
O arquivo deve:

- Criar o banco de dados `feedback_campus`, utilizando `utf8mb4` e uma collation compatível com MariaDB.
- Selecionar o banco criado.
- Criar as seis tabelas, nesta ordem:

1. `usuarios`
2. `categorias`
3. `feedbacks`
4. `feedback_categorias`
5. `mensagens`
6. `historico_status`
Regras obrigatórias:

- Todas as chaves primárias e estrangeiras devem utilizar `BIGINT UNSIGNED`.
- Chaves primárias simples devem utilizar `AUTO_INCREMENT`.
- `feedback_categorias` deve possuir chave primária composta por `feedback_id` e `categoria_id`, sem coluna `id`.
- Respeitar todos os atributos, tipos, nulabilidade e relacionamentos definidos no DER.
- `usuarios.email` e `categorias.nome` devem possuir restrição UNIQUE.
- O perfil deve aceitar somente `aluno` e `administrador`.
- O status deve aceitar somente `recebido`, `em_analise`, `respondido` e `concluido`.
- `historico_status.usuario_id` deve aceitar NULL, assim como `status_anterior`.
- Utilizar `DATETIME`, com valores automáticos de criação e atualização quando aplicável.
- Criar índices adequados para as chaves estrangeiras.
- Definir as chaves estrangeiras sem exclusão em cascata. A aplicação utilizará exclusão lógica.
- Não adicionar tabela de sessões ou tokens.
- Não tentar implementar no banco regras que serão validadas pela camada de serviços, como exigir ao menos uma categoria ativa por feedback. Essa regra será tratada posteriormente no backend.
Importante:

- Não crie nem altere nenhum outro arquivo.
- Não instale dependências.
- Não implemente conexão com Node.js.
- Não crie seeds ou usuários administradores nesta tarefa.
- Não execute o SQL no banco.
- Não altere `PROMPTS.md` nesta execução.
Ao concluir, apresente:

1. O conteúdo integral de `schema.sql`.
2. A lista de arquivos criados ou modificados.
3. Uma explicação das decisões de modelagem.
4. Uma verificação de compatibilidade com MariaDB 11.8.
5. Eventuais dúvidas ou divergências encontradas no DER.
Não avance para a próxima etapa.
```

- **Resultado obtido:** `backend/database/schema.sql` foi criado e submetido à revisão estática. A revisão confirmou a ordem das seis tabelas (`usuarios`, `categorias`, `feedbacks`, `feedback_categorias`, `mensagens`, `historico_status`), sete FKs, nenhuma ação em cascata, `historico_status.usuario_id` anulável e a chave primária composta (`feedback_id`, `categoria_id`) de `feedback_categorias`.
- **Validações realizadas:** Conferência estática da ordem das tabelas, contagem das FKs, busca por ações em cascata, verificação da nulabilidade do ator do histórico e confirmação da chave composta.
- **Situação:** Aprovado na revisão estática; o SQL ainda não foi executado nem testado no MariaDB.
- **Arquivos modificados nesta etapa:** `backend/database/schema.sql`.

## Etapa 2.3 — Preparação dos dados iniciais do banco (seed)

- **Ferramenta utilizada:** Copilot SDK no VS Code.
- **Finalidade:** Criar um script Node.js seguro e repetível para cadastrar o primeiro administrador e as seis categorias iniciais.
- **Prompt original de criação do seed:** O texto integral foi recuperado do histórico disponível desta sessão.

```text
Estamos desenvolvendo o projeto acadêmico Feedback Campus, uma plataforma web de comunicação entre alunos e administração institucional.

Quero implementar exclusivamente a etapa de preparação dos dados iniciais do banco MariaDB. Antes de alterar qualquer arquivo, examine a estrutura atual do projeto, o `backend/package.json`, o `.env.example`, o `.gitignore` e o arquivo `backend/database/schema.sql`.

**Objetivo**

Criar um script Node.js que insira, de maneira segura e repetível, o primeiro administrador e as categorias iniciais do sistema.

**1. Dependências**

- Verifique se `mysql2` e `bcrypt` já estão instalados no backend.
- Caso não estejam, instale-os e atualize o `package.json` e o `package-lock.json`.
- Preserve as dependências existentes.
**2. Variáveis de ambiente**

Atualize `backend/.env.example`, preservando a variável `PORT` existente e acrescentando:

- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`
- `ADMIN_NAME`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
Use apenas valores fictícios de exemplo. Não crie nem preencha um `.env` real.

**3. Script de inicialização**

Crie `backend/database/seed.js`.

O script deverá:

- Carregar as variáveis de ambiente do arquivo `backend/.env`.
- Conectar ao MariaDB utilizando `mysql2/promise`.
- Validar se as variáveis obrigatórias estão preenchidas.
- Validar se a senha inicial do administrador possui pelo menos 12 caracteres.
- Gerar o hash da senha utilizando bcrypt, com custo adequado.
- Criar o primeiro administrador na tabela `usuarios`, com perfil `administrador` e situação ativa.
- Não permitir que o cadastro público ou valores recebidos do cliente determinem o perfil do administrador.
**4. Segurança e repetição**

- Utilizar consultas parametrizadas.
- Nunca registrar senha ou hash no terminal.
- Não inserir a senha em arquivos SQL ou no código-fonte.
- Se o e-mail já existir como administrador, não duplicar o usuário nem redefinir sua senha silenciosamente.
- Se o e-mail já existir como aluno, interromper a operação e informar claramente o conflito, sem promover esse usuário automaticamente.
- Inserir as categorias apenas quando ainda não existirem, sem duplicá-las em execuções posteriores.
- Não reativar categorias que tenham sido desativadas posteriormente.
- Utilizar transação para as operações de inserção e fazer rollback em caso de erro.
- Fechar a conexão com o banco corretamente.
**5. Categorias iniciais**

Cadastrar estas seis categorias, com descrições breves:

1. Estrutura física
2. Ensino e práticas pedagógicas
3. Atendimento e serviços
4. Limpeza e conservação
5. Organização do campus
6. Sugestões gerais
A tabela `categorias` já existe no banco e deve ser utilizada conforme definida em `schema.sql`.

**6. Comando de execução**

Adicionar ao `backend/package.json` um script chamado `db:seed`, executado por `npm run db:seed`.

**Restrições**

- Não alterar `schema.sql`.
- Não criar tabelas adicionais.
- Não implementar autenticação, rotas, controllers ou funcionalidades do frontend nesta etapa.
- Não executar o script de seed, pois as credenciais reais ainda serão configuradas localmente.
- Não modificar outros arquivos sem necessidade.
- Não alterar `PROMPTS.md` nesta execução; o registro do prompt será feito separadamente após a revisão.
**Ao terminar**, apresente:

1. Arquivos criados e modificados.
2. Dependências adicionadas.
3. Como o script funciona.
4. Como configurar o `.env` localmente, sem solicitar que eu compartilhe credenciais.
5. Comando para executar o seed.
6. Verificações realizadas e eventuais limitações.
Não afirme que os dados foram inseridos no banco, pois o script ainda não será executado.
```

- **Resultado obtido:** Foi criado `backend/database/seed.js`; como `mysql2` e `bcrypt` não estavam instalados, foram adicionados ao backend e os manifests atualizados. `backend/.env.example` recebeu as variáveis fictícias. A sintaxe do seed foi verificada com `node --check`. O seed não foi executado nem houve inserção de dados no banco.
- **Arquivos alterados na criação:** `backend/database/seed.js`, `backend/.env.example`, `backend/package.json` e `backend/package-lock.json`.

### Revisão complementar do seed

- **Ferramenta utilizada:** Copilot SDK no VS Code.
- **Finalidade:** Validar novamente campos após `trim()` e rejeitar formatos claramente inválidos de `ADMIN_EMAIL` antes de abrir conexão.
- **Prompt complementar integral utilizado, recuperado do histórico desta sessão:**

```text
Revise exclusivamente `backend/database/seed.js`, sem executar o seed e sem conectar ao banco.

Faça apenas os seguintes ajustes:

1. Após aplicar `.trim()` em `ADMIN_NAME`, `ADMIN_EMAIL`, `DB_HOST`, `DB_USER` e `DB_NAME`, valide novamente se os valores não estão vazios.
2. Acrescente uma validação básica de formato para `ADMIN_EMAIL`, rejeitando valores claramente inválidos antes da conexão com o banco.
3. Preserve todas as regras existentes de segurança, transação, bcrypt, consultas parametrizadas, administrador existente e categorias.
4. Não altere `schema.sql`, `.env`, `.env.example`, `package.json` ou qualquer outro arquivo.
5. Não execute `npm run db:seed`.
Ao terminar, informe exatamente o que mudou e execute somente `node --check database/seed.js` para verificar a sintaxe.
```

- **Alterações realizadas:** Foram adicionadas verificações de valor não vazio após `trim()` nos cinco campos especificados e validação básica do formato de `ADMIN_EMAIL`. As demais regras do seed foram preservadas.
- **Resultado da verificação:** `node --check database/seed.js` passou.
- **Situação nesta revisão:** O seed não foi executado e nenhuma conexão com o banco foi realizada. Somente `backend/database/seed.js` foi alterado nesta revisão complementar.

### Execução e validação prática

- **Implementação e verificações estáticas:** Realizadas com o Copilot SDK no VS Code. Nesta etapa não foi executado o seed pelo Copilot.
- **Correção local de configuração:** O usuário corrigiu manualmente `ADMIN_PASSWORD` no arquivo local `backend/.env`, que estava sendo carregado vazio. Nenhum valor de configuração ou credencial é registrado aqui.
- **Execução do seed:** Realizada manualmente pelo usuário no terminal PowerShell, dentro da pasta `backend`, com o comando `npm run db:seed`.
- **Resultado exibido no terminal:**
  - `Administrador inicial criado.`
  - `Categorias iniciais verificadas; categorias existentes foram preservadas.`
  - `Seed concluído com sucesso.`
- **Conferência manual no HeidiSQL:** Após a execução, foi encontrado um registro em `usuarios`, correspondente ao administrador inicial, com perfil `administrador` e situação ativa. Em `categorias`, foram encontrados seis registros, todos com `ativa = 1`.
- **Situação:** Execução manual concluída com sucesso e dados iniciais conferidos pelo usuário. Esta validação cobre somente a estrutura inicial do banco e os dados inseridos pelo seed; não significa que a aplicação completa esteja pronta.

#### Segunda execução — validação de idempotência

- **Execução:** Feita manualmente pelo usuário no PowerShell, após atualizar a senha da conta MariaDB e `DB_PASSWORD` no arquivo local `backend/.env`. O Copilot SDK não executou o seed.
- **Comando:** `npm run db:seed`.
- **Resultado apresentado:**
  - `Administrador inicial já existe; conta, senha e situação foram preservadas.`
  - `Categorias iniciais verificadas; categorias existentes foram preservadas.`
  - `Seed concluído com sucesso.`
- **Validações confirmadas:** A conexão entre Node.js e MariaDB foi bem-sucedida com as configurações atuais; o administrador existente foi reconhecido e preservado; as categorias existentes foram preservadas sem duplicação; a execução confirmou o comportamento idempotente do seed.
- **Credenciais:** Nenhuma senha, endereço de e-mail ou outra credencial local foi registrada.

## Etapa 3.1 — Configuração da conexão Node.js com MariaDB

- **Ferramenta utilizada na implementação:** Copilot SDK no VS Code.
- **Finalidade:** Configurar e exportar um pool `mysql2/promise`, validar as variáveis de ambiente e exigir uma conexão bem-sucedida antes de iniciar o servidor Express.
- **Prompt integral utilizado:**

```text
Vamos implementar a Etapa 3.1 do projeto Feedback Campus: configuração da conexão entre o backend Node.js/Express e o banco MariaDB.

Antes de alterar qualquer arquivo, analise a estrutura e os arquivos existentes do backend, especialmente:

- `backend/package.json`
- `backend/src/app.js`
- `backend/src/server.js`
- `backend/.env.example`
- `backend/src/config/`
**Contexto técnico:**

- Node.js com Express.
- MariaDB 11.8.
- Biblioteca `mysql2` já instalada.
- Variáveis de ambiente carregadas com `dotenv`.
- Arquivo `.env` real já existe em `backend/` e não deve ser aberto, exibido ou modificado.
- As variáveis de conexão já estão previstas no `.env.example`: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` e `DB_NAME`.
**Objetivo:**

1. Criar `backend/src/config/database.js`.
2. Configurar um pool de conexões utilizando `mysql2/promise` e `createPool`.
3. Obter as configurações exclusivamente das variáveis de ambiente.
4. Validar se as configurações obrigatórias estão presentes e se a porta é válida.
5. Exportar o pool para reutilização futura pelos serviços e demais módulos.
6. Exportar uma função simples para testar a conexão com o banco.
7. Integrar o teste de conexão à inicialização do servidor, de modo que o Express só comece a escutar a porta depois que a conexão com o MariaDB for confirmada.
8. Caso a conexão falhe, apresentar uma mensagem clara e segura, sem revelar senha ou outras credenciais.
**Cuidados de implementação:**

- Não criar uma conexão nova para cada consulta; utilizar o pool.
- Não colocar credenciais diretamente no código.
- Não alterar o schema ou executar SQL de criação de tabelas.
- Não criar rotas, CRUDs, autenticação ou funcionalidades de feedback nesta etapa.
- Manter a organização atual do projeto.
- Evitar dependências adicionais desnecessárias.
- Não modificar o arquivo `.env` real.
**Validações:**

- Executar `node --check` nos arquivos JavaScript modificados.
- Verificar se as dependências necessárias estão instaladas.
- Executar `npm run build` somente se houver frontend modificado; não modificar o frontend nesta etapa.
- Testar a inicialização do backend e a conexão com MariaDB, caso seja possível.
- Se realizar testes que exigem o `.env`, não exibir seus valores.
- Informar claramente quais testes foram executados e quais não foram.
**Restrições:**

- Modifique somente os arquivos estritamente necessários para essa etapa.
- Não altere `PROMPTS.md`; faremos o registro dos prompts e resultados depois da revisão.
- Não invente resultados de testes.
- Não avance para outras funcionalidades.
Ao terminar, apresente os arquivos criados ou modificados, explique brevemente como funciona a conexão e informe os resultados reais das validações.
```

- **Arquivos criados ou modificados:** Criado `backend/src/config/database.js`; modificado `backend/src/server.js`.
- **Implementação realizada pelo Copilot SDK:** Criou o pool usando `mysql2/promise`, validou as variáveis de ambiente e a porta, exportou o pool e `testConnection()`, e fez o servidor aguardar a conexão antes de escutar. As mensagens de falha não revelam credenciais.
- **Testes executados:** `node --check` passou nos dois arquivos. `npm ls mysql2 dotenv --depth=0` confirmou as dependências. `npm start` confirmou a conexão com MariaDB e iniciou o servidor. `GET /api/health` retornou `{"status":"ok"}`. O servidor foi encerrado após os testes.
- **Revisão manual posterior (informada pelo usuário):** Os dois arquivos foram revisados pelo ChatGPT; a implementação foi aprovada sem necessidade de alterações. Essa revisão é distinta da implementação e dos testes executados com o Copilot SDK.
- **Credenciais:** O `.env` não foi aberto, exibido nem modificado; nenhum valor foi registrado.

## Etapa 3.2 — Autenticação e autorização do backend

- **Ferramenta utilizada na implementação:** Copilot SDK no VS Code.
- **Objetivo:** Implementar cadastro público de alunos, login com JWT, autenticação por token, autorização por perfil e consulta do usuário autenticado.
- **Prompt integral utilizado:**

```text
Implemente a Etapa 3.2 do Feedback Campus: autenticação e autorização no backend.

**IMPORTANTE: trabalhe exclusivamente em **`backend/`**. Não crie nem modifique arquivos do frontend.**

Antes de começar, confira a estrutura atual e reutilize os módulos existentes, especialmente `database.js`, `app.js` e `server.js`.

### Funcionalidades

1. Instalar `jsonwebtoken`, atualizando `package.json` e `package-lock.json`.
2. Configurar JWT por variáveis de ambiente:

- `JWT_SECRET`
- `JWT_EXPIRES_IN` (usar 2h como padrão).
Atualizar apenas `.env.example`. Nunca abrir ou modificar o `.env` real.
3. Criar cadastro público:

- Receber nome, e-mail e senha.
- Normalizar e validar os dados.
- Exigir senha com pelo menos 8 caracteres e respeitar o limite de 72 bytes do bcrypt.
- Gerar hash com bcrypt.
- Definir obrigatoriamente `perfil = 'aluno'` no backend, ignorando qualquer perfil enviado pelo cliente.
- Impedir e-mail duplicado.
4. Criar login:

- Validar e-mail e senha.
- Comparar a senha com bcrypt.
- Recusar usuários inativos.
- Gerar JWT com identificação do usuário e expiração configurada.
- Nunca retornar senha ou hash.
5. Criar middleware JWT:

- Validar o token recebido no cabeçalho `Authorization: Bearer`.
- Consultar o usuário no banco.
- Recusar usuários inexistentes ou inativos.
- Disponibilizar os dados seguros do usuário em `req.user`.
6. Criar middleware de autorização por perfil, permitindo restringir rotas a administradores.
7. Criar `GET /api/auth/me`, protegido por autenticação, retornando os dados do usuário autenticado sem informações sensíveis.

### Organização
Respeite a arquitetura existente:

- routes
- controllers
- services
- middlewares
Utilize consultas parametrizadas com o pool existente de MariaDB.

### Segurança e regras

- O administrador continua sendo criado exclusivamente pelo seed.
- Nunca permitir promoção de aluno para administrador pelo cadastro público.
- Não retornar `senha_hash`.
- Não expor detalhes internos do banco ou credenciais nas respostas.
- Usar status HTTP adequados: 201, 200, 400, 401, 403 e 409, conforme a situação.
- Tratar erros sem duplicar lógica desnecessariamente.
- Não implementar logout no backend: nesta versão, ele será realizado no frontend pela remoção do token.
- Não criar CRUDs nesta etapa.

### Testes e validação

- Verificar a sintaxe dos arquivos modificados.
- Confirmar a instalação de `jsonwebtoken`.
- Testar cadastro, login, token inválido, rota protegida e usuário inativo, se possível.
- Não inventar resultados de testes.
- Não criar usuários de teste permanentes sem informar.

### Restrições

- Não modificar o frontend.
- Não modificar o schema do banco.
- Não alterar o seed.
- Não modificar `PROMPTS.md` ainda.
- Não abrir nem modificar o `.env` real.
- Não avançar para outras funcionalidades.
Ao terminar, informe os arquivos criados e modificados, explique brevemente o funcionamento e apresente os resultados reais dos testes realizados.
```

- **Prompts complementares:** Não foi localizado outro prompt de implementação ou revisão da Etapa 3.2 no histórico consultado.
- **Finalidade do prompt:** Implementar autenticação JWT e autorização no backend, sem alterar o frontend, o schema, o seed ou o `.env` real.
- **Arquivos criados:** `backend/src/config/jwt.js`, `backend/src/services/authService.js`, `backend/src/controllers/authController.js`, `backend/src/middlewares/authenticateToken.js`, `backend/src/middlewares/authorizeRole.js` e `backend/src/routes/authRoutes.js`.
- **Arquivos modificados:** `backend/src/app.js`, `backend/src/server.js`, `backend/.env.example`, `backend/package.json` e `backend/package-lock.json`.
- **Dependência instalada:** `jsonwebtoken`.
- **Resultado da implementação:** Cadastro de alunos com validação, hash bcrypt e perfil definido pelo backend; login com JWT; middleware Bearer que consulta o usuário ativo; autorização reutilizável por perfil; e `GET /api/auth/me` protegido. Respostas não incluem `senha_hash`.
- **Validações de sintaxe:** `node --check` passou nos oito arquivos JavaScript modificados ou criados.
- **Validação de dependência:** `npm ls jsonwebtoken --depth=0` confirmou `jsonwebtoken@9.0.3`.
- **Validações de integração:** O servidor confirmou conexão com MariaDB. Com uma conta temporária, cadastro inválido retornou 400, cadastro válido retornou 201 e definiu perfil `aluno` mesmo com perfil de administrador enviado, e-mail duplicado retornou 409, login válido retornou 200, senha incorreta retornou 401 e as respostas não incluíram hash. `/api/auth/me` retornou 401 sem token, 401 com token inválido e 200 com token válido. Após desativar a conta temporária, login e token foram recusados com 401. A conta temporária foi removida e a conferência posterior encontrou zero contas de teste.
- **Teste do middleware de autorização:** A verificação isolada confirmou 401 sem usuário, 403 para aluno e autorização para administrador.
- **Limitação observada na validação:** Uma instância antiga que já atendia na porta 3000 respondeu 404 para as rotas de autenticação. O entrypoint atual, iniciado numa porta isolada (3001), respondeu corretamente; essa instância de teste foi encerrada. O processo antigo na porta 3000 não foi encerrado porque sua propriedade não pôde ser confirmada no ambiente compartilhado.
- **Limitações da autenticação:** O logout é feito no frontend pela remoção do token, sem revogação no servidor. Um token emitido permanece válido até expirar enquanto a conta continuar ativa; o middleware rejeita tokens de contas inativas. O segredo JWT permanente deve ser configurado em `backend/.env`.
- **Revisão técnica posterior:** A aprovação após conferência foi informada pelo usuário. Não foi localizado um prompt adicional dessa revisão no histórico consultado.

## Etapa 3.3 — CRUD de categorias no backend

- **Ferramenta utilizada na implementação:** Copilot SDK no VS Code.
- **Finalidade:** Implementar a consulta pública de categorias ativas e o gerenciamento administrativo de categorias, com validação, autorização e desativação lógica.
- **Prompt integral utilizado:**

```text
Implemente a Etapa 3.3 do Feedback Campus: CRUD de categorias no backend.

**IMPORTANTE:** trabalhe exclusivamente dentro de `backend/`. Não modifique o frontend, o banco/schema, o seed ou o `PROMPTS.md`.

### 1. Antes de implementar
Inspecione a estrutura atual e reutilize:

- `src/config/database.js`
- `src/middlewares/authenticateToken.js`
- `src/middlewares/authorizeRole.js`
- `src/app.js`
- A organização existente de routes, controllers e services.
Não reescreva funcionalidades já implementadas.

### 2. Funcionalidades
Implemente os seguintes endpoints:

**Públicos:**

- `GET /api/categories`: listar somente categorias ativas.
- `GET /api/categories/:id`: consultar uma categoria ativa pelo ID.
**Exclusivos de administradores:**

- `POST /api/categories`: cadastrar categoria.
- `PATCH /api/categories/:id`: atualizar nome e descrição.
- `DELETE /api/categories/:id`: desativar categoria (exclusão lógica).

### 3. Regras de negócio

- Nome obrigatório, após remoção de espaços, com até 100 caracteres.
- Nome não pode ser duplicado; considerar a restrição UNIQUE existente no banco.
- Descrição opcional, com até 255 caracteres.
- Validar IDs recebidos na URL.
- Não permitir atualizar ou excluir logicamente categorias inexistentes.
- Não permitir desativar uma categoria quando ela for a única categoria ativa associada a algum feedback não arquivado.
- Se a categoria estiver associada a feedbacks, mas houver outras categorias ativas nesses feedbacks, permitir a desativação.
- Não apagar registros fisicamente.
- Não alterar o status dos feedbacks ao desativar uma categoria.
- Não reativar automaticamente categorias.

### 4. Segurança e arquitetura

- Utilizar consultas parametrizadas com o pool MariaDB existente.
- Rotas administrativas devem usar `authenticateToken` e `authorizeRole('administrador')`.
- Não confiar em perfil enviado pelo cliente.
- Não retornar informações de usuários ou dados sensíveis.
- Tratar duplicidade com HTTP 409.
- Utilizar HTTP 200, 201, 400, 401, 403, 404 e 500 conforme necessário.
- Manter tratamento centralizado de erros existente.
- Evitar duplicação de lógica.

### 5. Concorrência e integridade
A operação de desativação deve verificar a regra de categoria única e executar a atualização de forma segura contra operações concorrentes. Utilize transação e bloqueios adequados no MariaDB, se necessários. Não introduza alterações no schema.

### 6. Validação

- Verificar sintaxe dos arquivos criados e modificados.
- Confirmar que as rotas públicas não exigem token.
- Confirmar que as rotas administrativas exigem token e perfil administrador.
- Testar cadastro, listagem, consulta, edição, duplicidade, ID inexistente e desativação.
- Testar a proteção contra desativação da única categoria de um feedback ativo.
- Não deixar dados de teste permanentes no banco.
- Não inventar resultados de testes.

### 7. Restrições

- Não implementar CRUD de usuários ou feedbacks.
- Não implementar mensagens ou histórico.
- Não modificar o frontend.
- Não modificar `schema.sql` ou `seed.js`.
- Não abrir nem alterar o `.env` real.
- Não alterar `PROMPTS.md` nesta rodada.
Ao terminar, informe:

1. Arquivos criados e modificados.
2. Endpoints implementados.
3. Regras de negócio atendidas.
4. Testes efetivamente executados e resultados.
5. Eventuais limitações ou pendências.
```

- **Prompts complementares:** Nenhum prompt complementar da Etapa 3.3 foi localizado no histórico consultado.
- **Arquivos criados:** `backend/src/services/categoryService.js`, `backend/src/controllers/categoryController.js` e `backend/src/routes/categoryRoutes.js`.
- **Arquivo modificado:** `backend/src/app.js`.
- **Endpoints:** `GET /api/categories` lista categorias ativas e `GET /api/categories/:id` consulta categoria ativa; `POST /api/categories`, `PATCH /api/categories/:id` e `DELETE /api/categories/:id` são restritos a administradores autenticados.
- **Regras implementadas:** Validação de nomes (obrigatórios, aparados e limitados a 100 caracteres), descrições opcionais de até 255 caracteres e IDs; duplicidade respondida com 409; categorias inexistentes respondidas com 404. A desativação é lógica, não altera status dos feedbacks e não reativa categorias ao editá-las.
- **Integridade e concorrência:** A desativação verifica, dentro de uma transação e com bloqueios no MariaDB, se a categoria é a única ativa em algum feedback não arquivado. A execução concorrente foi serializada para impedir que duas requisições desativem simultaneamente as últimas categorias ativas.
- **Verificação sintática:** `node --check` passou nos quatro arquivos JavaScript criados ou modificados.
- **Testes de integração:** Foram exercitados cadastro, listagem, consulta, atualização e desativação; nomes em limite e inválidos; duplicidade em criação e atualização; IDs inválidos e inexistentes; rotas públicas sem token; e restrição administrativa (401 sem token e 403 para aluno). A tentativa de desativar a única categoria ativa de um feedback não arquivado retornou 409; quando havia outra categoria ativa, a desativação foi permitida. Também foi permitido desativar categoria associada apenas a feedback arquivado. Categorias inativas deixaram de aparecer nas consultas públicas e a edição não as reativou.
- **Teste concorrente:** Duas tentativas simultâneas de desativação retornaram uma resposta 200 e uma 409; permaneceu exatamente uma categoria ativa associada ao feedback.
- **Dados de teste:** Categorias, feedbacks e usuário temporários foram removidos ao fim dos testes.
- **Revisão:** Os arquivos foram conferidos e a integração do router foi verificada em `backend/src/app.js`. O middleware de tratamento centralizado de erros existente foi preservado.
- **Dependências e escopo:** Nenhuma dependência foi adicionada. Não foram alterados frontend, schema, seed, `.env` ou outros arquivos fora do escopo de `backend/`.

## Etapa 3.4.1 — Criação e consulta de feedbacks

- **Ferramenta utilizada na implementação:** Copilot SDK no VS Code.
- **Finalidade:** Implementar criação de feedback por aluno autenticado, listagem e consulta individual com isolamento por perfil, associação a categorias, histórico inicial e proteção de metadados anônimos.
- **Fidelidade do prompt original:** Parcialmente confirmado. O histórico disponível recuperou o texto abaixo, mas termina durante os requisitos de consulta individual. A parte restante do prompt original não foi recuperada e não foi reconstruída.
- **Trecho integral do prompt original recuperado:**

```text
Implemente a **Etapa 3.4.1 — Criação e consulta de feedbacks** do projeto Feedback Campus.

## 1. Contexto e objetivo
O projeto já possui:

- Backend Node.js + Express.
- MariaDB com mysql2.
- Autenticação JWT.
- Middleware `authenticateToken`.
- Middleware `authorizeRole`.
- CRUD de categorias.
- Tratamento centralizado de erros.
Antes de implementar, inspecione os arquivos existentes e reutilize os padrões já adotados. Não reescreva funcionalidades existentes.

O objetivo desta etapa é implementar somente:

- Criação de feedbacks.
- Listagem de feedbacks.
- Consulta de um feedback específico.
Não implemente atualização, mudança de status, arquivamento, mensagens ou gerenciamento de histórico nesta etapa.

## 2. Endpoints
Criar as rotas:

- `POST /api/feedbacks`
- `GET /api/feedbacks`
- `GET /api/feedbacks/:id`
Todas devem exigir autenticação JWT.

A autorização deve considerar o perfil do usuário autenticado, obtido pelo middleware, nunca por informações enviadas pelo cliente.

### Criação — POST /api/feedbacks
Somente alunos autenticados podem criar feedbacks.

O corpo esperado deve aceitar:

- `titulo`: obrigatório, texto não vazio, máximo de 160 caracteres.
- `descricao`: obrigatório, texto não vazio.
- `anonimo`: booleano obrigatório.
- `categorias`: array obrigatório com pelo menos um ID de categoria.
Regras:

1. Remover espaços desnecessários das extremidades do título.
2. Validar o conteúdo e os tipos recebidos.
3. Rejeitar IDs inválidos, repetidos ou categorias inexistentes/inativas.
4. Não aceitar `usuario_id`, `status`, `perfil`, datas ou outros campos de controle enviados pelo cliente.
5. O usuário autor deve ser obtido exclusivamente de `req.user`.
6. O status inicial deve ser sempre `recebido`.
7. O feedback deve começar sem data de arquivamento.
**Transação obrigatória:**

A criação precisa executar na mesma transação:

1. Validar e bloquear as categorias selecionadas, verificando que todas existem e estão ativas.
2. Inserir o feedback.
3. Inserir os vínculos em `feedback_categorias`.
4. Inserir o registro inicial em `historico_status`, com `status_anterior = NULL`, `status_novo = 'recebido'` e `usuario_id = NULL`, representando o evento inicial do sistema.
5. Confirmar a transação.
Se qualquer operação falhar, realizar rollback. Não deixar feedback sem categorias ou sem histórico inicial.

Considere a concorrência com a desativação de categorias já implementada. Utilize bloqueios compatíveis com a estratégia existente e ordene os bloqueios de categorias de maneira consistente para reduzir riscos de deadlock.

Retornar HTTP 201 com os dados do feedback criado, incluindo suas categorias, sem expor senha ou hash.

## 3. Listagem — GET /api/feedbacks
O comportamento depende do perfil autenticado.

**Aluno:**

- Consultar exclusivamente os próprios feedbacks.
- Não incluir feedbacks arquivados.
- Não permitir que parâmetros de consulta alterem o `usuario_id` utilizado no filtro.
**Administrador:**

- Consultar feedbacks de todos os alunos.
- Por padrão, listar somente feedbacks não arquivados.
- Permitir consultar separadamente os arquivados usando o parâmetro `?arquivados=true`.
- Rejeitar valores inválidos para esse parâmetro.
- Não permitir que parâmetros enviados pelo cliente revelem dados protegidos.
A listagem deve apresentar, quando disponíveis:

- ID.
- Título.
- Descrição.
- Indicação de anonimato.
- Status.
- Data de criação.
- Categorias associadas.
- Informações do autor somente quando permitidas pela regra de anonimato.
Ordenar pelos feedbacks mais recentes primeiro.

## 4. Consulta individual — GET /api/feedbacks/:id

- Validar o ID.
- Aluno só pode consultar feedbacks próprios
```

- **Continuação/esclarecimento:** A consulta ao histórico pelo Copilot não recuperou o restante integral da mensagem. Foi necessário pedir esclarecimento ao usuário sobre a consulta individual. A resposta esclareceu, entre outros pontos, que alunos só consultam os próprios feedbacks não arquivados, administradores podem consultar qualquer feedback inclusive arquivados, e registros inexistentes ou inacessíveis ao aluno retornam 404. Essa resposta não é tratada como prova literal da continuação do prompt original; o texto original restante permanece não recuperado.
- **Prompts complementares:** A rodada complementar abaixo foi recuperada integralmente do histórico.
- **Arquivos criados na implementação inicial:** `backend/src/services/feedbackService.js`, `backend/src/controllers/feedbackController.js` e `backend/src/routes/feedbackRoutes.js`.
- **Arquivos modificados na implementação inicial:** `backend/src/app.js` e `backend/src/services/categoryService.js`. A ordenação numérica dos bloqueios de categoria foi alinhada para coordenar com a nova transação de criação de feedback.
- **Implementação inicial:** `POST /api/feedbacks` cria feedbacks somente para alunos, associa categorias e grava o evento inicial de status na mesma transação. As rotas GET exigem JWT e isolam o acesso por perfil. Administradores consultam ativos por padrão e podem consultar arquivados. Metadados do autor anônimo são ocultados em listagens e detalhes, inclusive de arquivados.
- **Validações da implementação inicial:** `node --check` passou nos cinco arquivos criados ou modificados. Testes de integração confirmaram criação identificada e anônima; validações de campos e categorias; rejeição de `usuario_id` e `status` enviados pelo cliente; status inicial, associações e histórico com ator nulo; rollback após falha injetada; isolamento de consulta por aluno; filtros administrativos; e ocultação de metadados anônimos. Também foi testada a corrida entre criação e desativação de categoria. Os dados temporários foram removidos.

### Prompt complementar — Ajustes após revisão técnica

- **Finalidade:** Limitar a descrição, impedir que alunos enviem o parâmetro `arquivados` e tornar transacional a atualização de categorias com bloqueio de linha.
- **Prompt integral utilizado:**

```text
**Etapa 3.4.1 — Ajustes após revisão técnica**

Faça somente os ajustes abaixo no backend do Feedback Campus. Antes de modificar, inspecione os arquivos envolvidos e preserve as funcionalidades já implementadas.

**1. Limite da descrição do feedback**

No arquivo `backend/src/services/feedbackService.js`:

- A descrição continua obrigatória e não pode conter somente espaços.
- Estabeleça o limite máximo de 5.000 caracteres.
- Considere a contagem de caracteres de forma consistente com a validação do título.
- Retorne HTTP 400 quando o limite for ultrapassado.
- Não altere o conteúdo da descrição além do necessário para a validação.
**2. Filtro de feedbacks arquivados**

No mesmo arquivo:

- Alunos não podem utilizar o parâmetro `arquivados`.
- Se um aluno enviar esse parâmetro, retorne HTTP 400 com mensagem clara.
- Administradores continuam podendo utilizar `arquivados=true` ou `arquivados=false`.
- Mantenha o comportamento padrão atual: alunos consultam somente seus feedbacks não arquivados; administradores consultam feedbacks não arquivados quando não informam o filtro.
**3. Atualização concorrente de categorias**

No arquivo `backend/src/services/categoryService.js`:

- Torne `updateCategory` atômica utilizando transação.
- Bloqueie a categoria com `SELECT ... FOR UPDATE` antes de atualizá-la.
- Preserve a validação de ID, nome e descrição.
- Preserve o tratamento de nome duplicado (HTTP 409).
- Faça commit em caso de sucesso e rollback em caso de falha.
- Sempre libere a conexão.
- Não permita atualizar uma categoria inexistente.
- Não altere a regra de desativação da última categoria ativa nem a estratégia de bloqueios já implementada.
**4. Testes obrigatórios**

Execute testes que cubram:

- Descrição vazia, válida e acima de 5.000 caracteres.
- Aluno enviando `arquivados=true` e `arquivados=false`.
- Administrador consultando ativos e arquivados.
- Atualização válida de categoria.
- Atualização de categoria inexistente.
- Nome duplicado.
- Rollback em caso de erro.
- Concorrência entre criação de feedback e desativação de categoria.
- Proteção contra desativação da última categoria ativa.
Use dados temporários e remova-os ao final. Verifique que não restaram registros de teste.

**Restrições**

- Modifique somente `feedbackService.js` e `categoryService.js`.
- Não altere frontend, schema, seed, `.env`, autenticação, rotas, controllers ou `PROMPTS.md`.
- Não invente resultados de testes.
- Não remova nem enfraqueça validações e proteções existentes.
Ao terminar, informe os arquivos efetivamente modificados, explique cada ajuste e apresente os resultados reais dos testes, incluindo eventuais falhas.
```

- **Arquivos modificados na rodada complementar:** `backend/src/services/feedbackService.js` e `backend/src/services/categoryService.js`.
- **Ajustes:** A descrição vazia continua inválida; o limite de 5.000 caracteres usa a mesma contagem por caracteres do título, sem alterar o texto armazenado. Alunos recebem 400 ao enviar `arquivados=true` ou `false`; filtros administrativos e padrão de listagem foram preservados. `updateCategory` agora inicia transação, bloqueia a categoria com `SELECT ... FOR UPDATE`, atualiza e faz commit; erros causam rollback e a conexão é liberada. Permanecem a validação de ID, nome e descrição, o 404 para categoria inexistente, o 409 para nome duplicado e a regra de proteção da última categoria ativa.
- **Testes da rodada complementar:** `node --check` passou nos dois arquivos. Descrição vazia retornou 400; 5.000 caracteres foram aceitos com HTTP 201; 5.001 foram rejeitados com 400. Alunos receberam 400 para `arquivados=true` e `false`; administradores consultaram ativos e arquivados. Atualização válida retornou 200, ID inexistente 404 e nome duplicado 409. Uma falha injetada na atualização retornou 500 genérico, executou rollback e liberação da conexão uma vez e não persistiu a alteração. A desativação da única categoria ativa retornou 409. A corrida entre criação e desativação produziu POST 201 / DELETE 409. A verificação final encontrou zero feedbacks, categorias e usuários temporários restantes.
- **Falhas iniciais dos verificadores auxiliares:** Uma comparação local do texto “Aluno anônimo” foi afetada pela codificação do console PowerShell; o comparador foi corrigido com escape Unicode e os testes de anonimato foram repetidos. Verificadores auxiliares de limpeza tiveram erro de destructuring; foram corrigidos/reexecutados e uma consulta SQL direta confirmou zero fixtures restantes. Essas falhas ocorreram nos scripts de teste/checagem, não foram falhas comprovadas da aplicação.
- **Revisão técnica posterior:** A revisão e aprovação dos arquivos foram informadas pelo usuário. A conferência considerou anonimato, transações, isolamento de acesso, filtros de arquivamento, validação de entradas, bloqueios/concorrência e preservação das regras de categorias.

## Etapa 3.4.2 — Atualização e arquivamento de feedbacks

- **Ferramenta utilizada:** Copilot SDK no VS Code.
- **Finalidade:** Implementar a edição parcial de feedbacks pelo aluno proprietário enquanto estiverem ativos e com status `recebido`, além do arquivamento lógico por alunos e administradores, preservando as regras de acesso e integridade existentes.
- **Prompt original:** Recuperado integralmente do histórico local desta sessão e reproduzido abaixo sem reconstruções.

```text
# Etapa 3.4.2 — Atualização e arquivamento de feedbacks
Implemente a atualização e o arquivamento lógico dos feedbacks no backend do projeto Feedback Campus.

## 1. Antes de implementar
Inspecione os arquivos existentes, especialmente:

- `src/services/feedbackService.js`
- `src/controllers/feedbackController.js`
- `src/routes/feedbackRoutes.js`
- `src/services/categoryService.js`
- `src/app.js`
- Middlewares de autenticação e autorização.
- `database/schema.sql`
Reutilize os padrões já existentes. Não reescreva funcionalidades que já estão implementadas e aprovadas.

## 2. Atualização de feedback
Implemente:

`PATCH /api/feedbacks/:id`

Regras:

- Somente o aluno proprietário pode editar o feedback.
- O feedback precisa estar ativo e com status `recebido`.
- Se estiver em `em_analise`, `respondido` ou `concluido`, a edição deve ser recusada com HTTP 409.
- Administradores não devem editar o conteúdo original dos relatos.
- O aluno pode atualizar parcialmente:

- `titulo`: obrigatório quando enviado, texto não vazio após trim, máximo de 160 caracteres.
- `descricao`: obrigatório quando enviado, texto não vazio após trim, máximo de 5000 caracteres.
- `anonimo`: boolean quando enviado.
- `categorias`: array de IDs quando enviado, contendo pelo menos uma categoria.
- Se `categorias` não for enviado, preservar os vínculos existentes.
- Se for enviado, substituir os vínculos anteriores pelos novos.
- Todas as categorias informadas precisam existir, estar ativas e não estar repetidas.
- Rejeitar campos não permitidos, como `usuario_id`, `status`, `perfil`, `criado_em`, `atualizado_em` e `arquivado_em`.
- Validar o ID conforme a estratégia já utilizada para BIGINT UNSIGNED.
- Não permitir edição de feedback arquivado.
- Não alterar o status nem criar registros artificiais no histórico de status durante uma simples edição.
A atualização do feedback e a substituição dos vínculos com categorias devem ocorrer em uma única transação. Se qualquer operação falhar, executar rollback para preservar os dados anteriores.

A implementação deve respeitar a estratégia de bloqueios já utilizada pelo `categoryService.js`, especialmente a ordem de bloqueio das categorias, para evitar condições de corrida com a desativação de categorias.

## 3. Arquivamento lógico
Implemente:

`DELETE /api/feedbacks/:id`

Regras:

- O aluno pode arquivar somente o próprio feedback quando ele estiver ativo e com status `recebido`.
- O administrador pode arquivar qualquer feedback ativo, independentemente do status.
- Não permitir que um aluno arquive feedback de outro usuário.
- Não permitir arquivamento duplicado.
- Feedback inexistente ou sem autorização deve seguir o padrão de resposta já adotado pelo projeto.
- Quando a regra de negócio impedir a operação por causa do status, retornar HTTP 409.
- O arquivamento deve atualizar `arquivado_em` com a data e hora atuais.
- Não apagar fisicamente registros.
- Não apagar categorias vinculadas, mensagens ou histórico.
- Não modificar o status do feedback.
- Não criar um registro artificial de mudança de status.
A operação deve ser atômica, verificando propriedade, situação e status dentro da operação de banco, evitando condições de corrida.

## 4. Segurança e consistência

- Todas as rotas devem exigir autenticação JWT.
- Não confiar em IDs ou perfis enviados pelo cliente.
- Utilizar `req.user` para identificar o usuário e seu perfil.
- Utilizar consultas SQL parametrizadas.
- Não utilizar `SELECT *` para retornar dados.
- Preservar a proteção de anonimato já implementada.
- Não retornar informações internas do autor de feedback anônimo.
- Reutilizar o tratamento centralizado de erros.
- Manter compatibilidade com MariaDB e com os serviços existentes.

## 5. Testes obrigatórios
Execute testes de integração e registre os resultados reais.

### Atualização

- Aluno atualiza o próprio feedback em `recebido`.
- Aluno tenta editar feedback de outro usuário.
- Aluno tenta editar feedback inexistente.
- Aluno tenta editar feedback arquivado.
- Aluno tenta editar feedback em `em_analise`.
- Aluno tenta editar feedback em `respondido`.
- Aluno tenta editar feedback em `concluido`.
- Atualização individual de título, descrição e anonimato.
- Substituição de categorias.
- Preservação de categorias quando o campo não é enviado.
- Categoria inexistente, inativa ou repetida.
- Array de categorias vazio.
- Título ou descrição vazios e acima dos limites.
- Tentativa de enviar campos proibidos.
- Rollback quando uma operação da transação falhar.
- Verificar que o status e o histórico permanecem inalterados.

### Arquivamento

- Aluno arquiva o próprio feedback em `recebido`.
- Aluno tenta arquivar feedback de outro usuário.
- Aluno tenta arquivar feedback em outro status.
- Administrador arquiva feedback em diferentes status.
- Tentativa de arquivar feedback inexistente.
- Tentativa de arquivar feedback já arquivado.
- Verificar preenchimento de `arquivado_em`.
- Verificar preservação de mensagens, categorias e histórico.

### Segurança e integridade

- Requisição sem token.
- Token inválido.
- Verificação das permissões de aluno e administrador.
- Testar condições de concorrência relevantes.
- Confirmar que os testes removem todos os registros temporários criados.
Execute `node --check` nos arquivos criados ou modificados.

## 6. Limites desta etapa

- Trabalhar exclusivamente no backend.
- Não modificar o frontend.
- Não alterar `schema.sql` nem `seed.js`.
- Não modificar o arquivo `.env` real.
- Não instalar dependências sem necessidade justificada.
- Não implementar mudança de status ou mensagens nesta etapa.
- Não modificar `PROMPTS.md` nesta rodada.
- Não enfraquecer autenticação, autorização ou proteção de anonimato.

## 7. Relatório final
Ao terminar, informe:

1. Arquivos criados e modificados.
2. Endpoints implementados.
3. Regras de negócio aplicadas.
4. Testes executados e resultados reais.
5. Eventuais limitações ou testes não realizados.
6. Confirmação de que as funcionalidades anteriores foram preservadas.
Não declare testes como aprovados se não tiverem sido executados com sucesso.
```

- **Arquivos modificados:** `backend/src/services/feedbackService.js`, `backend/src/controllers/feedbackController.js` e `backend/src/routes/feedbackRoutes.js`.
- **Funcionalidades implementadas:** `PATCH /api/feedbacks/:id` permite edição parcial apenas pelo aluno proprietário enquanto o feedback estiver ativo e com status `recebido`. Os campos são validados, campos de controle são recusados e a substituição de categorias ocorre transacionalmente, respeitando a ordem de bloqueios já usada para coordenar com a desativação de categorias. `DELETE /api/feedbacks/:id` realiza arquivamento lógico pelo aluno proprietário em `recebido` ou pelo administrador em qualquer status, desde que ativo. O arquivamento e a edição não alteram status nem histórico; o arquivamento preserva mensagens e categorias. As rotas exigem autenticação, respeitam autorização por perfil e preservam a proteção de anonimato.
- **Verificação sintática:** `node --check` passou nos três arquivos modificados.
- **Testes de integração:** Foram aprovadas 69 verificações, cobrindo autorização, validação de campos e IDs, estados permitidos e recusados, categorias inválidas/inativas/repetidas, substituição e preservação de vínculos, arquivamento por aluno e administrador, timestamp e preservação de status, mensagens, categorias e histórico. A edição deixou status e histórico inalterados.
- **Rollback e conexão:** Uma falha foi injetada durante a substituição dos vínculos. A requisição retornou HTTP 500 genérico; o rollback preservou os dados anteriores, a conexão foi liberada e o histórico permaneceu inalterado.
- **Concorrência:** O teste concorrente entre atualização de categorias e desativação de categoria passou: o PATCH retornou HTTP 200 e o estado final manteve somente a categoria selecionada. O harness aceitou HTTP 200 ou 409 para a desativação, mas não registrou qual desses dois códigos ocorreu nessa execução.
- **Configuração do teste:** A primeira tentativa de integração foi interrompida porque `JWT_SECRET` não estava disponível no processo. A suíte foi repetida com um segredo temporário apenas no processo; nenhum `.env` foi alterado.
- **Limpeza:** A verificação confirmou zero feedbacks, categorias e usuários temporários restantes. O harness temporário foi removido.
- **Revisão técnica:** A afirmação anterior de que os três arquivos foram “revisados pelo ChatGPT e aprovados” não é confirmada pelo histórico disponível. Não se atribui essa revisão a uma ferramenta nem se registra a aprovação como fato.

## Etapa 3.4.3 — Alteração de status e registro do histórico

- **Ferramenta utilizada:** Copilot SDK no VS Code.
- **Finalidade:** Implementar a alteração de status por administradores, validar as transições permitidas e registrar cada mudança no histórico de status dentro da mesma transação.
- **Prompt original:** Recuperado integralmente do histórico local desta sessão e reproduzido abaixo sem alterações.

```text
# Etapa 3.4.3 — Alteração de status e registro do histórico
Implemente exclusivamente a alteração de status dos feedbacks no backend do projeto Feedback Campus.

## 1. Antes de implementar
Inspecione os arquivos existentes, especialmente:

- `src/services/feedbackService.js`
- `src/controllers/feedbackController.js`
- `src/routes/feedbackRoutes.js`
- `src/services/categoryService.js`
- `src/middlewares/authenticateToken.js`
- `src/middlewares/authorizeRole.js`
- `src/app.js`
- `database/schema.sql`
Reutilize a arquitetura, os padrões de validação, o tratamento de erros e as transações existentes. Não reescreva funcionalidades já implementadas.

## 2. Endpoint
Implemente:

`PATCH /api/feedbacks/:id/status`

O corpo deve aceitar:

- `status`: obrigatório, contendo o novo status.
- `observacao`: opcional, texto com limite máximo de 255 caracteres, conforme o campo existente no banco.
Não aceitar outros campos no corpo da requisição.

## 3. Autorização

- Somente administradores autenticados podem alterar o status.
- Alunos devem receber HTTP 403.
- Requisições sem token ou com token inválido devem seguir o comportamento de autenticação já existente.
- Identifique o administrador exclusivamente por `req.user`.
- Nunca confie em `usuario_id`, `perfil` ou outros dados de autoria enviados pelo cliente.

## 4. Transições permitidas
Implemente exatamente estas transições:

- `recebido` → `em_analise`
- `em_analise` → `respondido`
- `respondido` → `concluido`
- `concluido` → `em_analise` (reabertura)
Não permitir:

- Repetir o mesmo status.
- Pular etapas.
- Voltar para status anteriores fora da regra de reabertura.
- Utilizar valores de status inexistentes.
Retorne HTTP 409 para transições não permitidas.

## 5. Regras de integridade

- Validar o ID do feedback conforme o padrão existente para `BIGINT UNSIGNED`.
- Não permitir alteração de status de feedback inexistente.
- Não permitir alteração de status de feedback arquivado.
- Não alterar título, descrição, anonimato, categorias ou data de arquivamento.
- A alteração deve atualizar `feedbacks.status` e `feedbacks.atualizado_em`.
- Registrar no `historico_status`:

- `feedback_id`
- `usuario_id` do administrador autenticado
- `status_anterior`
- `status_novo`
- `observacao`, quando fornecida
- data e hora geradas pelo banco.
- A atualização do feedback e a inserção do histórico devem ocorrer na mesma transação.
- Se qualquer operação falhar, executar rollback.
- Evitar condições de corrida utilizando bloqueio adequado da linha do feedback (`SELECT ... FOR UPDATE`) antes de validar a transição.
- Sempre liberar a conexão ao final.

## 6. Segurança e respostas

- Utilizar consultas SQL parametrizadas.
- Não utilizar `SELECT *`.
- Preservar a proteção de anonimato nas respostas administrativas.
- Não retornar dados sensíveis do usuário.
- Não modificar a regra de criação do histórico inicial.
- Não alterar o comportamento de mensagens, que não devem modificar status automaticamente.
- Reutilizar o tratamento centralizado de erros.
- Manter compatibilidade com MariaDB.

## 7. Testes obrigatórios
Execute testes de integração cobrindo:

### Autorização

- Requisição sem token.
- Token inválido.
- Aluno tentando alterar status.
- Administrador alterando status.

### Transições

- `recebido` → `em_analise`.
- `em_analise` → `respondido`.
- `respondido` → `concluido`.
- `concluido` → `em_analise`.
- Tentativa de repetir o status atual.
- Tentativa de pular etapas.
- Tentativa de voltar para status não permitido.
- Status inexistente ou inválido.

### Integridade

- Feedback inexistente.
- Feedback arquivado.
- Observação ausente.
- Observação válida.
- Observação acima de 255 caracteres.
- Campos adicionais não permitidos.
- Verificar atualização de `atualizado_em`.
- Verificar registro correto de status anterior, novo status e administrador responsável.
- Verificar que cada alteração gera exatamente um registro de histórico.
- Injetar falha na inserção do histórico e confirmar rollback da atualização do feedback.
- Confirmar que nenhuma alteração indevida ocorre em título, descrição, anonimato ou categorias.
- Testar requisições concorrentes de alteração de status.
- Confirmar limpeza de todos os registros temporários.
Execute também `node --check` nos arquivos JavaScript criados ou modificados.

## 8. Limites desta etapa

- Trabalhar exclusivamente em `backend/`.
- Não modificar frontend.
- Não alterar `schema.sql` nem `seed.js`.
- Não modificar `.env` real.
- Não instalar dependências sem necessidade justificada.
- Não implementar mensagens nesta etapa.
- Não alterar `PROMPTS.md` nesta rodada.
- Não modificar funcionalidades anteriores, salvo necessidade técnica justificada e informada.
- Não enfraquecer autenticação, autorização ou anonimato.

## 9. Relatório final
Ao terminar, informe:

1. Arquivos criados e modificados.
2. Endpoint implementado.
3. Regras de transição aplicadas.
4. Como funciona a transação e o bloqueio.
5. Testes efetivamente executados e seus resultados.
6. Testes não realizados ou limitações.
7. Confirmação de que as funcionalidades anteriores foram preservadas.
Não declare testes como aprovados se não tiverem sido executados com sucesso.
```

- **Arquivos modificados na implementação:** `backend/src/services/feedbackService.js`, `backend/src/controllers/feedbackController.js` e `backend/src/routes/feedbackRoutes.js`.
- **Endpoint e autorização:** `PATCH /api/feedbacks/:id/status`, restrito a administradores autenticados. Requisições de alunos retornam 403; a ausência de token e token inválido seguem o middleware existente.
- **Transições implementadas:** `recebido` → `em_analise`; `em_analise` → `respondido`; `respondido` → `concluido`; `concluido` → `em_analise`. Transições inválidas retornam 409. Feedbacks arquivados também são recusados com 409.
- **Validações e segurança:** São aceitos somente `status` e `observacao`; status desconhecido e corpo com campos extras são rejeitados. A observação é opcional e limitada a 255 caracteres. O administrador responsável é obtido exclusivamente de `req.user`; a resposta não expõe dados de autoria ou do usuário.
- **Transação e concorrência:** A linha do feedback é bloqueada com `SELECT ... FOR UPDATE` antes da validação da transição. A atualização de `feedbacks.status` e `atualizado_em`, bem como a inserção do registro correspondente em `historico_status`, ocorre na mesma transação. Falhas executam rollback e a conexão é liberada. As datas são geradas pelo banco.
- **Arquivos e escopo:** Foram modificados somente os três arquivos listados acima. Não houve alteração de schema, seed, frontend ou `.env` real durante a implementação. `PROMPTS.md` também não foi alterado durante aquela etapa; este registro é acrescentado nesta atualização.
- **Verificação sintática:** `node --check` passou nos três arquivos modificados.
- **Testes de integração:** Foram aprovadas 54 verificações, incluindo autorização, validação, as quatro transições, rejeição de status inválido e transições não permitidas, feedback arquivado, observação ausente/válida/acima do limite, atribuição do administrador no histórico, exatamente um registro por alteração e preservação de título, descrição, anonimato, categorias e mensagens.
- **Falha injetada:** A falha na inserção do histórico retornou HTTP 500 genérico. O rollback foi confirmado, o status e timestamp anteriores foram preservados e a conexão foi liberada.
- **Concorrência:** Duas tentativas concorrentes para a mesma transição resultaram em uma resposta HTTP 200 e outra HTTP 409, com apenas um novo registro no histórico.
- **Limpeza:** A verificação confirmou zero feedbacks, categorias e usuários temporários restantes. O harness de integração temporário foi removido.

## Etapa 3.5 — Sistema de mensagens entre alunos e administração

- **Ferramenta utilizada:** Copilot SDK no VS Code.
- **Finalidade:** Implementar a consulta do histórico e o envio de mensagens vinculadas a feedbacks, com autorização por perfil e propriedade, proteção do anonimato e preservação das mensagens após arquivamento.
- **Prompt original:** Recuperado integralmente do histórico local desta conversa e reproduzido abaixo sem resumir ou completar.

```text
# Etapa 3.5 — Sistema de mensagens entre alunos e administração
Implemente exclusivamente o sistema de mensagens do projeto Feedback Campus no backend.

## 1. Antes de implementar
Inspecione os arquivos existentes:

- `src/services/feedbackService.js`
- `src/controllers/feedbackController.js`
- `src/routes/feedbackRoutes.js`
- `src/services/categoryService.js`
- `src/middlewares/authenticateToken.js`
- `src/middlewares/authorizeRole.js`
- `src/app.js`
- `database/schema.sql`
Inspecione também a estrutura da tabela `mensagens`.

Reutilize os padrões existentes de validação, autorização, consultas parametrizadas e tratamento de erros.

Não reescreva funcionalidades anteriores.

## 2. Endpoints
Implemente:

- `GET /api/feedbacks/:id/mensagens`
- `POST /api/feedbacks/:id/mensagens`
O GET deve retornar o histórico de mensagens do feedback.

O POST deve cadastrar uma nova mensagem.

## 3. Autorização e acesso
Todos os endpoints exigem autenticação.

### Aluno

- Pode consultar mensagens somente dos próprios feedbacks.
- Pode enviar mensagens somente nos próprios feedbacks ativos.
- Não pode consultar mensagens de feedbacks de outros alunos.
- Não pode enviar mensagens em feedbacks arquivados.

### Administrador

- Pode consultar mensagens de qualquer feedback, inclusive arquivado.
- Pode enviar mensagens em qualquer feedback ativo.
- Não pode enviar mensagens em feedbacks arquivados.
Feedback inexistente ou não pertencente ao aluno deve seguir o padrão de resposta já adotado pelo projeto, sem revelar informações de outros usuários.

Feedback arquivado pode ser consultado, mas não pode receber novas mensagens.

## 4. Cadastro de mensagens
O corpo da requisição POST deve aceitar exclusivamente:

- `conteudo`: texto obrigatório, não vazio, com limite máximo de 5000 caracteres.
Regras:

- Remover espaços externos para validar se o conteúdo está vazio, mas preservar o texto original enviado.
- Rejeitar conteúdo acima de 5000 caracteres.
- Rejeitar campos adicionais, como `autor_usuario_id`, `usuario_id` ou `perfil`.
- Identificar o autor exclusivamente por `req.user`.
- Utilizar o ID do feedback da rota.
- Utilizar consultas SQL parametrizadas.
- Não aceitar alteração de mensagens já cadastradas.
A inserção deve utilizar a tabela `mensagens` existente, preenchendo:

- `feedback_id`
- `autor_usuario_id`
- `conteudo`
A data deve ser gerada pelo banco conforme a estrutura existente.

Não modificar o status do feedback ao cadastrar uma mensagem.

## 5. Proteção de anonimato
A apresentação das mensagens deve respeitar o anonimato do feedback.

### Visão do administrador

- Mensagens enviadas pelo aluno em feedback anônimo devem apresentar o autor como `Aluno anônimo`.
- Não retornar ID, nome, e-mail ou qualquer metadado que permita identificar o aluno.
- Mensagens enviadas por administradores devem apresentar o autor como `Administração`.
- Não retornar dados pessoais do administrador.

### Visão do aluno

- Mensagens enviadas por administradores devem apresentar o autor como `Administração`.
- Mensagens enviadas pelo próprio aluno devem apresentar o autor como `Você`.
- Não expor informações pessoais dos administradores.
O anonimato protege os metadados da resposta da API, não impede que o próprio conteúdo de uma mensagem revele a identidade de quem escreveu.

## 6. Histórico e ordenação

- Retornar todas as mensagens do feedback, sem apagar ou substituir mensagens anteriores.
- Ordenar cronologicamente, da mais antiga para a mais recente.
- Utilizar um critério secundário estável, como o ID da mensagem, para mensagens com o mesmo horário.
- Preservar mensagens mesmo quando o feedback for arquivado.
- Não implementar edição ou exclusão de mensagens nesta etapa.

## 7. Organização
Criar, conforme os padrões existentes:

- `src/services/messageService.js`
- `src/controllers/messageController.js`
Adicionar as rotas necessárias em `feedbackRoutes.js`.

Modificar `app.js` somente se houver necessidade técnica justificada.

Não criar uma nova tabela: a tabela `mensagens` já existe no schema.

## 8. Testes obrigatórios
Executar testes de integração cobrindo:

### Autorização

- Requisição sem token.
- Token inválido.
- Aluno consultando o próprio feedback.
- Aluno tentando consultar feedback de outro aluno.
- Administrador consultando feedback de qualquer aluno.

### Envio

- Aluno enviando mensagem em feedback próprio ativo.
- Administrador enviando mensagem em feedback ativo.
- Aluno tentando enviar em feedback de outro aluno.
- Aluno tentando enviar em feedback arquivado.
- Administrador tentando enviar em feedback arquivado.
- Conteúdo ausente ou vazio.
- Conteúdo acima de 5000 caracteres.
- Campos adicionais não permitidos.
- Tentativa de forjar o autor pelo corpo da requisição.

### Anonimato

- Mensagem de aluno em feedback anônimo vista pelo administrador.
- Confirmar ausência de ID, nome e e-mail do aluno anônimo.
- Mensagem de aluno em feedback identificado.
- Mensagem administrativa vista pelo aluno como `Administração`.
- Mensagem do próprio aluno vista como `Você`.
- Confirmar ausência de dados pessoais dos administradores.

### Histórico e integridade

- Recuperação de todas as mensagens.
- Ordenação cronológica.
- Persistência de mensagens anteriores após novos envios.
- Consulta de mensagens de feedback arquivado.
- Confirmação de que o envio de mensagem não modifica o status.
- Confirmação de que o envio não altera título, descrição, categorias ou anonimato.
- Confirmação de que mensagens não são apagadas ao arquivar feedback.
- Testar envio concorrente de mensagens.
- Confirmar limpeza dos registros temporários.
Executar também `node --check` nos arquivos JavaScript criados ou modificados.

## 9. Limites desta etapa

- Trabalhar exclusivamente em `backend/`.
- Não modificar frontend.
- Não alterar `schema.sql` nem `seed.js`.
- Não modificar `.env` real.
- Não instalar dependências sem necessidade justificada.
- Não alterar as regras de transição de status.
- Não alterar autenticação, autorização ou regras de anonimato já existentes.
- Não alterar `PROMPTS.md` nesta rodada.
- Não implementar edição ou exclusão de mensagens.

## 10. Relatório final
Ao terminar, informe:

1. Arquivos criados e modificados.
2. Endpoints implementados.
3. Regras de acesso aplicadas.
4. Como funciona a proteção de anonimato.
5. Testes efetivamente executados e resultados.
6. Testes não realizados ou limitações.
7. Confirmação de que as funcionalidades anteriores foram preservadas.
Não declare testes como aprovados se não tiverem sido executados com sucesso.
```

- **Arquivos criados:** `backend/src/services/messageService.js` e `backend/src/controllers/messageController.js`.
- **Arquivo modificado:** `backend/src/routes/feedbackRoutes.js`. Não foi alterado `backend/src/app.js`, pois ele já montava as rotas de feedback.
- **Endpoints:** `GET /api/feedbacks/:id/mensagens` retorna as mensagens do feedback em ordem cronológica crescente, com desempate por ID. `POST /api/feedbacks/:id/mensagens` insere uma mensagem e não oferece edição ou exclusão.
- **Acesso e validação:** Todas as rotas exigem autenticação. Alunos consultam e enviam mensagens somente nos próprios feedbacks; administradores podem consultar qualquer feedback, inclusive arquivado, e enviar mensagens em feedbacks ativos. Feedbacks arquivados permanecem consultáveis, mas não aceitam novas mensagens. O conteúdo é obrigatório, tem limite de 5.000 caracteres, preserva o texto original e rejeita campos adicionais. O autor é obtido exclusivamente do usuário autenticado.
- **Anonimato:** Para administradores, mensagens de aluno em feedback anônimo são apresentadas como `Aluno anônimo`; em feedback identificado, é apresentado o nome do aluno. Mensagens administrativas aparecem como `Administração`, sem dados pessoais do administrador. Para alunos, as próprias mensagens aparecem como `Você` e as mensagens administrativas como `Administração`. Não são expostos IDs de remetentes, e-mails ou outros metadados pessoais dos autores; o conteúdo escrito ainda pode revelar a identidade de quem o escreveu.
- **Integridade:** O envio de mensagens não altera status, histórico de status nem os demais dados do feedback. Mensagens anteriores são preservadas após novos envios e após o arquivamento. O POST bloqueia a linha do feedback com `SELECT ... FOR UPDATE`, verificando a situação antes da inserção para coordenar concorrência com o arquivamento.
- **Testes — primeira execução:** O harness temporário falhou numa asserção de ordem: esperava a resposta administrativa numa leitura feita antes de essa resposta ter sido enviada. A execução informou limpeza dos dados temporários.
- **Testes — execução corrigida:** Após corrigir a ordem da verificação e incluir o caso de conteúdo com exatamente 5.000 caracteres, passaram 46 verificações de integração. `node --check` passou em `messageService.js`, `messageController.js` e `feedbackRoutes.js`. Dois envios concorrentes foram aceitos. A limpeza final confirmou zero feedbacks, categorias e usuários temporários.
- **Arquivo temporário de testes:** `.stage35-integration.js` foi removido após a execução; os testes não foram mantidos como testes automatizados permanentes.
- **Revisão manual posterior:** Foram revisados `messageService.js`, `messageController.js`, `feedbackRoutes.js`, `app.js` e `feedbackService.js`. A revisão confirmou autorização por perfil e propriedade, proteção das rotas, uso do middleware global de erros, compatibilidade com Express 5.3.0, coordenação concorrente entre envio e arquivamento pelo bloqueio da mesma linha do feedback e preservação do status e do histórico.
- **Limitações e decisões:** O anonimato protege metadados da resposta da API, mas não impede que o conteúdo escrito revele a identidade do autor. Não há edição ou exclusão de mensagens nem mudança automática de status ao enviar uma mensagem. A tabela `mensagens` já existia, portanto não houve alteração no schema. O frontend não foi alterado.
- **Escopo da implementação:** Não foram alterados schema, seed, frontend, `.env` real ou `PROMPTS.md` durante a implementação. Este registro é a única alteração em `PROMPTS.md`.

## Etapa 3.6 — Diagnóstico integrado do backend

- **Ferramenta utilizada:** Copilot SDK no VS Code.
- **Finalidade:** Realizar uma auditoria integrada e somente de leitura do backend do Feedback Campus, sem modificar código, configurações ou banco de dados.
- **Escopo analisado:** Arquivos JavaScript de `backend/src/` e `backend/database/`, `schema.sql`, `seed.js`, `package.json`, `package-lock.json` e `.env.example`. O `.env` real não foi aberto.
- **Prompt original da auditoria:** Não reproduzido nesta seção porque o texto integral original não foi recuperado literalmente. O relatório da auditoria não é apresentado como se fosse o prompt.
- **Verificações executadas:**
  - `node --check` passou nos 18 arquivos JavaScript.
  - `npm ls` não apontou dependências ausentes ou inválidas.
  - Ambiente verificado: Node.js 22.16.0 e npm 10.9.2.
  - `npm run` listou somente os scripts `start` e `db:seed`; não há script de build.
  - Não foram encontrados testes permanentes próprios no backend.
  - O servidor iniciou, conectou ao MariaDB e `GET /api/health` respondeu HTTP 200 com `{"status":"ok"}`.
  - O seed não foi executado e nenhum dado foi alterado.
- **Achados registrados:** Não foi identificado endpoint para consultar o histórico de status; o gerenciamento administrativo de usuários está incompleto; CORS não está configurado; o logout por JWT não revoga tokens no servidor; a configuração não valida a força mínima do segredo JWT; há divergência entre o limite de `observacao` no banco (500 caracteres) e na API (255); o tratamento de IDs `BIGINT` pode apresentar risco de precisão; e não há rate limiting nem paginação.
- **Avaliação técnica:** Nenhum problema crítico foi identificado. A organização em camadas, autenticação, autorização, consultas parametrizadas, transações, integridade referencial e proteção de anonimato foram consideradas coerentes na revisão.
- **Pendências para etapas posteriores:** Implementar consulta do histórico de status; completar o gerenciamento de usuários para atender ao requisito de três CRUDs; verificar a necessidade de CORS considerando a configuração do frontend; revisar a validação do segredo JWT e o tratamento de IDs; e alinhar o limite de `observacao`.
- **Limitações:** Não foi executada uma suíte automatizada permanente porque ela não existe no backend. Os testes temporários das etapas anteriores não foram recriados.
- **Escopo da auditoria:** Nenhum código, configuração ou dado do banco foi alterado. O `.env` real não foi aberto. Este registro acrescenta somente a documentação da conclusão da auditoria.

## Etapa 3.7.1 — Consulta do histórico de alterações de status dos feedbacks

- **Ferramenta utilizada:** Copilot SDK no VS Code.
- **Finalidade:** Implementar a consulta do histórico de alterações de status dos feedbacks.
- **Prompt original:** Recuperado integralmente da mensagem original desta sessão e reproduzido abaixo.

```text
# Etapa 3.7.1 — Consulta do histórico de status
Implemente no backend do Feedback Campus um endpoint para consultar o histórico de alterações de status de um feedback.

## 1. Antes de implementar
Leia os arquivos existentes:

- `backend/src/services/feedbackService.js`
- `backend/src/controllers/feedbackController.js`
- `backend/src/routes/feedbackRoutes.js`
- `backend/src/middlewares/authenticateToken.js`
- `backend/database/schema.sql`
Reutilize os padrões e as convenções já existentes. Não crie estruturas desnecessárias.

## 2. Endpoint
Criar:

`GET /api/feedbacks/:id/historico`

O endpoint deve exigir autenticação e aceitar os perfis `aluno` e `administrador`.

## 3. Regras de autorização

- Aluno só pode consultar o histórico dos próprios feedbacks.
- Administrador pode consultar o histórico de qualquer feedback.
- Respeitar a mesma regra de identificação e validação de IDs já utilizada nos serviços de feedback.
- Feedback inexistente deve retornar HTTP 404.
- Usuário sem autenticação deve receber HTTP 401.
- Não permitir que o cliente informe ou altere o usuário responsável pela consulta.

## 4. Dados retornados
Consultar a tabela `historico_status` e retornar, quando disponíveis:

- ID do registro de histórico;
- status anterior;
- status novo;
- observação;
- data de criação;
- identificação de quem realizou a alteração.
Para o registro inicial, cujo `usuario_id` é NULL, identificar o responsável como `Sistema`.

Para alterações feitas por administradores, retornar uma identificação adequada, sem expor informações desnecessárias, como e-mail ou senha.

## 5. Anonimato
Respeitar as regras já implementadas:

- O histórico de um feedback anônimo não deve expor dados pessoais do aluno autor.
- O administrador pode consultar o histórico, mas não deve receber informações pessoais do autor do feedback anônimo por meio dessa resposta.
- A identificação do administrador responsável por uma mudança de status pode ser apresentada como `Administração`, sem expor dados pessoais.

## 6. Ordenação e banco de dados

- Ordenar do registro mais antigo para o mais recente.
- Usar `criado_em ASC` e um critério estável de desempate, como `id ASC`.
- Utilizar consultas SQL parametrizadas.
- Não modificar o schema, seed ou dados existentes.
- Não criar novas tabelas.
- Não utilizar `SELECT *`.

## 7. Resposta e erros
Manter o padrão JSON e o tratamento de erros já adotados pelo projeto.

Verificar:

- ID inválido;
- feedback inexistente;
- aluno tentando acessar histórico de outro aluno;
- administrador consultando histórico;
- feedback anônimo;
- histórico sem alterações além do registro inicial;
- ausência de autenticação.

## 8. Restrições

- Não implementar frontend.
- Não alterar o `.env` real.
- Não alterar schema ou seed.
- Não modificar funcionalidades existentes sem necessidade.
- Não atualizar `PROMPTS.md` nesta etapa.
- Não criar testes temporários sem removê-los ao final.
- Não declarar testes aprovados sem executá-los.

## 9. Relatório final
Ao concluir, informe:

1. Arquivos criados ou modificados.
2. Como o endpoint funciona.
3. Exemplo da resposta JSON.
4. Testes executados e resultados reais.
5. Como foi preservado o anonimato.
6. Confirmação de que schema, seed, frontend e `.env` real não foram alterados.
Implemente somente essa funcionalidade.
```

- **Arquivos modificados:** `backend/src/services/feedbackService.js`, `backend/src/controllers/feedbackController.js` e `backend/src/routes/feedbackRoutes.js`.
- **Endpoint:** `GET /api/feedbacks/:id/historico`.
- **Acesso e validação:** A rota exige autenticação e permite os perfis aluno e administrador. O aluno consulta somente o próprio feedback; o administrador pode consultar qualquer feedback. ID inválido retorna 400; feedback inexistente ou de outro aluno retorna 404.
- **Resposta e privacidade:** Cada item retorna ID do histórico, status anterior e novo, observação, data de criação e responsável identificado como `Sistema`, `Administração` ou `Aluno`. A resposta não expõe dados pessoais do autor, e-mail, senha ou ID do usuário responsável.
- **Ordenação e segurança:** Os registros são ordenados por `criado_em ASC, id ASC`. A validação do ID conserva a precisão de `BIGINT UNSIGNED`; as consultas são parametrizadas e a projeção não inclui dados pessoais do autor.
- **Testes de integração:** A primeira tentativa que chegou à autenticação falhou porque `JWT_SECRET` não estava configurada no processo. A tentativa seguinte usou um segredo aleatório somente no ambiente do processo. Uma comparação de texto falhou devido à codificação do console; após corrigir a comparação com escapes Unicode, a execução final passou oito grupos de verificações:
  - Sem autenticação: HTTP 401.
  - ID inválido: HTTP 400.
  - Feedback inexistente: HTTP 404.
  - Aluno proprietário consulta o histórico.
  - Aluno não proprietário recebe HTTP 404.
  - Administrador consulta o histórico.
  - O evento inicial é identificado como `Sistema`.
  - O anonimato não expõe dados pessoais.
- **Verificações adicionais:** `node --check` passou nos três arquivos modificados. Os registros temporários de teste foram removidos.
- **Revisão manual:** Os três arquivos foram revisados e aprovados. A ordem das rotas foi verificada, assim como a compatibilidade dos handlers assíncronos com Express 5.3.0 e o tratamento global de erros.
- **Escopo:** Não foram alterados schema, seed, frontend ou `.env` real. Os testes foram executados sem criar arquivos permanentes; nenhuma outra funcionalidade foi modificada.

## Etapa 3.9 — CRUD administrativo de usuários

- **Ferramenta utilizada:** Copilot SDK no VS Code.
- **Objetivo:** Completar o terceiro CRUD exigido pela disciplina, utilizando a entidade `usuarios`.
- **Prompt original:** Recuperado integralmente do histórico local desta sessão e reproduzido abaixo.

```text
Implemente o CRUD administrativo de usuários do Feedback Campus, com base na inspeção anterior.

Antes de alterar, confira novamente os arquivos envolvidos e respeite os padrões existentes do projeto.

**Rotas a implementar em **`/api/users`**:**

- GET `/` — listar usuários.
- GET `/:id` — consultar usuário.
- POST `/` — cadastrar aluno.
- PATCH `/:id` — atualizar nome, e-mail e situação.
- DELETE `/:id` — desativar logicamente.
**Arquivos:**

Criar:

- `backend/src/controllers/userController.js`
- `backend/src/routes/userRoutes.js`
Modificar:

- `backend/src/services/authService.js`
- `backend/src/app.js`
Não crie outro serviço se for possível manter a organização atual sem duplicar código.

**Regras obrigatórias:**

1. Todas as rotas administrativas exigem `authenticateToken` e `authorizeRole('administrador')`.
2. O cadastro administrativo cria exclusivamente alunos ativos. Aceita apenas nome, email e senha. Usa bcrypt com o mesmo padrão atual.
3. O cadastro público e o login existentes devem continuar funcionando sem alterações de comportamento.
4. Listagem e consulta incluem usuários ativos e inativos, mas retornam somente `id`, `nome`, `email`, `perfil`, `ativo`, `criado_em` e `atualizado_em`.
5. Atualização aceita somente `nome`, `email` e `ativo`. Rejeite campos desconhecidos, principalmente `perfil` e `senha_hash`.
6. E-mail duplicado deve retornar HTTP 409.
7. DELETE e `PATCH` com `ativo: false` fazem desativação lógica, nunca exclusão física.
8. Impedir que o administrador desative a própria conta.
9. Impedir a desativação da última conta administrativa ativa.
10. Preservar as relações e os registros de feedbacks, mensagens e histórico.
11. Validar IDs `BIGINT UNSIGNED` sem converter para `Number` quando isso puder causar perda de precisão.
12. Usar SQL parametrizado e tratamento de erros compatível com o projeto.
13. Não retornar senhas ou hashes.
14. Não adicionar paginação, rate limiting, revogação de JWT ou funcionalidades extras.
**Integridade:**
A proteção contra desativação da última conta administrativa deve ser feita com transação e bloqueios adequados, evitando que duas requisições simultâneas desativem as últimas contas administrativas. Não faça uma simples consulta seguida de atualização fora de transação.

**Testes:**
Execute verificações para:

- listagem e consulta por administrador;
- bloqueio de aluno nas rotas administrativas;
- cadastro de aluno;
- rejeição de tentativa de criar administrador;
- e-mail duplicado;
- atualização de nome, e-mail e situação;
- rejeição de campos extras;
- desativação lógica;
- proteção contra auto-desativação;
- proteção contra desativar o último administrador;
- preservação dos registros relacionados;
- IDs inválidos e usuários inexistentes;
- ausência de `senha_hash` nas respostas;
- funcionamento preservado do cadastro público, login e `/me`.
Use somente dados temporários nos testes e limpe-os ao final, sem apagar dados reais.

Não altere frontend, schema, seed, `.env` real, `.env.example` ou `PROMPTS.md`.

Ao terminar, informe:

- arquivos criados e modificados;
- rotas implementadas;
- testes executados e resultados reais;
- eventuais falhas;
- confirmação de que dados reais e arquivos protegidos não foram alterados.
Não afirme que um teste passou se ele não foi executado.
```

- **Arquivos criados:** `backend/src/controllers/userController.js` e `backend/src/routes/userRoutes.js`.
- **Arquivos modificados:** `backend/src/services/authService.js` e `backend/src/app.js`.
- **Rotas implementadas:** `GET /api/users`, `GET /api/users/:id`, `POST /api/users`, `PATCH /api/users/:id` e `DELETE /api/users/:id`. Todas exigem autenticação e perfil administrador.
- **Regras implementadas:** O cadastro administrativo cria somente alunos ativos; o cadastro público continua fixando o perfil aluno. Atualizações aceitam apenas nome, e-mail e situação. Campos extras são recusados, duplicidade de e-mail retorna 409, e as respostas não incluem senha ou hash. Os IDs são validados para `BIGINT UNSIGNED` sem perda de precisão. A desativação é lógica, preserva registros relacionados e bloqueia a auto-desativação e a desativação da última conta administrativa ativa.
- **Testes executados:** `node --check` passou nos 20 arquivos JavaScript; `npm ls` não encontrou dependências ausentes ou inválidas. Testes HTTP com dados temporários cobriram listagem, consulta, cadastro, atualização, desativação e autorização; rejeição de tentativa de criar administrador; cadastro público, login e `/me`; e-mail duplicado; rejeição de campos extras; auto-desativação; bloqueio de autenticação para usuário inativo; consulta/listagem de usuários inativos; e preservação de feedbacks, mensagens e histórico após desativação. Os registros temporários foram removidos.
- **Proteção da última conta administrativa:** O teste concorrente foi realizado com pool simulado: uma operação foi confirmada e a concorrente recusada com HTTP 409, com transação, rollback e liberação da conexão verificados. Não foi realizado teste concorrente real no MariaDB.
- **Verificação adicional:** `PATCH ativo: false` foi testado; o usuário inativo apareceu na consulta e listagem administrativas e seu token deixou de autenticar. A atualização dos quatro arquivos foi revisada manualmente e aprovada, sem necessidade de correções.
- **Limitações:** A concorrência da proteção da última conta administrativa não foi testada no MariaDB real.
- **Escopo:** Nenhum dado permanente foi alterado. Frontend, schema, seed, `.env` real, `.env.example` e `PROMPTS.md` não foram modificados durante a implementação. Este registro documenta a etapa em `PROMPTS.md`.

## Etapa 4.1 — Inspeção do frontend do projeto Feedback Campus

- **Ferramenta utilizada:** Copilot SDK no VS Code.
- **Finalidade:** Inspecionar a estrutura existente do frontend, as tecnologias, a navegação e a comunicação com o backend, sem implementar funcionalidades nem alterar arquivos.
- **Prompt original:** Recuperado integralmente do histórico desta sessão e reproduzido abaixo.

```text
Vamos iniciar a Etapa 4.1 do projeto Feedback Campus: inspeção do frontend.

Analise a estrutura atual da pasta `frontend/`, incluindo:

- `package.json` e dependências;
- `src/` e seus arquivos;
- `vite.config.js`;
- arquivo principal do Vue e componentes existentes;
- páginas, rotas e estilos, caso existam;
- forma atual de comunicação com o backend.
**Restrições:**

- Não altere, crie ou exclua nenhum arquivo.
- Não implemente funcionalidades.
- Não acesse nem exiba arquivos `.env` ou credenciais.
- Não faça alterações no backend.
Ao final, apresente:

1. Estrutura atual do frontend.
2. Tecnologias e dependências já instaladas.
3. O que já está implementado e o que está ausente.
4. Se existe Vue Router ou outra solução de navegação.
5. Como o frontend poderá consumir a API em `http://localhost:3000`.
6. Se o Vite já possui proxy configurado.
7. Uma proposta simples de organização para implementar as telas de aluno e administrador, incluindo os CRUDs de feedbacks, categorias e usuários.
Não comece a implementação. Aguarde minha aprovação.
```

- **Estrutura observada:** O frontend contém `App.vue`, `main.js` e `styles/global.css`, além de `index.html`, `vite.config.js`, `package.json` e `package-lock.json`. As pastas de componentes, páginas, rotas, serviços e assets continham somente arquivos `.gitkeep`.
- **Tecnologias e dependências:** Vue 3 + Vite + JavaScript. `npm ls --depth=0` confirmou Vue 3.5.48, Vite 8.4.4 e `@vitejs/plugin-vue` 6.1.2.
- **Estado da implementação:** `App.vue` exibe apenas uma página de boas-vindas; há estilos globais básicos. Não há telas funcionais, componentes de sistema nem serviços de API.
- **Navegação e API:** Vue Router não está instalado e não há outra solução de navegação. O frontend ainda não se comunica com o backend.
- **Proxy:** `vite.config.js` configura somente o plugin Vue; não há proxy para `http://localhost:3000`.
- **Resultado:** Foi proposta uma organização futura para telas de autenticação, aluno e administração, incluindo serviços para consumir a API e CRUDs de feedbacks, categorias e usuários. Nenhuma implementação foi iniciada.
- **Escopo:** Nenhum arquivo foi criado, alterado ou excluído. Nenhum arquivo `.env` ou credencial foi acessado ou exibido, e o backend não foi modificado.

## Etapa 4.2 — Preparação da estrutura do frontend e correções

- **Ferramenta utilizada:** Copilot SDK no VS Code.
- **Finalidade:** Preparar a estrutura inicial do frontend Vue 3 + Vite, integrar o Vue Router e os serviços HTTP aos endpoints existentes e corrigir problemas identificados na revisão estática.
- **Prompt original de implementação:** Recuperado literalmente do histórico desta conversa e reproduzido abaixo.

```text
Implemente a Etapa 4.2 do projeto Feedback Campus: preparação da estrutura do frontend.

**Tecnologias:** Vue 3, Vite e JavaScript.

**Objetivos:**

1. Instalar e configurar Vue Router.
2. Configurar o proxy do Vite para encaminhar `/api` para `http://localhost:3000`.
3. Criar uma estrutura simples para organizar:

- `views/`: páginas;
- `components/`: componentes reutilizáveis;
- `router/`: configuração das rotas;
- `services/`: comunicação com a API;
- `styles/`: estilos.
4. Criar um serviço HTTP comum usando `fetch`, com:

- URLs relativas iniciadas em `/api`;
- envio automático do JWT no cabeçalho `Authorization: Bearer`;
- tratamento básico de respostas JSON e erros HTTP;
- possibilidade de limpar o token no logout.
5. Criar módulos de serviço para autenticação, feedbacks, categorias e usuários, organizando as chamadas aos endpoints já existentes no backend.
6. Criar rotas iniciais para `/login`, `/cadastro`, `/aluno` e `/admin`, sem implementar ainda as funcionalidades completas dessas páginas.
7. Preparar a navegação básica entre as páginas, com componentes Vue simples e identificáveis.
**Restrições importantes:**

- Trabalhe somente dentro de `frontend/`.
- Não altere o backend, banco, schema, seed ou arquivos `.env`.
- Não invente endpoints. Confira as rotas disponíveis no projeto ou use os endpoints já documentados.
- Não implemente ainda formulários completos, dashboards ou CRUDs.
- Não adicione bibliotecas desnecessárias.
- Não use gráficos, gradientes ou layouts excessivamente complexos.
- Não concentre toda a lógica no `App.vue`.
- Não armazene senha no navegador.
- Não simule autenticação: a integração real será feita nas próximas etapas.
**Ao finalizar:**

- Execute `npm run build`.
- Execute `npm ls --depth=0`.
- Informe os arquivos criados e modificados.
- Mostre a configuração do proxy, router e serviço HTTP.
- Informe os resultados reais dos comandos.
- Aponte limitações ou pendências.
- Não altere `PROMPTS.md` nesta execução.
Aguarde minha revisão antes de iniciar a próxima etapa.
```

- **Implementação:** Vue Router foi instalado. O proxy Vite encaminha `/api` para `http://localhost:3000`. Foram criados o router, as páginas iniciais placeholder, o componente de navegação, o cliente HTTP comum e módulos de serviço de autenticação, feedbacks, categorias e usuários. O cliente HTTP usa `fetch`, URLs `/api`, Bearer JWT e `sessionStorage` para guardar o token; o logout remove o token localmente. As telas não implementam formulários, dashboards ou CRUDs.
- **Arquivos criados:** `frontend/src/router/index.js`, `frontend/src/components/AppNavigation.vue`, `frontend/src/views/LoginView.vue`, `frontend/src/views/RegisterView.vue`, `frontend/src/views/StudentHomeView.vue`, `frontend/src/views/AdminHomeView.vue`, `frontend/src/services/api.js`, `frontend/src/services/authService.js`, `frontend/src/services/feedbackService.js`, `frontend/src/services/categoryService.js` e `frontend/src/services/userService.js`.
- **Arquivos modificados na preparação:** `frontend/package.json`, `frontend/package-lock.json`, `frontend/vite.config.js`, `frontend/src/main.js`, `frontend/src/App.vue` e `frontend/src/styles/global.css`.
- **Revisão técnica estática:** A comparação com o backend identificou três problemas: o filtro de feedbacks arquivados podia ser enviado por alunos, embora a API rejeite esse parâmetro para esse perfil; respostas vazias 200/201 com `Content-Type: application/json` podiam falhar na leitura; e uma tentativa de login malsucedida preservava um token anterior.
- **Prompt original de correção:** Recuperado literalmente do histórico desta conversa e reproduzido abaixo.

```text
Corrija os três pontos encontrados na revisão técnica da Etapa 4.2 do Feedback Campus.

Trabalhe somente no frontend e altere apenas os arquivos necessários.

1. `feedbackService.js`: o parâmetro `arquivados` deve ser enviado somente nas listagens administrativas. Confira a assinatura atual da função e implemente uma solução simples, sem quebrar as chamadas existentes. Alunos não devem enviar esse filtro.
2. `api.js`: trate respostas HTTP sem corpo de forma segura, inclusive respostas 200 ou 201 vazias. Preserve o tratamento de JSON, texto, HTTP 204 e erros HTTP.
3. `authService.js`: se uma nova tentativa de login falhar, remova o token anterior do `sessionStorage`. Não remova o token quando uma operação diferente de login falhar.
Restrições:

- Não altere o backend.
- Não altere o banco, schema, seed ou `.env`.
- Não implemente telas ou autenticação visual nesta etapa.
- Não adicione dependências.
- Preserve as funções e os contratos já existentes, salvo a correção necessária.
Ao finalizar:

- Mostre os trechos alterados.
- Execute `npm run build` e `npm ls --depth=0`.
- Informe os resultados reais.
- Não altere `PROMPTS.md` ainda.
```

- **Correções realizadas:** Em `feedbackService.js`, o filtro só é acrescentado quando `perfil === 'administrador'`; chamadas sem perfil continuam válidas e não enviam `arquivados`. Em `api.js`, a resposta é lida como texto e corpos vazios retornam `null`, preservando JSON, texto, HTTP 204 e erros HTTP. Em `authService.js`, falhas durante login limpam o token anterior e propagam o erro; falhas em outras operações não limpam o token.
- **Arquivos modificados na correção:** `frontend/src/services/feedbackService.js`, `frontend/src/services/api.js` e `frontend/src/services/authService.js`.
- **Verificações e resultados reais:** `npm run build` passou após a implementação e novamente após as correções; a execução final usou Vite 8.4.4 e transformou 33 módulos. `npm ls --depth=0` passou após as correções, confirmando `@vitejs/plugin-vue@6.1.2`, `vite@8.4.4`, `vue-router@4.6.5` e `vue@3.5.48`. Verificações isoladas dos serviços passaram para respostas vazias 200, 201 e 204, JSON, texto e erro HTTP; confirmaram que o filtro de arquivamento só é enviado com perfil administrativo, que uma falha de login limpa o token antigo e que uma falha no cadastro público não o limpa.
- **Observação sobre a verificação isolada:** A primeira tentativa com Node.js nativo não resolveu imports sem extensão usados pelo projeto Vite. O teste foi adaptado para carregar os módulos em memória, sem alterar arquivos, e as verificações passaram.
- **Limitações:** Não houve teste integrado com uma instância do backend. As páginas continuam placeholders e não há formulários, dashboards, autenticação visual ou guardas de rota implementados.
- **Escopo:** As alterações da implementação e das correções ficaram no frontend. Backend, banco, schema, seed e arquivos `.env` não foram alterados; este registro é a única alteração em `PROMPTS.md`.

## Etapa 4.4 — Funcionalidades da área do aluno para gerenciamento de feedbacks

- **Ferramenta utilizada:** Copilot SDK no VS Code.
- **Finalidade:** Implementar e revisar as funcionalidades da área do aluno para listar, criar, consultar, editar, arquivar e trocar mensagens sobre feedbacks, reutilizando os serviços existentes e respeitando os contratos da API.
- **Prompt original completo efetivamente utilizado:**

```text
Implemente a Etapa 4.4 do projeto Feedback Campus: funcionalidades da área do aluno para gerenciamento de feedbacks.

CONTEXTO:

- Frontend Vue 3, Vite e JavaScript.
- Backend Node.js + Express + MariaDB já implementado.
- Utilize os serviços existentes em `src/services/`.
- Consulte os arquivos atuais antes de implementar.
- Não altere o backend, banco de dados, autenticação ou arquivos `.env`.
FUNCIONALIDADES:

1. LISTAGEM DE FEEDBACKS

- Na área `/aluno`, apresentar os feedbacks do aluno autenticado.
- Exibir título, data, status e categorias.
- Ter botão para criar novo feedback.
- Apresentar estados de carregamento, lista vazia e erro.

1. CADASTRO

- Formulário com título, descrição, categorias e opção de anonimato.
- Carregar categorias ativas pela API.
- Permitir selecionar uma ou mais categorias.
- Validar campos obrigatórios.
- Enviar utilizando o serviço existente.
- Exibir confirmação e atualizar a listagem.

1. DETALHES

- Apresentar informações completas do feedback.
- Exibir mensagens em ordem cronológica.
- Permitir enviar mensagem quando o feedback não estiver arquivado.
- Exibir histórico de alterações de status.

1. EDIÇÃO E ARQUIVAMENTO

- Permitir edição somente quando o status for `recebido` e o feedback não estiver arquivado.
- Permitir arquivamento somente conforme as regras já aplicadas pelo backend.
- Não oferecer ações que a API rejeitará.

1. ORGANIZAÇÃO

- Criar componentes ou views somente quando necessário.
- Reutilizar serviços e componentes existentes.
- Utilizar Vue Router para navegação.
- Manter a identidade visual institucional, simples, organizada e responsiva.
- Não utilizar gráficos, gradientes exagerados ou excesso de cards.
- Exibir mensagens claras de sucesso e erro.
- Manter acessibilidade básica nos formulários.
RESTRIÇÕES:

- Não inventar endpoints.
- Não alterar contratos da API.
- Não modificar o backend.
- Não implementar funcionalidades administrativas.
- Não alterar `PROMPTS.md` nesta etapa.
- Não adicionar bibliotecas sem necessidade.
Ao terminar:

- Executar `npm run build`.
- Verificar `npm ls --depth=0`.
- Revisar os arquivos modificados.
- Informar os arquivos criados/alterados, endpoints utilizados, testes realizados e limitações.
- Não afirmar que houve integração real se ela não foi testada.
Primeiro analise a estrutura e os serviços existentes. Implemente somente o escopo desta etapa.
```

- **Arquivos modificados nesta etapa:** `frontend/src/views/StudentFeedbackFormView.vue` e `frontend/src/views/StudentFeedbackDetailView.vue`. As demais funcionalidades da área do aluno já estavam presentes na estrutura analisada.
- **Correção posterior:** Como o detalhe retornado pela API não expõe `arquivado_em`, as duas views consultam a listagem de feedbacks ativos do aluno para detectar registros arquivados. A view de edição bloqueia o formulário para um item ausente da lista ativa; a view de detalhes oculta a edição e o envio de mensagens e informa que o feedback está arquivado. Falhas ou respostas inválidas nessa consulta são tratadas como erros, não como confirmação de arquivamento. O backend, banco, autenticação e arquivos `.env` não foram modificados.
- **Auditoria final:** Confirmado no código que a listagem só oferece arquivamento para status `recebido`; quando a seleção de categorias não muda, o formulário omite `categorias` do payload e preserva as categorias inativas associadas; erros na consulta da lista ativa são exibidos como erros; e os formatos esperados pelas views correspondem aos retornos dos serviços e controllers.
- **Testes comprovados:** `npm run build` foi concluído com sucesso; `npm ls --depth=0` foi verificado. O login real de aluno foi testado contra o backend conectado ao MariaDB; `/api/auth/me` retornou o perfil `aluno`, a interface redirecionou para `/aluno`, a sessão permaneceu após atualizar a página, e o logout redirecionou para `/login` e bloqueou novo acesso à rota protegida. Na aplicação conectada também foram verificados o estado de lista vazia e o carregamento de categorias ativas.
- **Limitações e escopo dos testes:** Cadastro, edição, envio de mensagens e arquivamento não foram testados ponta a ponta com dados reais. A auditoria da preservação de categorias inativas e do tratamento de erros na consulta da lista ativa foi estática, baseada no código. Não foram usados testes com respostas simuladas para comprovar o login ou os resultados de integração descritos acima.
- **Limitação documental de pedidos posteriores:** O histórico inclui o pedido “TESTE ADICIONAL — LOGIN REAL DO ALUNO” e o pedido de auditoria somente de leitura da Etapa 4.4. Seus textos integrais não constam nesta seção. Os resultados estão registrados acima; os prompts não foram reconstruídos nem apresentados como integrais.
- **Restrições respeitadas:** Nenhuma alteração foi feita em backend, banco de dados, autenticação, `.env` ou funcionalidades administrativas. Este registro foi acrescentado após a execução da etapa, conforme solicitado.

## Implementação final — Área administrativa e entrega acadêmica

- **Ferramenta utilizada:** Copilot SDK no VS Code.
- **Finalidade:** Concluir a área administrativa, integrar suas telas com os serviços existentes, documentar o funcionamento e as limitações do sistema e validar o frontend e o backend sem alterar contratos, banco, autenticação de backend ou arquivos `.env`.
- **Prompt completo efetivamente utilizado:**

```text
# IMPLEMENTAÇÃO FINAL DO FEEDBACK CAMPUS
Conclua o desenvolvimento do projeto Feedback Campus, implementando as funcionalidades administrativas restantes, integrando as áreas existentes e preparando o sistema para entrega acadêmica.

## 1. CONTEXTO
Projeto acadêmico de Programação Web II.

Stack:

- Frontend: Vue 3, Vite e JavaScript.
- Backend: Node.js e Express.
- Banco: MariaDB.
- Autenticação: JWT e bcrypt.
- Comunicação: API REST.
O backend, banco, autenticação e área do aluno já foram implementados.

Antes de alterar qualquer arquivo:

- Leia a estrutura atual do projeto.
- Consulte os serviços existentes.
- Consulte as rotas, controllers e regras do backend.
- Consulte o schema e o DER.
- Consulte README.md e PROMPTS.md.
- Não presuma que funcionalidades já implementadas estejam ausentes.

## 2. REGRAS OBRIGATÓRIAS

- Não modificar contratos da API.
- Não inventar endpoints.
- Não alterar o banco ou schema sem necessidade comprovada.
- Não modificar arquivos .env.
- Não expor senhas, tokens ou segredos.
- Não remover funcionalidades já implementadas.
- Não adicionar bibliotecas sem necessidade.
- Reutilizar serviços e componentes existentes.
- Manter o frontend em JavaScript.
- Preservar a autenticação e as regras de autorização do backend.
- Não implementar gráficos.
- Evitar excesso de cards, gradientes e elementos decorativos.
- Manter identidade visual institucional, simples e responsiva.

## 3. ÁREA ADMINISTRATIVA
Implementar ou completar a área `/admin`.

### Dashboard
Apresentar informações objetivas:

- Total de feedbacks ativos.
- Quantidade por status.
- Feedbacks recentes.
- Acesso rápido às funcionalidades administrativas.
Não utilizar gráficos.

### Gerenciamento de feedbacks

- Listar feedbacks.
- Permitir consulta dos detalhes.
- Exibir título, descrição, categorias, data e status.
- Exibir mensagens em ordem cronológica.
- Permitir responder aos alunos.
- Exibir histórico de alterações.
- Permitir alteração de status somente conforme as transições aceitas pelo backend.
- Permitir arquivamento conforme as regras existentes.
- Permitir consultar feedbacks arquivados.
- Respeitar anonimato: nunca apresentar dados pessoais do autor de feedback anônimo.
As respostas devem utilizar a conta administrativa autenticada e a identificação apresentada ao aluno deve ser Administração.

## 4. GERENCIAMENTO DE CATEGORIAS
Implementar ou completar:

- Listagem.
- Cadastro.
- Edição.
- Ativação e desativação.
- Validação de campos.
- Mensagens de sucesso e erro.
Respeitar a regra do backend que impede desativar a última categoria ativa associada a feedback não arquivado.

Não implementar exclusão física.

## 5. GERENCIAMENTO DE USUÁRIOS
Implementar ou completar:

- Listagem de usuários.
- Consulta de detalhes.
- Cadastro de alunos pela área administrativa, caso exista endpoint compatível.
- Edição dos campos permitidos.
- Ativação e desativação de contas.
Restrições:

- Não permitir alteração de perfil por formulários comuns.
- Não exibir senha ou hash.
- Não permitir que o administrador desative a própria conta.
- Não permitir desativar o último administrador.
- Não inventar funcionalidades ou endpoints inexistentes.
Se alguma operação não for suportada pelo backend, não simule sua execução. Informe a limitação.

## 6. EXPERIÊNCIA E NAVEGAÇÃO

- Organizar as rotas usando Vue Router.
- Proteger páginas administrativas por perfil.
- Preservar as rotas da área do aluno.
- Criar navegação clara entre as funcionalidades.
- Apresentar estados de carregamento, vazio e erro.
- Evitar envio duplicado de formulários.
- Exibir mensagens claras após operações.
- Manter acessibilidade básica.

## 7. TESTES E INTEGRAÇÃO
Executar:

- npm run build no frontend.
- npm ls --depth=0 no frontend.
- npm run build ou verificações equivalentes disponíveis no backend.
- node --check nos arquivos JavaScript do backend.
- Verificação das rotas e serviços utilizados.
- Testes de permissões de aluno e administrador, quando o ambiente permitir.
Se houver ambiente local disponível:

- Iniciar backend e frontend.
- Confirmar conexão com MariaDB.
- Testar login de aluno e administrador.
- Testar listagem e detalhes.
- Testar envio de mensagens.
- Testar transições de status.
- Testar gerenciamento de categorias.
- Testar gerenciamento de usuários.
- Testar logout e proteção de rotas.
Não afirmar que testes reais foram executados quando forem apenas verificações estáticas ou simuladas.

Não criar dados permanentes de teste sem necessidade. Limpar os dados temporários criados.

## 8. SEGURANÇA
Revisar:

- Proteção das rotas administrativas.
- Tratamento de tokens expirados.
- Ausência de exposição de dados sensíveis.
- Respeito ao anonimato dos feedbacks.
- Validação dos formulários.
- Uso correto dos serviços existentes.
- Ausência de credenciais nos arquivos versionáveis.
Não alterar regras do backend nesta tarefa. Se encontrar falhas que exijam alterações nele, documentar separadamente.

## 9. DOCUMENTAÇÃO
Atualizar README.md com:

- Descrição do sistema.
- Tecnologias utilizadas.
- Estrutura de pastas.
- Pré-requisitos.
- Configuração do ambiente.
- Execução do backend e frontend.
- Configuração do banco.
- Credenciais iniciais por variáveis de ambiente, sem expor segredos.
- Perfis e funcionalidades.
- Endpoints efetivamente existentes.
- Limitações conhecidas.
Atualizar PROMPTS.md:

- Preservar os registros anteriores.
- Registrar o prompt completo utilizado nesta implementação.
- Identificar a ferramenta utilizada: Copilot SDK no VS Code.
- Registrar finalidade, arquivos criados e alterados.
- Registrar verificações e testes realmente executados.
- Diferenciar testes reais, simulados e análises estáticas.
- Registrar limitações encontradas.
- Não inventar resultados.

## 10. REVISÃO FINAL
Ao terminar:

- Revisar os arquivos alterados.
- Remover código comprovadamente não utilizado, sem prejudicar funcionalidades.
- Verificar erros de compilação.
- Conferir dependências.
- Conferir consistência entre frontend e backend.
- Não fazer alterações desnecessárias no schema ou no DER.
Apresentar um relatório final com:

1. Funcionalidades implementadas.
2. Funcionalidades que já existiam e foram preservadas.
3. Arquivos criados e alterados.
4. Endpoints utilizados.
5. Testes executados e resultados.
6. Limitações pendentes.
7. Instruções para executar o projeto.
8. Situação dos requisitos da disciplina.
**IMPORTANTE:** priorize concluir um sistema simples, funcional e demonstrável. Não acrescente funcionalidades fora do escopo acadêmico. Se encontrar incompatibilidade, não invente soluções: documente o problema e continue com as partes que podem ser implementadas com segurança.
```

- **Implementação:** A view administrativa inicial foi substituída por um painel com feedbacks ativos, totais por status, recentes e links rápidos. Foram acrescentadas páginas de listagem e detalhe de feedbacks, gerenciamento de categorias e gerenciamento de usuários. O router protege páginas administrativas por perfil e mantém as rotas do aluno. A navegação global foi integrada e os estilos existentes foram ampliados com tabelas, formulários e layout responsivo. O README foi atualizado com configuração, execução, perfis, endpoints e limitações.
- **Arquivos criados:** `frontend/src/views/AdminFeedbackListView.vue`, `frontend/src/views/AdminFeedbackDetailView.vue`, `frontend/src/views/AdminCategoriesView.vue` e `frontend/src/views/AdminUsersView.vue`.
- **Arquivos alterados:** `frontend/src/views/AdminHomeView.vue`, `frontend/src/router/index.js`, `frontend/src/components/AppNavigation.vue`, `frontend/src/styles/global.css`, `frontend/src/services/api.js`, `README.md` e este `PROMPTS.md`.
- **Regras e limitações documentadas:** A API de categorias lista somente categorias ativas e não permite reativar categorias desativadas; a interface não simula reativação. A desativação continua submetida à regra do backend sobre a última categoria ativa de feedback não arquivado. A UI de usuários não permite mudar perfil ou senha, nem desativar o próprio administrador ou o último administrador ativo. O backend não revoga tokens JWT já copiados; o logout remove o token do `sessionStorage` e a interface encerra a sessão ao receber HTTP 401 fora da autenticação. Feedbacks, categorias e usuários são arquivados/desativados logicamente.
- **Endpoints usados:** `GET /api/health`, `POST /api/auth/login`, `GET /api/auth/me`, `GET /api/feedbacks` (com `arquivados=true` ou `false` para administração), `GET /api/feedbacks/:id`, `DELETE /api/feedbacks/:id`, `PATCH /api/feedbacks/:id/status`, `GET /api/feedbacks/:id/historico`, `GET /api/feedbacks/:id/mensagens`, `POST /api/feedbacks/:id/mensagens`, `GET /api/categories`, `GET /api/categories/:id`, `POST /api/categories`, `PATCH /api/categories/:id`, `DELETE /api/categories/:id`, `GET /api/users`, `GET /api/users/:id`, `POST /api/users`, `PATCH /api/users/:id` e `DELETE /api/users/:id`. Os contratos e o backend não foram alterados.
- **Verificações reais executadas:** `npm run build` no frontend passou com Vite 8.4.4 e 43 módulos. `npm ls --depth=0` passou no frontend (`@vitejs/plugin-vue@6.1.2`, `vite@8.4.4`, `vue-router@4.6.5`, `vue@3.5.48`) e no backend (`bcrypt@6.0.0`, `dotenv@16.6.1`, `express@5.3.0`, `jsonwebtoken@9.0.3`, `mysql2@3.27.0`). `node --check` passou nos 20 arquivos JavaScript de `backend/src` e `backend/database`. `GET /api/health` respondeu HTTP 200. Um login administrativo real, usando os valores locais de `ADMIN_EMAIL` e `ADMIN_PASSWORD` sem imprimi-los, respondeu HTTP 200; `GET /api/auth/me` identificou o perfil `administrador`. Também responderam HTTP 200 com o formato de lista esperado as consultas reais a feedbacks ativos, feedbacks arquivados, categorias e usuários. Nenhuma operação de escrita ou mutação de dados foi executada nessa verificação real.
- **Testes de interface com respostas simuladas:** A UI foi exercitada no navegador com endpoints mockados. Foram verificados acesso simulado ao dashboard administrativo, detalhe de feedback anônimo sem renderizar o nome pessoal, identificação “Administração” em mensagem, ações de status/arquivamento disponíveis para um feedback ativo, listagem de categorias e aviso de ausência de reativação, listagem de usuários e bloqueio visual da desativação da própria conta. Logout e bloqueio da rota protegida foram testados com sessão simulada. Uma resposta HTTP 401 simulada numa chamada administrativa encerrou a sessão visual e redirecionou para `/login`; a rota protegida continuou bloqueada.
- **Análises estáticas:** Foram conferidos os contratos dos serviços e controllers, as transições de status, regras de arquivamento, autorização de rotas, proteção do anonimato nas respostas, exclusão de hashes nas respostas de usuário, regra do último administrador e ausência de endpoint de reativação de categorias. Não foram alterados backend, banco, schema, DER, dependências ou arquivos `.env`.
- **Limitações dos testes:** Não foi feito login de aluno nesta etapa; o registro da Etapa 4.4 acima documenta o teste real anterior de login de aluno e persistência da sessão. O navegador desta implementação não realizou login real nem logout real com conta administrativa; esses fluxos administrativos foram simulados. Não foram testados ponta a ponta com dados reais o detalhe de feedback, envio de mensagens, mudança de status, arquivamento, cadastro/edição/desativação de categorias ou criação/edição/ativação/desativação de usuários. Não foram criados dados permanentes de teste. A resposta HTTP 200 de saúde foi observada; a consulta de leitura administrativa também comprovou acesso real aos endpoints citados, mas não constitui teste completo de todos os fluxos.
- **Situação acadêmica:** As seis entidades do modelo e o backend/API existentes foram preservados. O frontend oferece as áreas de aluno e administração, incluindo formulários administrativos compatíveis com operações existentes. Não há exclusão física, criação administrativa de contas de administrador nem reativação de categorias. O sistema não acrescenta gráficos nem paginação; o dashboard resume as listas retornadas pela API.

## Revisão documental final — acompanhamento da Etapa 3.6

- **Escopo:** Releitura estática dos registros posteriores, dos trechos pertinentes do backend e do README. Não foram executados testes nem alterados esses arquivos.
- **Sequência:** Não foi localizado no documento um registro da Etapa 3.8 sob outro título. A sequência registrada permanece 3.7.1 seguida por 3.9; nenhuma etapa fictícia foi criada.
- **Histórico de status — resolvido:** A consulta foi implementada na Etapa 3.7.1 por `GET /api/feedbacks/:id/historico`, conforme o registro dessa etapa.
- **CRUD administrativo de usuários — resolvido:** Foi implementado na Etapa 3.9. O teste concorrente da proteção contra desativação do último administrador foi feito com pool simulado, não no MariaDB real.
- **CORS — mantido como limitação para origens distintas:** `backend/src/app.js` não configura middleware CORS. `frontend/vite.config.js` contém proxy para desenvolvimento local; não há comprovação de configuração para uma implantação com frontend e API em origens distintas.
- **Revogação de JWT no logout — mantida como limitação:** O README informa que a API não revoga tokens já copiados, que permanecem válidos até a expiração.
- **Força mínima do segredo JWT — mantida como limitação:** `backend/src/config/jwt.js` exige valor não vazio para `JWT_SECRET`, mas não valida comprimento ou força mínima.
- **Limite de `observacao` — divergência confirmada e mantida:** `backend/database/schema.sql` permite 500 caracteres; `backend/src/services/feedbackService.js` valida até 255.
- **Precisão de IDs `BIGINT` — resolvida no tratamento de IDs inspecionado, por análise estática:** Os serviços validam os limites com `BigInt`, preservam os identificadores como texto e usam projeções `CAST(id AS CHAR)` em consultas pertinentes. Não há registro de teste integrado específico nos limites máximos de `BIGINT`.
- **Rate limiting — mantido como limitação:** Não foi encontrada implementação correspondente no backend nem dependência para esse fim.
- **Paginação — mantida como limitação:** O README confirma que a API/painel não introduz paginação.
- **Suíte automatizada permanente do backend — limitação mantida:** Os registros descrevem testes temporários removidos e não indicam uma suíte permanente.

## Ajuste complementar — Visibilidade da senha no login

- **Ferramenta utilizada:** Copilot SDK no VS Code.
- **Finalidade:** Adicionar ao campo de senha do login um controle visual para mostrar ou ocultar o valor digitado.
- **Prompt completo efetivamente utilizado:**

```text
no campo Senha adicione um icone de olho dentro do campo para o usuario poder clicar e mostrar ou ocultar a senha digitada
```

- **Arquivos alterados:** `frontend/src/views/LoginView.vue` e `frontend/src/styles/global.css`.
- **Implementação:** Foi adicionado um botão com ícone de olho dentro do campo de senha do login. O controle alterna entre mostrar e ocultar a senha e informa seu estado com rótulos acessíveis. Não foram adicionadas dependências; cadastro, área administrativa e backend não foram alterados.
- **Verificações executadas:** `npm run build` passou com Vite 8.4.4, transformando 43 módulos. No navegador local, um valor fictício foi mostrado e ocultado pelo botão e removido do campo ao final. O formulário não foi enviado; não houve teste de autenticação ou chamada à API.

## Modelo para novos registros

Acrescente uma seção por etapa somente depois de utilizar o prompt correspondente. Registre o texto integral real, a ferramenta, a finalidade, o resultado e o que foi aproveitado, alterado ou descartado. Se o original não estiver disponível, use exatamente:

> [Prompt original não recuperado — inserir o texto integral utilizado]
