import React from 'react';
import { PlanStep } from '../types';
import { CheckCircle2, Circle, Clock } from 'lucide-react';

interface PlanViewerProps {
  steps: PlanStep[];
}

const PlanViewer: React.FC<PlanViewerProps> = ({ steps }) => {
  return (
    <div className="h-full overflow-y-auto scrollbar-thin pr-2">
      <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-slate-800 before:opacity-100">
        {steps.map((step) => (
          <div key={step.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
            
            {/* Icon */}
            <div className="flex items-center justify-center w-10 h-10 rounded-full border border-slate-800 bg-slate-950 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-xl z-10">
              {step.status === 'completed' && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
              {step.status === 'active' && <Clock className="w-5 h-5 text-blue-500 animate-pulse" />}
              {step.status === 'pending' && <Circle className="w-5 h-5 text-slate-600" />}
            </div>

            {/* Content Card */}
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-slate-800 bg-slate-900/50 shadow-sm hover:border-slate-700 transition-colors">
              <div className="flex items-center justify-between space-x-2 mb-1">
                <h3 className="font-semibold text-slate-200">{step.title}</h3>
                <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider font-bold ${
                  step.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400' :
                  step.status === 'active' ? 'bg-blue-500/10 text-blue-400' :
                  'bg-slate-700/30 text-slate-500'
                }`}>
                  {step.status}
                </span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PlanViewer;