import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { name: '10:00', latency: 120, tokens: 40 },
  { name: '10:05', latency: 132, tokens: 80 },
  { name: '10:10', latency: 101, tokens: 120 },
  { name: '10:15', latency: 154, tokens: 90 },
  { name: '10:20', latency: 190, tokens: 250 },
  { name: '10:25', latency: 170, tokens: 180 },
  { name: '10:30', latency: 125, tokens: 60 },
];

const Metrics: React.FC = () => {
  return (
    <div className="w-full h-48 bg-slate-900/50 rounded-lg p-4 border border-slate-800">
      <h3 className="text-xs font-mono text-slate-400 mb-4 uppercase tracking-wider">System Latency (ms)</h3>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="name" stroke="#475569" fontSize={10} tickLine={false} />
          <YAxis stroke="#475569" fontSize={10} tickLine={false} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '12px' }}
            itemStyle={{ color: '#e2e8f0' }}
          />
          <Area type="monotone" dataKey="latency" stroke="#818cf8" fillOpacity={1} fill="url(#colorLatency)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default Metrics;