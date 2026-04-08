# EdTech AI Email Briefing Backend

A production-grade student advisor assistant that synthesizes student data into AI-powered daily briefings delivered via email, with support for interactive reply commands.

## 🚀 Key Features
- **Intelligent Briefings**: Analyzes active students from Supabase and generates briefings using Claude-3-Sonnet.
- **Interactive Email Commands**: Advisors can reply with `1`, `2`, `3` for details, `CALL` to log attempts, `REF` for resources, and `DONE` to resolve cases.
- **Hardened Security**: Includes rate limiting, Helmet headers, and Resend webhook secret verification.
- **Production Observability**: Structured logging via Winston with Request ID tracing across all logs.
- **Flexible Architecture**: Command Registry pattern for easy feature expansion and decentralized prompt management.

## 🛠 Tech Stack
- **Runtime**: Node.js 20+ (ES Modules)
- **Language**: TypeScript
- **AI**: Anthropic Claude SDK
- **Database**: Supabase
- **Email**: Resend
- **Validation**: Zod (Runtime environment & payload validation)

## 📦 Setup & Installation

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configuration**:
   Copy `.env.example` to `.env` and fill in your API credentials.
   ```bash
   cp .env.example .env
   ```

3. **Database Schema**:
   Run the provided SQL in [supabase/seed.sql](./supabase/seed.sql) within your Supabase SQL Editor to initialize the tables.

4. **Run Development Server**:
   ```bash
   npm run dev
   ```

5. **Build for Production**:
   ```bash
   npm run build
   npm start
   ```

## 📡 API Endpoints

- `GET /health`: Deep-scan health check verifying system uptime and database connectivity.
- `GET /test-briefing`: Triggers a briefing to the first advisor.
  - Append `?preview=true` to view the generated HTML directly in your browser without sending an email.
- `POST /webhook/resend`: Inbound email handler (configured in Resend settings).

## 💬 Interaction Commands
Advisors can reply to any briefing email with the following commands:
- **`1`, `2`, or `3`**: Retrieve the full case briefing for the specific student.
- **`CALL`**: Log a phone call interaction for the primary student.
- **`REF`**: Receive a list of 7 primary campus referral resources.
- **`DONE`**: Mark the primary student status as "Resolved".
- **Natural Language**: Descriptions of calls/events will be automatically interpreted and logged to the correct student.

## 📁 Project Structure
- `src/controllers/`: HTTP request/response handling and validation.
- `src/services/`: Core business logic and external API integrations.
- `src/config/`: Centralized constants, prompts, and environment config.
- `src/jobs/`: Cron schedule management.
- `src/templates/`: Email HTML generation.

## 🛡 License
Internal Project - Monarch Labs Inc.
