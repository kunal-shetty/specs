# Specs - AI Multi-Agent Code Generation Platform

A sophisticated AI-powered code generation system with 6 specialized agents that work sequentially to generate complete, reviewed, and tested codebases from natural language prompts.

## Features

- **Multi-Agent Pipeline**: 6 sequential agents (Manager → Planner → Backend → Frontend → Reviewer → Tester)
- **Real-time Streaming**: Watch agents work through your generation with live progress updates
- **Artifact Viewer**: View, copy, and syntax-highlight all generated code files
- **Session Management**: Save and manage multiple generation sessions
- **Export as ZIP**: Download complete generated projects ready to use
- **Professional UI**: Dark mode interface with comprehensive agent status tracking

## Architecture

### Frontend
- **Next.js 16** with React 19 and Turbopack
- **Zustand** for state management
- **Tailwind CSS** for responsive design
- **SyntaxHighlighter** for code display
- **JSZip** for project export

### Backend
- **Express.js** API routes (via Next.js API routes)
- **PostgreSQL** for persistent storage
- **BullMQ** for job queue management (optional, for scaling)
- **Claude AI** for agent execution via Vercel AI SDK

### Database Schema
- `sessions` - User code generation sessions
- `generations` - Individual generation runs
- `agent_outputs` - Per-agent execution results
- `artifacts` - Generated code files

## Getting Started

### Prerequisites
- Node.js 18+ and pnpm
- PostgreSQL database (local or remote)

### Installation

1. Install dependencies:
```bash
pnpm install
```

2. Set up environment variables:
```bash
cp .env.example .env.local
```

Update `.env.local` with:
- `DATABASE_URL`: PostgreSQL connection string
- `OPENAI_API_KEY`: Your API key (or use Vercel AI Gateway)

3. Initialize the database:
```bash
npx ts-node scripts/init-db.ts
```

4. Start the development server:
```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### Creating a Session
1. Click "New Session" in the sidebar
2. Enter a project name and description
3. Click "Create"

### Starting Generation
1. Enter your project requirements in the prompt box
2. Click "Generate"
3. Watch as 6 agents work sequentially to build your code

### Viewing Artifacts
- View generated code files in the right panel
- Click on different files to view their content
- Copy code with the copy button
- Download individual files

### Exporting Project
- Once generation completes, click "Export as ZIP"
- Download includes all generated code + package.json + README

## Agent Pipeline

### 1. Manager
Parses requirements and validates scope. Identifies tech stack, constraints, and breaks down requirements into specifications.

### 2. Planner
Designs overall architecture, file structure, component hierarchy, API endpoints, and data models.

### 3. Backend
Implements server-side code, API endpoints, database models, and business logic based on the plan.

### 4. Frontend
Builds React components, UI layouts, and integrates with backend APIs following the architecture.

### 5. Reviewer
Performs quality assurance, security checks, architecture compliance, and requirement coverage validation.

### 6. Tester
Creates comprehensive test suites (unit, integration, manual tests) and identifies edge cases.

## System Prompts

Each agent has a comprehensive system prompt that guides its specific role and outputs. All prompts are defined in `lib/agent-prompts.ts` and include:

- Detailed role descriptions
- Expected input/output formats (JSON)
- Guidelines for code quality
- Best practices and constraints

## API Endpoints

- `POST /api/sessions` - Create new session
- `GET /api/sessions` - List sessions
- `POST /api/generations` - Start code generation
- `GET /api/generations` - List generations
- `GET /api/artifacts` - Get artifacts for a generation

## Database Setup

### Local PostgreSQL

```bash
# Create database
createdb codegen

# Run initialization
npx ts-node scripts/init-db.ts
```

### Production (Neon, Supabase, etc.)

Update `DATABASE_URL` in environment variables with your cloud database connection string.

## Development

### Building for Production
```bash
pnpm build
pnpm start
```

### Code Structure
```
├── app/
│   ├── api/             # API routes
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Main page
├── components/          # React components
├── lib/
│   ├── db.ts            # Database connection
│   ├── types.ts         # TypeScript types
│   ├── store.ts         # Zustand store
│   ├── orchestrator.ts  # Agent orchestrator
│   └── agent-prompts.ts # System prompts
└── scripts/
    └── init-db.ts       # Database initialization
```

## Performance Notes

- Agent execution is sequential to ensure proper context passing
- Frontend streams updates via polling (WebSocket support planned)
- Database queries use indexes for fast lookups
- Large generations may take several minutes depending on API latency

## Limitations

### Current MVP
- View-only streaming (pause/edit/rerun features coming soon)
- Sequential agent execution (parallel agents planned)
- Polling-based updates (WebSocket planned)
- No user authentication (guest mode only)

### Future Enhancements
- Pause and resume generation runs
- Edit and rerun individual agents
- WebSocket real-time streaming
- User authentication and workspace management
- Advanced caching and optimization
- Custom agent roles

## Troubleshooting

### Database Connection Error
- Verify `DATABASE_URL` is correct
- Ensure PostgreSQL is running
- Check database user permissions

### Generation Not Starting
- Check that a session is selected
- Verify `OPENAI_API_KEY` is set
- Check browser console for errors

### Artifacts Not Showing
- Ensure generation completed successfully
- Check database contains artifact records
- Try refreshing the page

## Security Notes

- All database queries use parameterized inputs to prevent SQL injection
- API routes validate input before processing
- Session management is basic (no auth in MVP - guest only)
- Input validation and sanitization on all endpoints

## Contributing

This is a demonstration project. For production use:
1. Implement proper authentication
2. Add rate limiting
3. Set up monitoring and logging
4. Configure proper error handling
5. Add comprehensive test coverage

## License

MIT
