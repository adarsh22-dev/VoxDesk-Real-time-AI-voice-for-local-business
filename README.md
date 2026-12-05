# VoxDesk

VoxDesk is a SaaS starter for AI voice receptionists. Businesses can configure an agent to answer common questions, collect caller details, and handle appointment requests through a real-time voice experience.

## Features

- Business accounts with Supabase authentication
- AI agent setup, voice and business settings
- Services and FAQ management for agent context
- Appointment and conversation dashboards
- Live voice sessions powered by the OpenAI Realtime API
- Embeddable voice widget and interactive homepage demo
- Responsive dashboard with analytics

## Tech stack

- Next.js 14 (App Router) and React 18
- TypeScript and Tailwind CSS
- Supabase Auth and Postgres
- OpenAI Realtime API

## Requirements

- Node.js 20 or newer
- npm
- A Supabase project
- An OpenAI API key for live voice sessions

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env.local` file in the project root:

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
   OPENAI_API_KEY=your-openai-api-key

   # Optional
   OPENAI_REALTIME_MODEL=gpt-4o-realtime-preview
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   NEXT_PUBLIC_DEMO_BUSINESS_ID=
   ```

   Keep `.env.local` private. Never expose `SUPABASE_SERVICE_ROLE_KEY` in browser code or commit it to source control.

3. Set up the database:

   - Open your Supabase project's SQL Editor.
   - Run [`supabase/schema.sql`](./supabase/schema.sql).
   - In Supabase Auth settings, configure the local site URL as `http://localhost:3000` and add your production URL when deploying.

   The schema creates the application tables and row-level security policies, installs a signup trigger for new users, and backfills a business profile and default agent for existing accounts that are missing them. It is safe to rerun when applying this update.

4. Start the development server:

   ```bash
   npm run dev
   ```

   Visit [http://localhost:3000](http://localhost:3000).

## Using the app

Create an account, then use the dashboard to configure your business and receptionist. Add services and FAQs so the agent has information to use when answering callers. The dashboard also includes appointments, conversations, analytics, settings, and voice-widget configuration.

The homepage demo uses sample conversations by default. To enable the live demo call and homepage widget, set `NEXT_PUBLIC_DEMO_BUSINESS_ID` to the ID of an existing business in your Supabase database. Live calls also require a valid `OPENAI_API_KEY`.

## npm scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production server |
| `npm run lint` | Run Next.js lint checks |
| `npm run type-check` | Check TypeScript types |

## Deployment

Deploy to a platform that supports Next.js. Add the required environment variables from `.env.local` to the deployment environment, run the production build, and configure the production URL in Supabase Auth. Keep the Supabase service-role key and OpenAI API key server-side.
