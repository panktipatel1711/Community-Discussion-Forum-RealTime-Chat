# 🚀 Real-Time Community Discussion Forum & Chat Workspace

A production-grade, highly scalable **Full-Stack Monorepo Application** featuring threads, community discussions, and instantaneous real-time messaging workflows. Built with a decentralized micro-architecture split across independent multi-tier workspaces.

---

## 🛠️ Tech Stack & Architecture Matrix

- **Frontend Core:** Next.js 14 (App Router), Tailwind CSS, React Context hooks.
- **Backend API Engine:** NestJS (TypeScript framework), Passport.js, JWT Authentication.
- **Real-Time Tunnel:** Node.js standalone WebSockets gateway server (`socket.io`).
- **Database Layers:** PostgreSQL (Hosted globally via serverless **Neon.tech Cloud**), Prisma ORM client execution layer.
- **Monorepo Engine:** NPM Workspaces structural dependency system.

---

## 📂 Project Workspace Structure

```text
├── apps/
│   ├── web/          # Next.js 14 Frontend Portal (Port 3000)
│   ├── api/          # NestJS Core Business Logic API (Port 3001)
│   └── ws/           # Standalone WebSocket Real-Time Chat Engine (Port 4001)
├── packages/
│   └── prisma/       # Consolidated Database Schema Management
├── package.json      # Monorepo Workspaces Orchestrator Config
└── .env              # Environment Configuration Settings 
