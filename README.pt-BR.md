<h1 align="center">Onde Eu Parei?</h1>

\<p align="center">   Uma plataforma full stack para organização e gerenciamento de estudos. \</p>

\<p align="center">   \<a href="README.md">English\</a> | \<strong>Português (BR)\</strong> \</p>

## Sobre o Projeto

O **Onde Eu Parei** é uma aplicação web full stack desenvolvida para ajudar estudantes a organizar e gerenciar suas rotinas de estudo para o ENEM, concursos públicos, vestibulares e exames de qualificação profissional.

A plataforma reúne ferramentas de planejamento, produtividade e acompanhamento de desempenho, permitindo criar cronogramas de estudo, gerenciar tarefas, organizar ciclos de aprendizagem e acompanhar o progresso.

O objetivo é tornar os estudos mais organizados e consistentes, ajudando os estudantes a manter o controle dos conteúdos estudados e saber exatamente de onde retomar sua preparação.

## Funcionalidades

### Organização dos Estudos

- **Ciclos de Estudo:** organização dos conteúdos em ciclos estruturados de aprendizagem.
- **Planejamento Semanal:** criação e gerenciamento de cronogramas semanais de estudo.
- **Gerenciamento de Conteúdos:** organização de disciplinas, tópicos e assuntos.
- **Anotações:** registro de informações e observações relacionadas aos conteúdos.

### Produtividade

- **Lista de Tarefas:** gerenciamento de atividades e pendências relacionadas aos estudos.
- **Revisões:** organização de revisões dos conteúdos estudados, com inspiração na técnica de repetição espaçada.
- **Sessões de Estudo:** registro e acompanhamento das sessões realizadas.

### Acompanhamento de Desempenho

- **Progresso dos Estudos:** visualização do avanço nos conteúdos.
- **Métricas de Desempenho:** acompanhamento de indicadores relacionados à rotina de estudos.
- **Histórico de Atividades:** consulta ao histórico de estudos e atividades realizadas.

## Tecnologias

### Frontend

- React
- TypeScript
- Vite
- Material UI
- Axios
- React Hooks
- CSS

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)

## Estrutura do Projeto

O projeto utiliza uma arquitetura monorepo, reunindo as aplicações frontend e backend em um único repositório.

```text
onde-eu-parei/
├── web/                  # Aplicação frontend
├── api/                  # API REST backend
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       └── services/
└── README.md
```

### Frontend (`web/`)

Responsável pela interface da aplicação e pela interação com os usuários. Desenvolvido com React e TypeScript, utiliza componentes do Material UI e comunicação com a API por meio do Axios.

### Backend (`api/`)

Responsável pelas regras de negócio, autenticação, gerenciamento de dados e disponibilização dos recursos da aplicação por meio de uma API REST.

A API utiliza Node.js e Express.js, com MongoDB como banco de dados e Mongoose para modelagem e interação com os dados. Sua estrutura segue a organização baseada no padrão MVC.

## Integração

O frontend se comunica com o backend por meio de requisições HTTP à API REST. A autenticação utiliza tokens JWT para proteger os recursos e as rotas privadas da aplicação.

## Status do Projeto

Em desenvolvimento.

## Autor

**Mateus de Aquino** - Desenvolvedor Full Stack
