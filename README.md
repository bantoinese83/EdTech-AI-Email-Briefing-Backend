# 🎓 EdTech AI: Advisor Briefing Assistant

A production-hardened student advisor assistant that synthesizes student data into AI-powered morning briefings and handles interactive task logging via email.

---

## 🌟 Executive Overview (Non-Technical)
This system acts as a **Digital Chief of Staff** for academic advisors:
1.  **Morning Game Plan**: Every morning (7:45 AM CT), it scans the database and sends a concise email briefing of students requiring attention.
2.  **Frictionless Actions**: Advisors can **reply** directly to the email to log calls, resolve cases, or view biographies—no separate app or login required.
3.  **Conversational Intelligence**: The AI (Claude-3) understands natural language, allowing advisors to simply type "I met with John today" to log a note automatically.

### 📧 The Advisor "Quick-Reply" Guide
Advisors interact with the system by replying to their daily briefing email:

| You Type | Action Taken |
| :--- | :--- |
| **`1`**, **`2`**, or **`3`** | Receive a reply with the full case history for that student. |
| **`CALL`** | Logs a "Phone Call Attempt" in the student's log. |
| **`DONE`** | Closes the current student case and marks it as "Resolved". |
| **`REF`** | Sends an instant list of Campus Resources (Health, Career, etc.). |

---

## 🛠 Engineering Specification (Technical)

### **The Architecture**
- **Language**: TypeScript (Node 20+ ESM)
- **Framework**: Express.js
- **Database**: Supabase (PostgreSQL)
- **AI Integration**: Anthropic SDK (Claude-3-Sonnet)
- **Delivery**: Resend (Transactional Email & Webhooks)

### **Quality & Scalability Features**
- **Command Registry Pattern**: Decoupled command routing allows for horizontal scaling of features without increasing cyclomatic complexity.
- **Strict Data Hardening**: Used **Zod** for runtime validation of environment variables and AI-generated JSON outputs to ensure zero runtime crashes.
- **Enterprise Observability**: Integrated **Winston** structured logging with Request/Correlation ID tracing across all services.
- **Security Headers & Limits**: Implemented **Helmet**, **CORS**, and **Express-Rate-Limit**, plus **HMAC-style secret verification** for incoming webhooks.

---

## 📥 Setup & Deployment

### 1. Environment Configuration
Copy `.env.example` to `.env` and provide your credentials. The system will perform a "Deep Health Check" on startup to verify these.
```bash
cp .env.example .env
```

### 2. Local Development
```bash
npm install
npm run dev   # Starts with hot-reload and branded TUI
npm test      # Executes Vitest unit & integration suite (9/9 passing)
```

### 3. Verification Modes
- **UI Preview**: Navigate to `http://localhost:3000/test-briefing?preview=true` to render the responsive HTML email template directly in your browser without sending a real email.
- **Health Check**: `GET /health` provides a deep-scan of database connectivity and system uptime.

---

## 📁 Project Structure
- `src/controllers/`: Request orchestration and Zod-based validation.
- `src/services/`: Core business logic (Briefing, Webhook Hub, Claude Interface).
- `src/config/`: Centralized source of truth for prompts, constants, and credentials.
- `src/jobs/`: Orchestrated CRON schedules.

**Maintained by**: Monarch Labs Inc.
