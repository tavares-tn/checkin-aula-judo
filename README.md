# Sistema de Check-in de Alunos em Aulas de Judô

Aplicação web desenvolvida em Angular para cadastrar alunos e aulas, registrar a presença dos alunos e acompanhar a frequência por meio de filtros e gráficos.

## Problema

O controle das aulas era realizado sem uma ferramenta centralizada para:

- Saber antecipadamente quantos alunos devem participar de uma aula;
- Registrar a quantidade de presenças de cada aluno;
- Consultar o histórico de presença;
- Visualizar a evolução da quantidade de alunos presentes nas aulas.

Sem esses registros, o professor não tinha uma forma rápida e confiável de planejar as aulas nem de acompanhar a frequência individual.

## Solução

O sistema organiza os dados em três entidades relacionadas:

```text
Aluno (N) ---- (N) Aula
             |
             | Check-in
```

- **Aluno**: identifica o praticante pelo CPF, nome e graduação.
- **Aula**: representa uma aula por tema e data.
- **Check-in**: associa um aluno a uma aula e impede que a mesma combinação seja registrada duas vezes.

Por meio da aplicação, o professor pode cadastrar e editar alunos e aulas, marcar presenças e consultar ou excluir check-ins existentes. Os dados são armazenados no navegador com IndexedDB, por meio do Dexie. A tela de gráficos apresenta a quantidade de alunos únicos que fizeram check-in em cada aula usando Chart.js.

## Funcionalidades

- Cadastro, edição, listagem e exclusão de alunos.
- Cadastro, edição, listagem e exclusão de aulas.
- Registro de check-in de um aluno em uma aula.
- Validação para evitar check-in duplicado do mesmo aluno na mesma aula.
- Consulta do histórico de check-ins com filtros por aluno e aula.
- Exclusão de registros de presença.
- Gráfico de barras com o total de alunos presentes por aula.

## Tecnologias

- Angular 22
- TypeScript
- Reactive Forms e FormsModule
- Angular Router
- Dexie 4 / IndexedDB
- Chart.js 4
- Bootstrap 5 e Bootstrap Icons
- Vitest para testes

## Modelo de dados

| Entidade | Campos principais |
|---|---|
| Aluno | `cpf`, `nome`, `graduacao` |
| Aula | `id`, `tema`, `data` |
| Check-in | `id`, `alunoId`, `aulaId` |

A combinação `alunoId + aulaId` possui índice único no banco local, representando a relação N:N entre alunos e aulas.

## Executando o projeto

Pré-requisitos:

- Node.js compatível com Angular 22;
- npm.

Instalação:

```bash
npm install
```

Execução em desenvolvimento:

```bash
npm start
```

Abra `http://localhost:4200/` no navegador.

Build de produção:

```bash
npm run build
```

Testes:

```bash
npm test
```

## Estrutura resumida

```text
src/app/
├── components/       Telas e componentes da aplicação
├── models/           Interfaces e enumerações do domínio
├── services/         Acesso ao banco IndexedDB e estado reativo
└── shared/
    └── components/   Componentes compartilhados de layout
```

# Documentação dos componentes

Este documento descreve os componentes Angular do sistema, suas responsabilidades, dados utilizados e comportamento principal.

## Visão geral das rotas

| Rota | Componente | Objetivo |
|---|---|---|
| `/` | `Home` | Página inicial |
| `/alunos` | `AlunoLista` | Listar e excluir alunos |
| `/alunos/cadastrar` | `AlunoCadastro` | Cadastrar alunos |
| `/alunos/editar/:cpf` | `AlunoEdicao` | Editar um aluno |
| `/aulas` | `AulaLista` | Listar e excluir aulas |
| `/aulas/cadastrar` | `AulaCadastro` | Cadastrar aulas |
| `/aulas/editar/:id` | `AulaEdicao` | Editar uma aula |
| `/checkin-aluno` | `CheckinAluno` | Registrar check-ins |
| `/checkin-visualizar` | `CheckinVisualizar` | Filtrar e excluir check-ins |
| `/graficos-checkin` | `GraficosCheckin` | Exibir frequência por aula |

## Layout

### `Header`

- **Arquivo:** `src/app/shared/components/layout/header/header.ts`
- **Seletor:** `app-header`
- **Responsabilidade:** navegação principal do sistema.
- Disponibiliza links para início, alunos, aulas, check-in, visualização e gráficos.
- Usa `RouterLinkActive` para indicar a rota ativa.

### `Footer`

- **Arquivo:** `src/app/shared/components/layout/footer/footer.ts`
- **Seletor:** `app-footer`
- **Responsabilidade:** apresenta o rodapé compartilhado por todas as páginas.

## Página inicial

### `Home`

- **Arquivo:** `src/app/components/home/home.ts`
- **Seletor:** `app-home`
- **Responsabilidade:** apresenta a tela inicial do sistema.
- Não depende diretamente de serviços ou banco de dados.

## Gestão de alunos

### `AlunoCadastro`

- **Arquivo:** `src/app/components/aluno-cadastro/aluno-cadastro.ts`
- **Seletor:** `app-aluno-cadastro`
- **Responsabilidade:** cadastrar um novo aluno.
- Usa um `FormGroup` reativo com CPF, nome e graduação.
- Valida CPF positivo de até 11 dígitos, nome obrigatório de até 100 caracteres e faixa obrigatória.
- Chama `AlunoService.addAluno()`.
- Reseta o formulário após o cadastro e informa sucesso ou CPF duplicado.

### `AlunoEdicao`

- **Arquivo:** `src/app/components/aluno-edicao/aluno-edicao.ts`
- **Seletor:** `app-aluno-edicao`
- **Responsabilidade:** editar nome e graduação de um aluno existente.
- Lê o CPF pela rota `/alunos/editar/:cpf`.
- Executa a carga somente no navegador, compatibilizando o fluxo com SSR.
- Chama `AlunoService.atualizarAluno()` e evita alteração caso o aluno não exista.
- Exibe estados de carregamento, não encontrado, sucesso e erro.

### `AlunoLista`

- **Arquivo:** `src/app/components/aluno-lista/aluno-lista.ts`
- **Seletor:** `app-aluno-lista`
- **Responsabilidade:** listar os alunos cadastrados.
- Lê o signal `AlunoService.alunos`.
- Chama `AlunoService.carregarAlunos()` na inicialização.
- Permite excluir um aluno após confirmação do navegador.
- Exibe estados de carregamento, remoção e erro.

## Gestão de aulas

### `AulaCadastro`

- **Arquivo:** `src/app/components/aula-cadastro/aula-cadastro.ts`
- **Seletor:** `app-aula-cadastro`
- **Responsabilidade:** cadastrar uma aula.
- Usa um formulário reativo com tema e data.
- Valida tema obrigatório com limite de 100 caracteres e data obrigatória.
- Chama `AulaService.addAula()`.
- Gera o `id` automaticamente no IndexedDB.

### `AulaEdicao`

- **Arquivo:** `src/app/components/aula-edicao/aula-edicao.ts`
- **Seletor:** `app-aula-edicao`
- **Responsabilidade:** editar o tema e a data de uma aula.
- Lê o identificador pela rota `/aulas/editar/:id`.
- Executa a carga somente no navegador.
- Chama `AulaService.atualizarAula()` e informa caso a aula não exista.
- Exibe estados de carregamento, não encontrada, sucesso e erro.

### `AulaLista`

- **Arquivo:** `src/app/components/aula-lista/aula-lista.ts`
- **Seletor:** `app-aula-lista`
- **Responsabilidade:** listar as aulas cadastradas.
- Lê o signal `AulaService.aulas`.
- Chama `AulaService.carregarAulas()` na inicialização.
- Permite excluir uma aula após confirmação.
- Exibe estados de carregamento, remoção e erro.

## Controle de frequência

### `CheckinAluno`

- **Arquivo:** `src/app/components/checkin-aluno/checkin-aluno.ts`
- **Seletor:** `app-checkin-aluno`
- **Responsabilidade:** marcar a presença de um aluno em uma aula.
- Carrega simultaneamente alunos e aulas.
- Recebe um aluno e uma aula por meio de campos de seleção.
- Chama `CheckinService.marcarCheckin()`.
- Impede registros duplicados da mesma combinação aluno/aula.
- Exibe sucesso, validação e erro.

### `CheckinVisualizar`

- **Arquivo:** `src/app/components/checkin-visualizar/checkin-visualizar.ts`
- **Seletor:** `app-checkin-visualizar`
- **Responsabilidade:** consultar e remover registros de check-in.
- Carrega alunos, aulas e check-ins.
- Permite filtrar por aluno, por aula ou pelos dois critérios.
- Resolve os nomes dos alunos e as descrições das aulas antes da apresentação.
- Permite excluir um check-in após confirmação.
- Exibe estados de carregamento, remoção e erro.

### `GraficosCheckin`

- **Arquivo:** `src/app/components/graficos-checkin/graficos-checkin.ts`
- **Seletor:** `app-graficos-checkin`
- **Responsabilidade:** criar o gráfico de alunos presentes em cada aula.
- Executa o carregamento após a inicialização da view.
- Conta alunos únicos por aula usando `Set`, evitando que repetições alterem o total.
- Cria um gráfico de barras Chart.js com tema da aula no eixo X e quantidade no eixo Y.
- Destrói o gráfico ao sair do componente para evitar instâncias persistentes.
- Exibe total de aulas, carregamento e erro.

## Modelos do domínio

### `Aluno`

- **Arquivo:** `src/app/models/aluno.model.ts`
- Campos: `cpf`, `nome` e `graduacao`.
- O CPF é usado como chave primária no IndexedDB.

### `Aula`

- **Arquivo:** `src/app/models/aula.model.ts`
- Campos: `id`, `tema` e `data`.
- O `id` é opcional ao cadastrar e gerado automaticamente pela tabela Dexie.

### `Checkin`

- **Arquivo:** `src/app/models/checkin.model.ts`
- Campos: `id`, `alunoId` e `aulaId`.
- Representa a associação N:N entre alunos e aulas.

### `FaixaGraduacao`

- **Arquivo:** `src/app/models/faixa-graduacao.ts`
- Enumeração das faixas disponíveis no cadastro e na edição de alunos.

## Serviços

### `DbService`

- **Arquivo:** `src/app/services/db-service.ts`
- Extende `Dexie` e cria o banco local `checkin-aula-judo`.
- Mantém as tabelas `alunos`, `aula` e `checkin`.
- Define CPF como chave de aluno e índice composto único `[alunoId+aulaId]` para a presença.

### `AlunoService`

- **Arquivo:** `src/app/services/aluno-service.ts`
- Centraliza o CRUD de alunos.
- Mantém a lista reativa por meio de um signal Angular.
- Atualiza a lista local após adicionar, alterar ou excluir registros.

### `AulaService`

- **Arquivo:** `src/app/services/aula-service.ts`
- Centraliza o CRUD de aulas.
- Mantém a lista reativa por meio de um signal Angular.
- Retorna o identificador gerado ao cadastrar uma aula.

### `CheckinService`

- **Arquivo:** `src/app/services/checkin-service.ts`
- Centraliza o registro e a consulta dos check-ins.
- Verifica antes da inclusão se já existe um registro para a combinação aluno/aula.
- Mantém os check-ins em um signal Angular.
- Permite excluir um check-in pelo identificador.




- [Documentação dos componentes](docs/COMPONENTES.md)
