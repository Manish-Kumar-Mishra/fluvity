# Fluvity

## Visual OpenAPI Explorer & API Flow Builder

Fluvity is a browser-based developer tool for **understanding, exploring, and visualizing OpenAPI specifications**.

Import an OpenAPI 3.x JSON or YAML document, explore endpoints and schemas, visualize API relationships, and build developer-defined API flows — all directly in the browser.

> **Local-first:** Fluvity does not require a backend, database, authentication service, or server-side file upload.

### 🔗 Links

- 🚀 **[Live Demo](https://manish-kumar-mishra.github.io/fluvity/)**
- 💻 **[GitHub Repository](https://github.com/Manish-Kumar-Mishra/fluvity)**

---

## ✨ Features

### OpenAPI Explorer

- Import OpenAPI 3.0 / 3.1 JSON and YAML files
- Validate OpenAPI specifications
- Clear validation feedback for invalid documents
- Browse and search endpoints
- Filter endpoints by HTTP method and domain
- Inspect parameters, request bodies, responses, and security
- Explore schemas and their properties
- Identify required and optional fields
- Inspect schema references and usage

### API Visualization

- Interactive API relationship map
- Visualize endpoints and schemas
- Auto-layout and fit-to-view
- Navigate complex API structures visually

### API Flow Builder

- Create developer-defined API flows
- Add, reorder, duplicate, and remove flow steps
- Add context and notes to individual steps
- Organize important API journeys visually

### Project Management

- Create projects from OpenAPI specifications
- Rename projects
- Duplicate projects
- Search and sort projects
- Export projects
- Delete projects
- Persist project data locally in the browser

---

## 🖥️ Preview

### Landing Page

![Fluvity Landing Page](/public/images/preview/landing.png)

### Project Overview

![Project Overview](/public/images/preview/overview.png)

### API Map

![API Map](/public/images/preview/map.png)

### Flow Builder

![Flow Builder](/public/images/preview/flow-builder.png)

---

## 🧱 Tech Stack

| Technology      | Purpose                       |
| --------------- | ----------------------------- |
| React 19        | UI development                |
| TypeScript 6    | Type safety                   |
| Vite 8          | Development and build tooling |
| React Router 7  | Client-side routing           |
| `@xyflow/react` | API maps and flow diagrams    |
| Zustand 5       | State management              |
| YAML            | YAML parsing                  |
| Zod             | Runtime validation            |
| Lucide React    | UI icons                      |
| LocalStorage    | Local persistence             |
| Oxlint          | Linting                       |

---

## 🏗️ Architecture

```text
                    Browser
                       │
                       ▼
              OpenAPI JSON / YAML
                       │
                       ▼
                OpenAPI Parser
                       │
                       ▼
          Validation + Normalization
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
      Endpoints      Schemas      Projects
          │            │            │
          └────────────┼────────────┘
                       ▼
                Zustand Store
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
       API Map      Flow Builder   Project Data
                                      │
                                      ▼
                                 LocalStorage
```

Fluvity is currently a **client-side application**.

There is no backend API, database server, authentication service, or AI dependency.

---

## 📁 Project Structure

```text
fluvity/
│
├── public/
│   ├── assets/
│   ├── images/
│   ├── favicon.svg
│   └── icons.svg
│
├── src/
│   ├── app/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── shared/
│   │   └── ui/
│   │
│   ├── domain/
│   │
│   ├── features/
│   │   ├── api-map/
│   │   ├── endpoints/
│   │   ├── flows/
│   │   ├── import-openapi/
│   │   ├── projects/
│   │   └── schemas/
│   │
│   ├── layouts/
│   ├── theme/
│   ├── types/
│   ├── utils/
│   │
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
│
├── docs/
│   └── screenshots/
│
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 🚀 Getting Started

### Requirements

- Node.js 20+
- npm 10+

### Installation

```bash
git clone https://github.com/Manish-Kumar-Mishra/fluvity.git

cd fluvity

npm install
```

### Start Development Server

```bash
npm run dev
```

The application will be available at the local Vite development URL.

---

## 🔧 Available Scripts

| Command             | Description                            |
| ------------------- | -------------------------------------- |
| `npm run dev`       | Start development server               |
| `npm run build`     | Type-check and create production build |
| `npm run typecheck` | Run TypeScript checks                  |
| `npm run lint`      | Run Oxlint                             |
| `npm run preview`   | Preview production build               |

---

## 🔍 How It Works

Fluvity turns a raw OpenAPI specification into an interactive development workspace.

```text
OpenAPI Specification
          │
          ▼
     Import & Validate
          │
          ▼
    Project Workspace
          │
    ┌─────┼───────────┐
    ▼     ▼           ▼
Endpoints Schemas   API Map
    │                 │
    └────────┬────────┘
             ▼
        Flow Builder
```

This allows developers to move from a large OpenAPI document to a more understandable visual representation of the API.

---

## 🎯 Why Fluvity?

Large OpenAPI specifications can become difficult to understand when viewed only as raw JSON or YAML.

Fluvity focuses on making API contracts easier to **explore, understand, and communicate** by combining:

- Structured endpoint exploration
- Schema inspection
- Relationship visualization
- API flow modeling
- Local project organization

The goal is to provide a more visual way of understanding an API before writing or integrating application code.

---

## 🔐 Privacy & Local-First Architecture

OpenAPI specifications are processed directly in the browser.

Fluvity currently does not require:

- User accounts
- Backend authentication
- Database servers
- Server-side file uploads
- AI services

Project information is stored locally in the user's browser.

---

## 📌 Current Scope

Fluvity currently focuses on:

- OpenAPI exploration
- API contract inspection
- Schema understanding
- API relationship visualization
- Developer-defined API flows
- Local-first project management

Fluvity **does not currently execute API requests**. It is focused on understanding and modeling API specifications rather than acting as an API client.

---

## 👨‍💻 Author

**Manish Kumar Mishra**

Frontend Developer

Built with React, TypeScript, Vite, React Flow, Zustand, and modern frontend architecture.

---

## 📄 License

This project is currently maintained as a personal portfolio project.
