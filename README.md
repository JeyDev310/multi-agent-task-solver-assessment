# Multi-Agent Task Solver

AI-powered business automation system that breaks down complex requests into specialized agent tasks with real-time progress tracking.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Add your OPENAI_API_KEY to .env.local

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the interface.

## 🏗️ Design Decisions

**Agent Architecture**: Modular system where specialized agents handle specific capabilities (data analysis, research, content generation) with shared state management.

**Real-time Updates**: WebSocket-based streaming for live progress tracking and immediate user feedback during long-running tasks.

**Error Recovery**: Built-in retry mechanisms at both agent and execution levels to handle API failures and network issues gracefully.

**Progressive Enhancement**: Interface adapts from simple input to detailed progress tracking, showing complexity only when needed.

## ⚡ Key Trade-offs (24h Constraint)

1. **Simulated Agents**: Mock agent system instead of actual LLM integrations - real implementation would require extensive prompt engineering and API orchestration.

2. **In-Memory State**: No persistence layer - executions reset on page refresh. Production would need Redis/database for session management.

3. **Basic WebSocket**: Simple connection simulation rather than robust WebSocket infrastructure with reconnection, heartbeats, and scaling.

4. **Limited Error Handling**: Basic retry logic without exponential backoff, circuit breakers, or sophisticated failure recovery patterns.

5. **No Authentication**: Open system without user management, rate limiting, or request history persistence across sessions.

## 🧪 Testing

```bash
# Test the interface
1. Enter a business request (e.g., "Analyze Q3 sales data")
2. Watch agents get assigned and execute tasks
3. Test error scenarios by disconnecting network
4. Try retry functionality on failed agents
5. Verify responsive design on mobile devices
```

**Test Scenarios**:
- Long requests (>500 chars) for complexity warnings
- Network disconnection during execution
- Agent failure and retry flows
- Mobile responsiveness and touch interactions

## 📁 Architecture

```
app/
├── page.tsx              # Main interface
├── api/agent-stream/     # WebSocket simulation
components/
├── connection-status.tsx # Network monitoring
├── results-display.tsx   # Execution results
├── error-display.tsx     # Error handling UI
hooks/
├── use-agent-stream.ts   # State management
lib/
├── agent-system.ts       # Agent logic
```

Built with Next.js 14, TypeScript, Tailwind CSS, and shadcn/ui components.
