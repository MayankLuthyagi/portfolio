# Mayank Luthyagi — Personal Portfolio

A full-stack developer portfolio and personal platform built with Next.js and TypeScript. It brings together my professional journey, selected projects, technical writing, consultation bookings, and a private dashboard with AI, analytics, and content-management tools.

**Live website:** [mayankluthyagi.com](https://mayankluthyagi.com)

## Highlights

- Interactive portfolio with experience, education, skills, services, and project showcases
- Blog publishing with SEO metadata, Open Graph support, sitemap generation, and active/draft states
- Consultation-request workflow with validation, database storage, and email notifications
- Authenticated dashboard with signed sessions and rate-limited API routes
- Multi-provider AI chat with saved sessions, web-search support, token tracking, and cost analytics
- Provider and model configuration with pricing and usage statistics
- Cryptocurrency watchlist, current pricing, and historical charts
- Responsive interface with map, chart, and media components
- Vercel Analytics and Speed Insights integration

## Technology

| Area | Tools |
| --- | --- |
| Framework | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS 4, PostCSS |
| Data | MongoDB |
| Authentication | Signed session cookies, bcrypt |
| Email and scheduling | Resend, Google APIs |
| AI and search | Multiple model providers, Tavily, DuckDuckGo fallback |
| Visualization | Chart.js, React Chart.js 2, Leaflet |
| Deployment insights | Vercel Analytics, Vercel Speed Insights |

## Project Structure

```text
src/
├── app/                 # Pages, layouts, metadata, and API routes
├── components/          # Portfolio, navigation, dashboard, and UI components
└── lib/                 # Database, sessions, models, services, and utilities
public/                  # Images, logos, blog media, and project thumbnails
scripts/                 # Local maintenance and data scripts
```

## Getting Started

### Prerequisites

- Node.js and npm
- A MongoDB database
- Credentials for any optional integrations you want to enable

### Installation

```bash
git clone https://github.com/MayankLuthyagi/personal.git
cd personal
npm install
```

Create a local environment file from the provided example:

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Fill in the required values, then start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Purpose | Required |
| --- | --- | --- |
| `MONGODB_URI` | MongoDB connection string | Yes |
| `MONGODB_DNS_SERVERS` | Optional DNS fallback for local MongoDB SRV resolution | No |
| `SESSION_SECRET` | Random session-signing secret of at least 32 characters | Yes |
| `NEXT_PUBLIC_BASE_URL` | Public application URL | Yes |
| `ADMIN_EMAIL` | Destination for consultation notifications | Recommended |
| `RESEND_API_KEY` | Transactional email delivery | For email features |
| `TAVILY_API_KEY` | Enhanced AI web-search results | No |
| `GOOGLE_CLIENT_ID` | Google OAuth client identifier | For Google integration |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | For Google integration |
| `GOOGLE_REFRESH_TOKEN` | Google OAuth refresh token | For Google integration |
| `GOOGLE_CALENDAR_ID` | Calendar used by scheduling features | For calendar features |

Never commit `.env`, `.env.local`, access tokens, API keys, or production credentials. Environment files are ignored by Git except for `.env.example`.

## Available Commands

```bash
npm run dev      # Start the development server
npm run build    # Create a production build
npm run start    # Start the production server
npm run lint     # Run ESLint
```

## Deployment

The application is designed for deployment on Vercel. Add the required environment variables in the deployment project settings and use the standard Next.js build command.

## Security

- Administrative routes require an authenticated session.
- Sensitive configuration is read from environment variables.
- Login, booking, and other public-facing endpoints use request validation and rate limiting.
- If you discover a security issue, please report it privately rather than opening a public issue.

## License

No open-source license is currently included. Unless a license is added, all rights are reserved.
