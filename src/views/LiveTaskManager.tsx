import React, { useState } from 'react';
import { useSage } from '../context/SageContext';

type ProcFilter = 'all' | 'sage' | 'workload' | 'system';

export const LiveTaskManager: React.FC = () => {
  const { processes, performProcessAction } = useSage();
  const [filter, setFilter] = useState<ProcFilter>('all');
  const [selectedPid, setSelectedPid] = useState(4102);

  const visible = filter === 'all' ? processes : processes.filter((p) => p.group === filter);
  const selected = processes.find((p) => p.pid === selectedPid) || processes[0];

  const filters: { id: ProcFilter; label: string }[] = [
    { id: 'all', label: `All (${processes.length})` },
    { id: 'sage', label: `SAGE Services (${processes.filter((p) => p.group === 'sage').length})` },
    { id: 'workload', label: `Background Workloads (${processes.filter((p) => p.group === 'workload').length})` },
    { id: 'system', label: `System Protected (${processes.filter((p) => p.group === 'system').length})` },
  ];

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg border-b border-outline-variant pb-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-secondary-container text-on-secondary-container border border-secondary font-mono text-mono-sm uppercase whitespace-nowrap">
              PROCFS: /proc/[pid]/task
            </span>
            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-primary-container text-on-primary-container border border-primary font-mono text-mono-sm uppercase whitespace-nowrap">
              SAFE WORKLOAD CONTROLS
            </span>
          </div>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface tracking-tight">
            LIVE TASK MANAGER — PROCESS &amp; THREAD INSPECTOR
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Inspect SAGE inference services separately from background workloads, with thread-level affinity and safe lifecycle controls.
          </p>
        </div>

        <div className="flex flex-wrap gap-gutter-sm">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-gutter-md py-gutter-xs rounded font-label text-label-md transition-colors whitespace-nowrap ${
                filter === f.id
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      {/* Process Table + Deep Inspector */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        <article className="xl:col-span-7 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-surface">Active Processes</h2>
            <span className="font-mono text-mono-sm text-secondary">MEASURED · CLICK ROW TO INSPECT</span>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-high border-b border-outline-variant">
                <tr>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">PID</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Process Name</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Status</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">CPU %</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">RAM (RSS)</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Threads</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">R/W I/O</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Runtime</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Prio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant font-mono text-mono-sm">
                {visible.map((p) => {
                  const sel = p.pid === selected.pid;
                  const stCls =
                    p.status === 'RUNNING' || p.status === 'OBSERVING'
                      ? 'text-secondary'
                      : p.status === 'BOUNDED' || p.status === 'PAUSED'
                      ? 'text-warning'
                      : p.status === 'STOPPED'
                      ? 'text-error'
                      : 'text-on-surface-variant';
                  return (
                    <tr
                      key={p.pid}
                      onClick={() => setSelectedPid(p.pid)}
                      className={`cursor-pointer transition-colors ${sel ? 'bg-surface-container-high' : 'hover:bg-surface-container-high/50'}`}
                    >
                      <td className="px-gutter-sm py-gutter-xs text-on-surface-variant tabular-nums">{p.pid}</td>
                      <td className={`px-gutter-sm py-gutter-xs ${p.group === 'sage' ? 'text-primary' : 'text-on-surface'}`}>{p.name}</td>
                      <td className={`px-gutter-sm py-gutter-xs ${stCls}`}>{p.status}</td>
                      <td className="px-gutter-sm py-gutter-xs tabular-nums">{p.cpu}</td>
                      <td className="px-gutter-sm py-gutter-xs tabular-nums">{p.rss}</td>
                      <td className="px-gutter-sm py-gutter-xs tabular-nums">{p.threads}</td>
                      <td className="px-gutter-sm py-gutter-xs text-on-surface-variant tabular-nums whitespace-nowrap">{p.io}</td>
                      <td className="px-gutter-sm py-gutter-xs text-on-surface-variant tabular-nums">{p.runtime}</td>
                      <td className="px-gutter-sm py-gutter-xs tabular-nums">{p.prio}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </article>

        <article className="xl:col-span-5 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-start justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
            <div className="min-w-0">
              <h2 className="font-headline text-headline-md text-on-surface truncate">
                {selected.name} (PID {selected.pid})
              </h2>
              <p className="font-mono text-mono-sm text-on-surface-variant truncate">{selected.cmd}</p>
            </div>
            <span className="px-gutter-sm py-gutter-xs rounded-sm bg-primary-container text-on-primary-container font-mono text-mono-sm shrink-0">
              {selected.group === 'sage' ? 'SAGE SERVICE' : selected.group === 'workload' ? 'WORKLOAD' : 'SYSTEM PROTECTED'}
            </span>
          </header>

          {selected.group !== 'system' ? (
            <div className="flex flex-wrap items-center gap-gutter-xs">
              <button type="button" onClick={() => performProcessAction(selected.pid, 'start')} className="px-gutter-sm py-gutter-xs rounded-sm bg-secondary-container text-on-secondary-container border border-secondary font-label text-label-sm">
                Start
              </button>
              <button type="button" onClick={() => performProcessAction(selected.pid, 'pause')} className="px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-high border border-outline-variant font-label text-label-sm text-on-surface hover:border-outline">
                Pause (SIGSTOP)
              </button>
              <button type="button" onClick={() => performProcessAction(selected.pid, 'resume')} className="px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-high border border-outline-variant font-label text-label-sm text-on-surface hover:border-outline">
                Resume (SIGCONT)
              </button>
              <button type="button" onClick={() => performProcessAction(selected.pid, 'restart')} className="px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-high border border-outline-variant font-label text-label-sm text-primary hover:border-primary">
                Restart
              </button>
              <button type="button" onClick={() => performProcessAction(selected.pid, 'stop')} className="px-gutter-sm py-gutter-xs rounded-sm bg-error-container text-on-error-container border border-error font-label text-label-sm">
                Stop (SIGTERM)
              </button>
            </div>
          ) : (
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm font-body text-body-sm text-on-surface-variant">
              System daemon protected: lifecycle termination is disabled from the dashboard.
            </div>
          )}

          <div className="grid grid-cols-2 gap-gutter-sm font-mono text-mono-sm">
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm">
              <span className="text-on-surface-variant block">Parent PID / Children</span>
              <strong className="text-on-surface">{selected.ppid}</strong>
            </div>
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm">
              <span className="text-on-surface-variant block">CPU Affinity Mask</span>
              <strong className="text-primary">{selected.aff}</strong>
            </div>
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm">
              <span className="text-on-surface-variant block">RSS / VMS</span>
              <strong className="text-on-surface">{selected.rssVms}</strong>
            </div>
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm">
              <span className="text-on-surface-variant block">PSS / USS</span>
              <strong className="text-secondary">{selected.pssUss}</strong>
            </div>
          </div>

          <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Thread-to-Logical-CPU Scheduling Map</span>
              <span className="font-mono text-mono-sm text-secondary">AFFINITY &amp; STATE</span>
            </div>
            <svg viewBox="0 0 420 118" className="w-full h-auto" role="img" aria-label="Software Threads mapped to Hardware Logical CPUs">
              <rect x="6" y="8" width="142" height="22" rx="3" fill="#111815" stroke="#414845" strokeWidth="1" />
              <text x="12" y="22" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">TID 4102 · main-loop [S]</text>
              <rect x="6" y="34" width="142" height="22" rx="3" fill="#111815" stroke="#43C98B" strokeWidth="1.25" />
              <text x="12" y="48" fill="#43C98B" fontFamily="JetBrains Mono, monospace" fontSize="9">TID 4104 · ort-0 [R 8.4%]</text>
              <rect x="6" y="60" width="142" height="22" rx="3" fill="#111815" stroke="#43C98B" strokeWidth="1.25" />
              <text x="12" y="74" fill="#43C98B" fontFamily="JetBrains Mono, monospace" fontSize="9">TID 4105 · ort-1 [R 7.9%]</text>
              <rect x="6" y="86" width="142" height="22" rx="3" fill="#111815" stroke="#A3B86A" strokeWidth="1" />
              <text x="12" y="100" fill="#D5EC98" fontFamily="JetBrains Mono, monospace" fontSize="9">TID 4106 · ort-2 [S 4.1%]</text>

              <path d="M148,19 C190,19 225,19 272,19" stroke="#414845" strokeWidth="1.25" strokeDasharray="3 2" fill="none" />
              <path d="M148,45 C195,45 225,19 272,19" stroke="#43C98B" strokeWidth="1.75" fill="none" />
              <path d="M148,71 C195,71 225,45 272,45" stroke="#43C98B" strokeWidth="1.75" fill="none" />
              <path d="M148,97 C195,97 225,71 272,71" stroke="#A3B86A" strokeWidth="1.25" fill="none" />

              <rect x="272" y="8" width="142" height="22" rx="3" fill="#18211C" stroke="#A3B86A" strokeWidth="1.25" />
              <text x="280" y="22" fill="#E8EEE9" fontFamily="JetBrains Mono, monospace" fontSize="9">CPU 0 (Core 0) · 58.2%</text>
              <rect x="272" y="34" width="142" height="22" rx="3" fill="#18211C" stroke="#43C98B" strokeWidth="1.25" />
              <text x="280" y="48" fill="#E8EEE9" fontFamily="JetBrains Mono, monospace" fontSize="9">CPU 1 (Core 1) · 44.1%</text>
              <rect x="272" y="60" width="142" height="22" rx="3" fill="#18211C" stroke="#414845" strokeWidth="1" />
              <text x="280" y="74" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">CPU 2 (Core 2) · 36.4%</text>
              <rect x="272" y="86" width="142" height="22" rx="3" fill="#18211C" stroke="#414845" strokeWidth="1" />
              <text x="280" y="100" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">CPU 3 (Core 3) · 31.7%</text>
            </svg>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">Software Threads (TIDs)</span>
            <div className="flex flex-col gap-gutter-xs font-mono text-mono-sm">
              {selected.tids.map((t) => (
                <div key={t} className="bg-surface-container-high border border-outline-variant rounded-sm px-gutter-sm py-gutter-xs text-on-surface">
                  {t}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">Recent Process Log</span>
            <pre className="bg-surface border border-outline-variant rounded p-gutter-sm font-mono text-mono-sm text-on-surface-variant overflow-x-auto whitespace-pre-wrap">
              {selected.logs}
            </pre>
          </div>
        </article>
      </section>
    </div>
  );
};
