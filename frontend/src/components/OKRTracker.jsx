import React from 'react';
import { Target, TrendingUp, CheckCircle, Percent } from 'lucide-react';

export default function OKRTracker({ okrs, onUpdateOkr }) {
  const handleProgressChange = (id, val) => {
    onUpdateOkr(id, parseInt(val, 10));
  };

  const avgProgress = okrs.length > 0 
    ? Math.round(okrs.reduce((acc, curr) => acc + curr.progress, 0) / okrs.length) 
    : 0;

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-nexus-card/45 border border-white/5 p-5 rounded-xl gap-4 glass-card">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-400" />
            Objetivos y Resultados Clave (OKRs)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Establece objetivos de alto impacto y monitorea el avance porcentual clave de tu startup.</p>
        </div>
        <div className="bg-[#12121e]/80 border border-white/5 px-4 py-2 rounded-xl text-xs flex items-center gap-2.5 shrink-0 self-stretch sm:self-auto justify-between">
          <span className="text-slate-400 font-mono">PROGRESO PROMUNDIAL:</span>
          <span className="text-sm font-bold text-indigo-400 font-mono">{avgProgress}%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main List (2/3 width) */}
        <div className="lg:col-span-2 space-y-4">
          {okrs.map((okr) => (
            <div 
              key={okr.id} 
              className="glass-card p-5 rounded-xl border border-white/5 space-y-4 hover:border-white/10 transition-all"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xs font-bold text-slate-200">{okr.title}</h3>
                  <span className="text-[10px] text-slate-500 font-mono mt-1 block">Meta: {okr.target}</span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  okr.progress >= 80 ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-900/35' :
                  okr.progress >= 50 ? 'bg-indigo-950/30 text-indigo-400 border border-indigo-900/35' :
                  'bg-slate-900/50 text-slate-400 border border-white/5'
                }`}>
                  {okr.progress === 100 ? 'Completado' : `${okr.progress}% Progreso`}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="w-full bg-slate-950 border border-white/5 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-indigo-500 to-pink-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${okr.progress}%` }}
                  ></div>
                </div>
                
                {/* Drag Slider to change progress */}
                <div className="flex items-center gap-3.5 pt-2 border-t border-white/5/40 mt-1">
                  <span className="text-[9px] text-slate-500 font-mono uppercase tracking-wider">Ajustar Progreso</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={okr.progress}
                    onChange={(e) => handleProgressChange(okr.id, e.target.value)}
                    className="flex-1 accent-indigo-500 bg-slate-900 h-1.5 rounded outline-none cursor-pointer"
                  />
                  <span className="text-[10px] font-mono font-bold text-slate-400 w-8 text-right">{okr.progress}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* OKRs Guide (1/3 width) */}
        <div className="space-y-6">
          <div className="glass-card p-5 rounded-xl border border-white/5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <TrendingUp className="w-4.5 h-4.5 text-indigo-400" />
              Metodología OKR
            </h3>
            
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Los OKRs son un marco de establecimiento de objetivos que fomenta la alineación, el enfoque y el crecimiento continuo.
            </p>

            <div className="space-y-3 font-mono text-[9px] leading-relaxed text-slate-500">
              <div className="bg-slate-900/60 p-3 rounded-lg border border-white/5 space-y-1">
                <span className="font-bold text-slate-300 block">Objetivos (O)</span>
                <p>Descripciones cualitativas, motivadoras e inspiradoras sobre lo que deseas lograr.</p>
              </div>
              <div className="bg-slate-900/60 p-3 rounded-lg border border-white/5 space-y-1">
                <span className="font-bold text-slate-300 block">Resultados Clave (KRs)</span>
                <p>Métricas cuantitativas e inequívocas que indican si estás avanzando hacia el objetivo.</p>
              </div>
            </div>

            <div className="bg-emerald-950/20 border border-emerald-900/30 rounded-xl p-3.5 flex gap-2.5">
              <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] text-emerald-400 font-bold block">Tasa de Éxito Recomendada</span>
                <p className="text-[10px] text-slate-450 leading-normal mt-0.5">
                  Completar entre el 70% y el 80% de un OKR se considera un éxito rotundo. Las metas deben ser ambiciosas.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
