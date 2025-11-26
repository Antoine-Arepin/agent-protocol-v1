export enum AgentStatus {
  IDLE = 'IDLE',
  THINKING = 'THINKING',
  EXECUTING = 'EXECUTING',
  ERROR = 'ERROR'
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface AgentLog {
  id: string;
  type: 'info' | 'tool' | 'success' | 'error' | 'step';
  message: string;
  timestamp: string;
  details?: string;
}

export interface PlanStep {
  id: string;
  title: string;
  status: 'pending' | 'active' | 'completed';
  description: string;
}

export interface ToolCallData {
  name: string;
  args: Record<string, any>;
  id: string;
}