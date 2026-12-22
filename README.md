<h1 align="center">Where I Left Off?</h1>

<p align="center">
  A full-stack study management platform for exam preparation.
</p>

<p align="center">
  <strong>English</strong> | <a href="README.pt-BR.md">Português (BR)</a>
</p>

---

A full-stack web application designed to help students organize and manage their study routines for exams, entrance tests, and professional qualification assessments.

**Onde Eu Parei** ("Where I Left Off?" in English) brings together planning, productivity, and progress-tracking tools, allowing students to create study schedules, manage tasks, organize study cycles, and monitor their learning progress.

The platform aims to make studying more organized and consistent, helping students keep track of what they have studied and know exactly where to pick up.

---

## About the Project

**Onde Eu Parei** provides different tools for organizing study routines, combining structured study methods with flexible planning and learning progress management.

The platform allows students to choose how to organize their preparation, whether through structured study cycles or a weekly study schedule. It also centralizes tasks, reviews, notes, and performance data in one place.

The project follows a **monorepo architecture**, bringing the frontend application and backend API together in a single repository.



## Features

### Study Organization

- **Study Cycles:** Create and manage personalized study cycles, organizing subjects in a continuous sequence and tracking progress throughout the cycle.
- **Weekly Planner:** Organize study routines through a weekly schedule, distributing subjects and activities across different days.
- **Content Management:** Organize subjects and their respective topics and subtopics.
- **Notes:** Add notes and observations to study topics.

### Productivity

- **To-do List:** Create and manage tasks and activities related to exam preparation.
- **Reviews:** Organize and track content reviews, supporting a spaced repetition-inspired learning workflow.
- **Study Sessions:** Record study sessions and track learning activities to help maintain consistency and resume studying where you left off.

### Performance Tracking

- Monitor study progress.
- Visualize performance metrics.
- Track study activity and session history.



## Technologies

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



## Architecture

The project uses a **monorepo architecture**, keeping the frontend and backend applications within a single repository.

```text
onde-eu-parei/
│
├── web/                  # Frontend application
│
├── api/                  # Backend REST API
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       └── services/
│
└── README.md
```

### Frontend - Web

Responsible for the user interface and experience, providing the tools for study planning, organization, productivity, and progress tracking.

### Backend - API

Responsible for business logic, authentication, data management, and providing the resources consumed by the frontend application.

The API follows an **MVC (Model-View-Controller)** architecture, separating responsibilities across controllers, models, routes, services, and middleware.



## Integration

The frontend communicates with the backend through a REST API, which handles database operations, authentication, and the platform's core business logic.

Both applications are maintained and versioned within the same repository, simplifying development, integration, and project maintenance.



## Project Status

In development.



## Author

**Mateus de Aquino** - Full-Stack Developer
