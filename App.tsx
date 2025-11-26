import React, { useState, useEffect, useRef } from 'react';
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Terminal, LayoutDashboard, Send, Activity, Shield, Box, Cpu } from 'lucide-react';
import { AgentStatus, Message, AgentLog } from './types';
import { INITIAL_PLAN } from './constants';
import { agentService } from './services/geminiService';
import PlanViewer from './components/PlanViewer';
import Metrics from './components/Metrics';

const ActionLog: React.FC<{ logs: AgentLog[] }> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="bg-slate-950 font-mono text-xs md:text-sm p-4 h-full overflow-y-auto scrollbar-thin border border-slate-800 rounded-lg shadow-inner">
      <div className="mb-2 text-slate-500 border-b border-slate-800 pb-2">root@agent-prototype:~# tail -f /var/log/agent.log</div>
      {logs.length === 0 && <div className="text-slate-600 italic">Waiting for agent activity...</div>}
      {logs.map((log) => (
        <div key={log.id} className="mb-2 break-all">
          <span className="text-slate-500">[{log.timestamp}]</span>
          <span className={`mx-2 font-bold ${
            log.type === 'info' ? 'text-blue-400' :
            log.type === 'tool' ? 'text-yellow-400' :
            log.type === 'success' ? 'text-emerald-400' :
            'text-red-400'
          }`}>
            {log.type.toUpperCase()}
          </span>
          <span className="text-slate-300">{log.message}</span>
          {log.details && (
            <div className="ml-4 mt-1 pl-2 border-l-2 border-slate-800 text-slate-500 whitespace-pre-wrap">
              {log.details}
            </div>
          )}
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
};

const ChatInterface: React.FC<{ 
  messages: Message[], 
  status: AgentStatus, 
  onSend: (text: string) => void 
}> = ({ messages, status, onSend }) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && status !== AgentStatus.THINKING && status !== AgentStatus.EXECUTING) {
      onSend(input);
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 rounded-lg border border-slate-800 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/50 backdrop-blur flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${status === AgentStatus.IDLE ? 'bg-emerald-500' : 'bg-yellow-500 animate-pulse'}`} />
          <span className="text-sm font-medium text-slate-200">Orchestrator V0.1</span>
        </div>
        <div className="text-xs text-slate-500 font-mono">gemini-2.5-flash</div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-2">
            <Box className="w-8 h-8 opacity-50" />
            <p className="text-sm">Ready to orchestrate tasks.</p>
          </div>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-slate-800 text-slate-200 rounded-bl-none'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {status === AgentStatus.THINKING && (
          <div className="flex justify-start">
            <div className="bg-slate-800/50 rounded-2xl px-4 py-3 rounded-bl-none flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}/>
              <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}/>
              <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}/>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 bg-slate-900 border-t border-slate-800">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={status !== AgentStatus.IDLE}
            placeholder={status !== AgentStatus.IDLE ? "Agent is processing..." : "Ask the agent to perform a task..."}
            className="w-full bg-slate-950 text-slate-200 rounded-lg pl-4 pr-12 py-3 border border-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed placeholder-slate-600"
          />
          <button 
            type="submit"
            disabled={!input.trim() || status !== AgentStatus.IDLE}
            className="absolute right-2 top-2 p-1.5 text-blue-500 hover:text-blue-400 disabled:text-slate-700 transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-20 lg:w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 transition-all">
        <div>
          <div className="h-16 flex items-center justify-center lg:justify-start lg:px-6 border-b border-slate-800">
            <Shield className="w-6 h-6 text-blue-500" />
            <span className="hidden lg:block ml-3 font-bold text-lg tracking-tight">Agent<span className="text-slate-500">Proto</span></span>
          </div>
          <nav className="p-4 space-y-2">
            <Link to="/" className={`flex items-center p-3 rounded-lg transition-colors ${isActive('/') ? 'bg-blue-600/10 text-blue-400' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
              <LayoutDashboard className="w-5 h-5" />
              <span className="hidden lg:block ml-3 font-medium">Dashboard</span>
            </Link>
            <Link to="/plan" className={`flex items-center p-3 rounded-lg transition-colors ${isActive('/plan') ? 'bg-blue-600/10 text-blue-400' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
              <Activity className="w-5 h-5" />
              <span className="hidden lg:block ml-3 font-medium">Plan & Specs</span>
            </Link>
          </nav>
        </div>
        <div className="p-4 border-t border-slate-800 hidden lg:block">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-white text-xs">A</div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">Engineer User</p>
              <p className="text-xs text-slate-500 truncate">admin@agent.local</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {children}
      </main>
    </div>
  );
};

const Dashboard: React.FC<{
  messages: Message[],
  logs: AgentLog[],
  status: AgentStatus,
  onSend: (text: string) => void
}> = ({ messages, logs, status, onSend }) => {
  return (
    <div className="flex-1 p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
      {/* Left Column: Chat */}
      <div className="lg:col-span-7 flex flex-col h-full min-h-[500px]">
        <ChatInterface messages={messages} status={status} onSend={onSend} />
      </div>

      {/* Right Column: Logs & Metrics */}
      <div className="lg:col-span-5 flex flex-col h-full gap-6 min-h-0">
         <div className="flex items-center gap-2 text-slate-400 mb-[-1rem]">
            <Cpu className="w-4 h-4" />
            <span className="text-xs font-mono uppercase tracking-wider">System Internals</span>
         </div>
        <div className="flex-1 min-h-0 bg-slate-900 rounded-lg border border-slate-800 flex flex-col overflow-hidden">
          <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-mono text-slate-400">Action Logs</span>
          </div>
          <ActionLog logs={logs} />
        </div>
        <div className="shrink-0">
          <Metrics />
        </div>
      </div>
    </div>
  );
};

const PlanPage: React.FC = () => {
  return (
    <div className="flex-1 overflow-hidden flex flex-col">
       <div className="p-6 border-b border-slate-800 bg-slate-900/50">
        <h1 className="text-2xl font-bold text-slate-100">Project Plan: Agent Prototype</h1>
        <p className="text-slate-400 mt-1">Milestones, deliverables, and architecture validation.</p>
      </div>
      <div className="flex-1 p-6 overflow-hidden">
        <PlanViewer steps={INITIAL_PLAN} />
      </div>
    </div>
  );
};

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '0', role: 'assistant', content: 'Agent Prototype initialized. I am ready to assist with tasks or run system checks.', timestamp: Date.now() }
  ]);
  const [logs, setLogs] = useState<AgentLog[]>([
    { id: '0', type: 'info', message: 'System boot sequence initiated', timestamp: new Date().toLocaleTimeString() },
    { id: '1', type: 'success', message: 'FastAPI Mock Server connected', timestamp: new Date().toLocaleTimeString() }
  ]);
  const [status, setStatus] = useState<AgentStatus>(AgentStatus.IDLE);

  const addLog = (type: AgentLog['type'], message: string, details?: string) => {
    setLogs(prev => [...prev, {
      id: Date.now().toString() + Math.random(),
      type,
      message,
      details,
      timestamp: new Date().toLocaleTimeString()
    }]);
  };

  const handleSendMessage = async (text: string) => {
    // 1. Add User Message
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    
    // 2. Set Status
    setStatus(AgentStatus.THINKING);
    
    try {
      // 3. Call Agent Service
      const responseText = await agentService.sendMessage(text, (type, msg, details) => {
        addLog(type, msg, details);
        if (type === 'tool') setStatus(AgentStatus.EXECUTING);
        if (type === 'info') setStatus(AgentStatus.THINKING);
      });

      // 4. Add Assistant Message
      const botMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: responseText, timestamp: Date.now() };
      setMessages(prev => [...prev, botMsg]);
      setStatus(AgentStatus.IDLE);

    } catch (error) {
      addLog('error', 'Failed to communicate with Agent core', String(error));
      const errorMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: "I encountered a critical error processing your request. Check logs for details.", timestamp: Date.now() };
      setMessages(prev => [...prev, errorMsg]);
      setStatus(AgentStatus.ERROR);
    }
  };

  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard messages={messages} logs={logs} status={status} onSend={handleSendMessage} />} />
          <Route path="/plan" element={<PlanPage />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}