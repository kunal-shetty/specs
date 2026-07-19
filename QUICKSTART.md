# Specs - Quick Start Guide

## 30-Second Setup

```bash
# 1. Install dependencies
pnpm install

# 2. Create database
createdb codegen

# 3. Initialize schema
npx ts-node scripts/init-db.ts

# 4. Set environment
cp .env.example .env.local
# Edit .env.local and add your OPENAI_API_KEY

# 5. Start development
pnpm dev

# Open browser to http://localhost:3000
```

## First Generation

1. **Create a Session**
   - Click "New Session" button
   - Enter: "Todo App" (Project Name)
   - Enter: "Build a React todo app with Node.js backend" (Description)
   - Click "Create"

2. **Start Generation**
   - Type in the prompt box: "Build a responsive todo application with user authentication, task management, and dark mode"
   - Click "Generate"
   - Watch the 6 agents work through the pipeline

3. **View Results**
   - See real-time progress in the center panel
   - View generated code on the right side
   - Copy individual files or Export entire project as ZIP

## What You Get

- **Manager**: Requirements parsing + tech stack selection
- **Planner**: Architecture design + file structure
- **Backend**: Complete API implementation
- **Frontend**: React components + hooks
- **Reviewer**: Quality assurance + security checks
- **Tester**: Test suites + test cases

## Key Files

| File | Purpose |
|------|---------|
| `app/page.tsx` | Main application interface |
| `lib/orchestrator.ts` | Agent execution engine |
| `lib/agent-prompts.ts` | System prompts for all agents |
| `components/*` | React UI components |
| `lib/store.ts` | State management |

## Common Commands

```bash
# Development
pnpm dev                    # Start dev server
pnpm build                  # Production build
pnpm start                  # Run production

# Database
npx ts-node scripts/init-db.ts  # Reset database
psql codegen                     # Connect to DB

# Utilities
pnpm lint                   # Run linter
```

## Next Steps

1. **Get OpenAI API Key**: https://platform.openai.com/api-keys
2. **Add to `.env.local`**: `OPENAI_API_KEY=sk_...`
3. **Deploy to Vercel**: `git push` (auto-deploys)
4. **Scale Database**: Connect to Neon or Supabase

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Database error | Run `npx ts-node scripts/init-db.ts` |
| API key not found | Check `.env.local` file |
| Generation won't start | Ensure session is selected |
| Artifacts not showing | Try refreshing the page |

## Architecture Diagram

```
┌─────────────────┐
│   User Input    │
└────────┬────────┘
         │
    ┌────▼────┐
    │ Session │
    └────┬────┘
         │
    ┌────▼──────────┐
    │ Generation    │
    └────┬──────────┘
         │
    ┌────▼───────────────────┐
    │  Agent Orchestrator     │
    └────┬───────────────────┘
         │
    ┌────┴────┬─────┬────────┬────────┬────────┐
    │          │     │        │        │        │
   [1]        [2]   [3]     [4]      [5]      [6]
 Manager  Planner Backend Frontend Reviewer Tester
    │          │     │        │        │        │
    └────┬─────┴─────┴────────┴────────┴────────┘
         │
    ┌────▼────────┐
    │ Artifacts   │
    └────┬────────┘
         │
    ┌────▼──────────┐
    │ User Exports  │
    │ Project ZIP   │
    └───────────────┘
```

## Features

✓ Multi-agent pipeline with 6 sequential agents
✓ Real-time progress visualization
✓ Artifact viewer with syntax highlighting
✓ Export projects as ZIP archives
✓ Session management and history
✓ Professional dark mode UI
✓ Type-safe React + TypeScript
✓ PostgreSQL persistence
✓ Comprehensive error handling

## For Developers

The system is built with:
- **Next.js 16** - Full-stack React
- **TypeScript** - Type safety
- **Tailwind CSS** - Responsive design
- **Zustand** - State management
- **PostgreSQL** - Database
- **Vercel AI SDK** - LLM integration

See `IMPLEMENTATION.md` for complete technical details.

## Support

- Check README.md for full documentation
- Review IMPLEMENTATION.md for architecture details
- Check database logs: `psql codegen -c "SELECT * FROM generations;"`
- Check app logs in browser console (F12)

---

**Ready to generate AI code?** Start with: `pnpm dev` 🚀
