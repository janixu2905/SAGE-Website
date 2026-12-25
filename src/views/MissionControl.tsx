import React from 'react';
import {
  Activity,
  ArrowLeftRight,
  Brain,
  CheckCircle2,
  ClipboardCheck,
  Radio,
} from 'lucide-react';
import { Sparkline } from '../components/Sparkline';
import { useSage } from '../context/SageContext';
import { HOST_PROFILES, OperatingProfile, STAGE_DETAILS } from '../data/sageData';

const PIPELINE_STAGES = [
  { id: '01', title: 'Live Telemetry', desc: 'CPU, RAM, thermal & RSS', icon: Radio },
  { id: '02', title: 'Resource Analysis', desc: 'Headroom & SLA check', icon: Activity },
  { id: '03', title: 'Adaptive Decision', desc: 'Feasible candidate pick', icon: Brain },
  { id: '04', title: 'Model Switch', desc: 'Atomic weight swap', icon: ArrowLeftRight },
  { id: '05', title: 'Verify Gate', desc: 'Parity & latency check', icon: CheckCircle2 },
  { id: '06', title: 'Evidence Log', desc: 'CSV / JSONL audit trail', icon: ClipboardCheck },
];

const PROFILES: { id: OperatingProfile; label: string }[] = [
  { id: 'HIGH-ACCURACY', label: 'High Accuracy' },
  { id: 'BALANCED-TACTICAL', label: 'Balanced Tactical' },
  { id: 'LOW-POWER', label: 'Low Power' },
];

export const MissionControl: React.FC = () => {
  const {
    host,
    monitoringActive,
    profile,
    setProfile,
    cycleCount,
    activeStage,
    setActiveStage,
    spikeMode,
    toggleSpikeMode,
    currentModel,
    previousModel,
    selectedCandidateLabel,
    adaptReason,
    cpuPct,
    ramUsedGb,
    ramPct,
    tempC,
    latencyMs,
    energyMj,
    cpuHistory,
    ramHistory,
    tempHistory,
    latHistory,
    perCoreHistory,
    setRoute,
  } = useSage();

  const hostInfo = HOST_PROFILES[host];
  const ramFree = Math.max(0, hostInfo.ramTotal - ramUsedGb);
  const cpuFree = Math.max(0, 100 - cpuPct);

  const buildPolyline = (values: number[]) => {
    const startX = 36;
    const endX = 748;
    const topY = 14;
    const bottomY = 86;
    return values
      .map((val, idx) => {
        const x = startX + (idx / Math.max(1, values.length - 1)) * (endX - startX);
        const y = bottomY - (Math.max(0, Math.min(100, val)) / 100) * (bottomY - topY);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Hero Heading & Operating Profile */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg border-b border-outline-variant pb-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span
              role="status"
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-secondary-container text-on-secondary-container border border-secondary font-mono text-mono-sm uppercase whitespace-nowrap"
            >
              {monitoringActive ? 'RUNTIME: ACTIVE · 500 MS' : 'RUNTIME: PAUSED'}
            </span>
            <span
              role="status"
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-primary-container text-on-primary-container border border-primary font-mono text-mono-sm uppercase whitespace-nowrap"
            >
              MODEL: {currentModel}
            </span>
          </div>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface tracking-tight">
            MISSION CONTROL
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Self-Adaptive Edge Intelligence — Continuous telemetry observation and SLA-bounded model switching.
          </p>
        </div>

        {/* Operating Profile Selector */}
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant uppercase">Operating Profile</span>
          <div
            className="inline-flex flex-wrap bg-surface-container border border-outline-variant rounded p-gutter-xs gap-gutter-xs"
            role="group"
            aria-label="Operating Profile"
          >
            {PROFILES.map((p) => {
              const active = profile === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProfile(p.id)}
                  className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Central System Visualization: Adaptive Feedback Loop */}
      <section className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Closed-Loop Adaptive Control Pipeline
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Controller continuously samples hardware state, evaluates candidate feasibility, and verifies every model transition.
            </p>
          </div>
          <span className="font-mono text-mono-sm text-primary tabular-nums whitespace-nowrap">
            CYCLE #{cycleCount.toLocaleString()} · 500 MS TICK
          </span>
        </div>

        {/* 6-Stage Animated Pipeline */}
        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-gutter-md items-stretch">
          {PIPELINE_STAGES.map((st, idx) => {
            const Icon = st.icon;
            const active = activeStage === idx;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setActiveStage(idx)}
                className={`text-left bg-surface-container-high border rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm transition-colors ${
                  active ? 'border-primary' : 'border-outline-variant hover:border-outline'
                }`}
              >
                <div className="flex items-center justify-between gap-gutter-xs w-full">
                  <span className={`font-mono text-mono-sm ${active ? 'text-primary' : 'text-on-surface-variant'}`}>
                    {st.id}
                  </span>
                  <Icon className={`w-4 h-4 ${active ? 'text-primary' : 'text-on-surface-variant'}`} />
                </div>
                <div>
                  <h3 className="font-title text-title-md text-on-surface">{st.title}</h3>
                  <p className="font-body text-body-sm text-on-surface-variant">{st.desc}</p>
                </div>
                <div className="h-1 w-full bg-surface rounded-full overflow-hidden">
                  <div className={`h-full ${active ? 'w-full bg-primary' : 'w-2/3 bg-outline'}`} />
                </div>
              </button>
            );
          })}
        </div>

        {/* Animated Feedback Return Path & Live Stage Readout */}
        <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
          <svg viewBox="0 0 1000 28" className="w-full h-7" aria-hidden="true">
            <line x1="20" y1="14" x2="980" y2="14" stroke="#2B322F" strokeWidth="2" />
            <line
              x1="20"
              y1="14"
              x2="980"
              y2="14"
              stroke="#A3B86A"
              strokeWidth="2"
              className={monitoringActive ? 'flow-line' : ''}
            />
            <circle cx="180" cy="14" r="3" fill="#43C98B" />
            <circle cx="520" cy="14" r="3" fill="#A3B86A" />
            <circle cx="840" cy="14" r="3" fill="#43C98B" />
          </svg>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm bg-surface-container-high border border-outline-variant rounded px-gutter-md py-gutter-sm">
            <span className="font-mono text-mono-sm text-on-surface">{STAGE_DETAILS[activeStage]}</span>
            <span className="font-mono text-mono-sm text-secondary whitespace-nowrap">
              {spikeMode ? 'ADAPTING UNDER LOAD' : 'FEEDBACK LOOP NOMINAL'}
            </span>
          </div>
        </div>
      </section>

      {/* Four Live Metric Cards */}
      <section aria-label="Live Hardware Telemetry" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg items-stretch">
        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-outline transition-colors">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-label text-label-md text-on-surface-variant uppercase">CPU Utilization</h3>
            <span className="font-mono text-mono-sm text-secondary">MEASURED</span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-md">
            <p className="font-mono text-mono-xl text-on-surface tabular-nums">
              {cpuPct.toFixed(1)}
              <span className="text-body-md text-on-surface-variant ml-gutter-xs">%</span>
            </p>
            <Sparkline values={cpuHistory} stroke="#A3B86A" min={0} max={100} />
          </div>
          <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <span className="font-body text-body-sm text-on-surface-variant">{hostInfo.coresLabel}</span>
            <span className={`font-mono text-mono-sm ${cpuPct > 75 ? 'text-warning' : 'text-secondary'}`}>
              {cpuPct > 75 ? 'HIGH LOAD' : 'NOMINAL'}
            </span>
          </footer>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-outline transition-colors">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-label text-label-md text-on-surface-variant uppercase">RAM Utilization</h3>
            <span className="font-mono text-mono-sm text-secondary">MEASURED</span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-md">
            <p className="font-mono text-mono-xl text-on-surface tabular-nums">
              {ramPct.toFixed(1)}
              <span className="text-body-md text-on-surface-variant ml-gutter-xs">%</span>
            </p>
            <Sparkline values={ramHistory} stroke="#43C98B" min={0} max={100} />
          </div>
          <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
              {ramUsedGb.toFixed(2)} / {hostInfo.ramTotal.toFixed(2)} GB
            </span>
            <span className="font-mono text-mono-sm text-secondary">HEALTHY</span>
          </footer>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-outline transition-colors">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-label text-label-md text-on-surface-variant uppercase">CPU Temperature</h3>
            <span className={`font-mono text-mono-sm ${hostInfo.tempAvailable ? 'text-secondary' : 'text-warning'}`}>
              {hostInfo.tempAvailable ? 'MEASURED' : 'UNAVAILABLE'}
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-md">
            <p className="font-mono text-mono-xl text-on-surface tabular-nums">
              {tempC !== null ? tempC.toFixed(1) : '--.-'}
              <span className="text-body-md text-on-surface-variant ml-gutter-xs">°C</span>
            </p>
            <Sparkline values={hostInfo.tempAvailable ? tempHistory : [50, 50, 50, 50]} stroke="#E9AD48" min={40} max={85} />
          </div>
          <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <span className="font-body text-body-sm text-on-surface-variant">
              {hostInfo.tempAvailable ? 'Throttle limit 80.0 °C' : 'Sensor not exposed on Windows host'}
            </span>
            <span className={`font-mono text-mono-sm ${hostInfo.tempAvailable ? (tempC && tempC > 67 ? 'text-warning' : 'text-secondary') : 'text-warning'}`}>
              {hostInfo.tempAvailable ? (tempC && tempC > 67 ? 'WARMING' : 'THERMAL OK') : 'NO SENSOR'}
            </span>
          </footer>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-outline transition-colors">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-label text-label-md text-on-surface-variant uppercase">Active Model Latency</h3>
            <span className="font-mono text-mono-sm text-secondary">MEASURED</span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-md">
            <p className="font-mono text-mono-xl text-on-surface tabular-nums">
              {latencyMs.toFixed(1)}
              <span className="text-body-md text-on-surface-variant ml-gutter-xs">ms</span>
            </p>
            <Sparkline values={latHistory} stroke="#43C98B" min={0} max={35} />
          </div>
          <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">SLA Target: 20.0 ms</span>
            <span className={`font-mono text-mono-sm ${latencyMs <= 20 ? 'text-secondary' : 'text-error'}`}>
              {latencyMs <= 20 ? 'WITHIN SLA' : 'SLA BREACH'}
            </span>
          </footer>
        </article>
      </section>

      {/* CPU Intelligence Summary Panel */}
      <section aria-label="CPU Intelligence" className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-surface">
              CPU Intelligence — Topology &amp; Per-Logical-CPU Load
            </h2>
            <span className="px-gutter-sm py-gutter-xs rounded-sm bg-primary-container text-on-primary-container font-mono text-mono-sm">
              {host === 'pi' ? 'BCM2712 · 4 PHYSICAL / 4 LOGICAL · NO SMT' : 'x86_64 · 6 PHYSICAL / 12 LOGICAL · SMT ON'}
            </span>
            <span className="px-gutter-sm py-gutter-xs rounded-sm bg-secondary-container text-on-secondary-container font-mono text-mono-sm">
              {host === 'pi' ? 'MEASURED · /proc/stat' : 'OS TELEMETRY · Win32 PDH'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-md font-mono text-mono-sm">
            <span className="text-on-surface-variant">
              PSI (some avg10): <strong className="text-secondary">{spikeMode ? '6.42%' : '1.84%'}</strong>
            </span>
            <button type="button" onClick={() => setRoute('digital-twin')} className="text-primary hover:underline">
              Hardware Explorer →
            </button>
            <button type="button" onClick={() => setRoute('live-task-manager')} className="text-primary hover:underline">
              Thread Inspector →
            </button>
          </div>
        </header>

        <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="font-mono text-mono-sm text-on-surface-variant">
              Per-Logical-CPU Utilization History (Window: 1 min · Unit: %)
            </span>
            <div className="flex flex-wrap gap-gutter-md font-mono text-mono-sm tabular-nums">
              <span className="text-primary">■ CPU 0 ({perCoreHistory[0][perCoreHistory[0].length - 1].toFixed(1)}%)</span>
              <span className="text-secondary">■ CPU 1 ({perCoreHistory[1][perCoreHistory[1].length - 1].toFixed(1)}%)</span>
              <span className="text-warning">■ CPU 2 ({perCoreHistory[2][perCoreHistory[2].length - 1].toFixed(1)}%)</span>
              <span className="text-on-surface-variant">■ CPU 3 ({perCoreHistory[3][perCoreHistory[3].length - 1].toFixed(1)}%)</span>
            </div>
          </div>
          <svg viewBox="0 0 760 110" className="w-full h-auto" role="img" aria-label="Per-Logical-CPU utilization history chart">
            <line x1="36" y1="14" x2="748" y2="14" stroke="#2B322F" strokeWidth="1" />
            <line x1="36" y1="50" x2="748" y2="50" stroke="#2B322F" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="36" y1="86" x2="748" y2="86" stroke="#414845" strokeWidth="1" />
            <text x="4" y="18" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">100%</text>
            <text x="10" y="54" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">50%</text>
            <text x="16" y="89" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">0%</text>
            <polyline fill="none" stroke="#A3B86A" strokeWidth="2" points={buildPolyline(perCoreHistory[0])} />
            <polyline fill="none" stroke="#43C98B" strokeWidth="1.75" points={buildPolyline(perCoreHistory[1])} />
            <polyline fill="none" stroke="#E9AD48" strokeWidth="1.5" strokeDasharray="4 2" points={buildPolyline(perCoreHistory[2])} />
            <polyline fill="none" stroke="#8D9990" strokeWidth="1.5" points={buildPolyline(perCoreHistory[3])} />
            <text x="36" y="102" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">-60s</text>
            <text x="380" y="102" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">-30s</text>
            <text x="722" y="102" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">NOW</text>
          </svg>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          {hostInfo.logicalCpus.map((cpu, idx) => {
            const val = perCoreHistory[idx]?.[perCoreHistory[idx].length - 1] ?? cpu.util;
            return (
              <div key={cpu.id} className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
                <div className="flex justify-between font-mono text-mono-sm">
                  <span className="text-on-surface-variant">CPU {cpu.id} (Core {cpu.phys})</span>
                  <span className={`tabular-nums ${idx === 0 || val > 55 ? 'text-primary' : 'text-secondary'}`}>
                    {val.toFixed(1)}% · {cpu.freq.replace(' MHz', '') === '2400' ? '2.40 GHz' : cpu.freq}
                  </span>
                </div>
                <div className="h-1.5 bg-surface rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${val > 70 ? 'bg-warning' : idx === 0 ? 'bg-primary' : 'bg-secondary'}`}
                    style={{ width: `${val}%` }}
                  />
                </div>
                <span className="font-mono text-mono-sm text-on-surface-variant">
                  {cpu.gov} · {cpu.ctx} ctx/s
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom 2-Column Grid: Model Adaptation & Resource Headroom */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        <article className="lg:col-span-7 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-md">
            <header className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-md">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">Model Adaptation State</h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Latest controller transition and candidate verification gate
                </p>
              </div>
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-secondary-container text-on-secondary-container border border-secondary font-mono text-mono-sm uppercase">
                VERIFIED · 0.42 MS SWAP
              </span>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">Current Model</span>
                <span className="font-mono text-mono-md text-primary">{currentModel}</span>
              </div>
              <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">Previous Model</span>
                <span className="font-mono text-mono-md text-on-surface-variant">{previousModel}</span>
              </div>
              <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">Selected Candidate</span>
                <span className="font-mono text-mono-md text-on-surface">{selectedCandidateLabel}</span>
              </div>
            </div>

            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Reason for Adaptation</span>
              <p className="font-body text-body-md text-on-surface">{adaptReason}</p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-lg">
              <div className="flex items-center gap-gutter-sm">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">Feasibility:</span>
                <span className="font-mono text-mono-sm text-secondary">FEASIBLE (MEM + SLA PASS)</span>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">Switch Verification:</span>
                <span className="font-mono text-mono-sm text-primary">CHECKSUM &amp; OUTPUT PARITY OK</span>
              </div>
            </div>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-md border-t border-outline-variant">
            <span className="font-mono text-mono-sm text-on-surface-variant">SIMULATED TRIGGER FOR BENCHMARK DEMO</span>
            <button
              type="button"
              onClick={toggleSpikeMode}
              className={`px-gutter-md py-gutter-xs rounded border font-label text-label-md transition-colors ${
                spikeMode
                  ? 'bg-warning-container text-on-warning-container border-warning hover:opacity-90'
                  : 'bg-surface-container-high text-on-surface border-outline hover:bg-surface-container-highest'
              }`}
            >
              {spikeMode ? 'Restore Baseline Load' : 'Simulate Load Spike'}
            </button>
          </footer>
        </article>

        {/* Resource Headroom Visualization */}
        <article className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-lg">
          <header className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Resource Headroom</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Remaining margin before controller down-scales candidate
              </p>
            </div>
            <span className="font-mono text-mono-sm text-primary">4 BUDGETS</span>
          </header>

          <div className="flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-on-surface">
                  CPU Headroom <span className="font-mono text-mono-sm text-secondary ml-gutter-xs">MEASURED</span>
                </span>
                <span className="font-mono text-mono-sm text-on-surface tabular-nums">{cpuFree.toFixed(1)}% free</span>
              </div>
              <div className="h-2 w-full bg-surface-container-high border border-outline-variant rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${cpuPct > 75 ? 'bg-warning' : 'bg-primary'}`}
                  style={{ width: `${Math.min(100, cpuPct)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-on-surface">
                  Memory Headroom <span className="font-mono text-mono-sm text-secondary ml-gutter-xs">MEASURED</span>
                </span>
                <span className="font-mono text-mono-sm text-on-surface tabular-nums">{ramFree.toFixed(2)} GB free</span>
              </div>
              <div className="h-2 w-full bg-surface-container-high border border-outline-variant rounded-full overflow-hidden">
                <div className="h-full bg-secondary transition-all duration-300" style={{ width: `${Math.min(100, ramPct)}%` }} />
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-on-surface">
                  Latency Budget <span className="font-mono text-mono-sm text-secondary ml-gutter-xs">MEASURED</span>
                </span>
                <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                  {latencyMs.toFixed(1)} / 20.0 ms
                </span>
              </div>
              <div className="h-2 w-full bg-surface-container-high border border-outline-variant rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${latencyMs > 20 ? 'bg-error' : 'bg-secondary'}`}
                  style={{ width: `${Math.min(100, (latencyMs / 20) * 100)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-on-surface">
                  Energy Budget <span className="font-mono text-mono-sm text-warning ml-gutter-xs">ESTIMATED</span>
                </span>
                <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                  {energyMj.toFixed(1)} / 30.0 mJ
                </span>
              </div>
              <div className="h-2 w-full bg-surface-container-high border border-outline-variant rounded-full overflow-hidden">
                <div
                  className="h-full bg-warning transition-all duration-300"
                  style={{ width: `${Math.min(100, (energyMj / 30) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          <footer className="pt-gutter-md border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-sm text-on-surface-variant">Energy model derived from ARM64 TDP curve</span>
            <span className="font-mono text-mono-sm text-on-surface-variant">CAP: 30.0 mJ/inf</span>
          </footer>
        </article>
      </section>
    </div>
  );
};
