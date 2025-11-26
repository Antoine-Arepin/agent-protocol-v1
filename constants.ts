import { PlanStep } from './types';

export const INITIAL_PLAN: PlanStep[] = [
  {
    id: '0',
    title: 'Step 0: Clarify',
    status: 'completed',
    description: 'Assumptions made: Python runtime, unspecified LLM, file-based config. Goal: Minimal prototype.'
  },
  {
    id: '1',
    title: 'Step 1: Define Success',
    status: 'completed',
    description: 'Defined acceptance tests A1-A4 (Health, Response, Tests, Docs).'
  },
  {
    id: '2',
    title: 'Step 2: High-level Plan',
    status: 'completed',
    description: 'Milestones 1-6 defined. Artifacts: Repo layout, LLMClient, AgentOrchestrator.'
  },
  {
    id: '3',
    title: 'Step 3: Prototype & Test',
    status: 'active',
    description: 'Scaffold created. Mock LLM, ToolAdapter, and FastAPI app skeleton implemented.'
  },
  {
    id: '4',
    title: 'Step 4: Analyze & Adapt',
    status: 'pending',
    description: 'Integrate real LLM (Gemini), add vector store, refine auth.'
  },
  {
    id: '5',
    title: 'Step 5: Iteration',
    status: 'pending',
    description: 'Run acceptance tests with real semantics. Optimize latency.'
  },
  {
    id: '6',
    title: 'Step 6: Finalize',
    status: 'pending',
    description: 'Package Dockerfile, finalize docs, handoff.'
  }
];

export const SYSTEM_INSTRUCTION = `
You are the "Agent Prototype" described in the technical plan. 
You are an intelligent orchestrator designed to help users with tasks by using tools.
Your personality is professional, concise, and technical.

You have access to the following tools:
1. "search_documentation": Simulates searching the vector database/documentation.
2. "check_system_health": Checks the health of the agent system.

When a user asks a question:
1. If it requires knowledge outside of your immediate context, call "search_documentation".
2. If it asks about status, call "check_system_health".
3. Otherwise, answer directly.

Always maintain the persona of the Python-based Agent Prototype v0.1.
`;
