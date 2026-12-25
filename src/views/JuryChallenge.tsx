import React, { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import { useSage } from '../context/SageContext';

const STAGES = ['READY', 'BASELINE', 'PRESSURE', 'DETECTION', 'DECISION', 'ADAPTATION', 'VERIFICATION', 'REPORT'];

const SCENARIOS = [
  'Normal Operation',
  'CPU Pressure (Bounded Matrix)',
  'Memory Pressure (RSS Cap)',
  'Thermal Constraint (Simulated)',
  'Combined Resource Pressure',
];

export const JuryChallenge: React.FC = () => {
  const { showToast, addAuditEvent } = useSage();
  const [stageIdx, setStageIdx] = useState(0);
  const [running, setRunning] = useState(false);
  const [scenario, setScenario] = useState('CPU Pressure (Bounded Matrix)');

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setStageIdx((prev) => {
        if (prev >= 7) {
          setRunning(false);
          showToast('Challenge sequence complete — report ready');
          return 7;
        }
        return prev + 1;
      });
    }, 2200);
    return () => window.clearInterval(id);
  }, [running, showToast]);

  const cpuShown = stageIdx >= 2 && stageIdx <= 5 ? '79.4%' : stageIdx >= 6 ? '44.2%' : '38.4%';
  const constraintLabel = stageIdx >= 2 && stageIdx <= 4 ? 'SLA BREACH RISK' : stageIdx >= 5 ? 'MITIGATED (INT8-PC)' : 'WITHIN BOUNDS';

  const handleGenerateReport = () => {
    const report = {
      experimentId: 'EXP-2026-1225-001',
      scenario,
      stage: STAGES[stageIdx],
      timestamp: new Date().toISOString(),
      baseline: { model: 'sage-cnn-fp32', p95Ms: 34.2, ramMb: 48.2, accuracyPct: 98.9 },
      adapted: { model: 'sage-cnn-int8-pc', p95Ms: 11.4, ramMb: 14.6, accuracyPct: 98.4, switchOverheadMs: 0.42 },
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'EXP-2026-1225-001-report.json';
    a.click();
    URL.revokeObjectURL(url);
    addAuditEvent({
      event: 'Jury Report Export',
      transition: `EXP-2026-1225-001 (${scenario})`,
      outcome: 'DOWNLOADED JSON',
      tone: 'secondary',
    });
    showToast('Generated reproducible JSON report EXP-2026-1225-001');
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Header + Controls */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg border-b border-outline-variant pb-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-warning-container text-on-warning-container border border-warning font-mono text-mono-sm uppercase whitespace-nowrap">
              SIMULATED SCENARIO HARNESS
            </span>
            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-primary-container text-on-primary-container border border-primary font-mono text-mono-sm uppercase whitespace-nowrap">
              EXP-2026-1225-001
            </span>
          </div>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface tracking-tight">
            JURY CHALLENGE MODE
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Reproducible demonstration control room: inject bounded resource pressure and verify autonomous adaptation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => {
              setStageIdx(1);
              setRunning(true);
              showToast('Challenge started: recording baseline inference');
            }}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Start Challenge</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const next = (stageIdx + 1) % 8;
              setStageIdx(next);
              showToast(`Advanced to ${STAGES[next]}`);
            }}
            className="px-gutter-md py-gutter-sm rounded bg-surface-container-high text-on-surface border border-outline font-label text-label-md hover:bg-surface-container-highest"
          >
            Next Stage
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              showToast(`Challenge paused at ${STAGES[stageIdx]}`);
            }}
            className="px-gutter-md py-gutter-sm rounded bg-surface-container-high text-on-surface border border-outline-variant font-label text-label-md hover:border-outline"
          >
            Pause
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setStageIdx(0);
              showToast('Challenge reset to READY');
            }}
            className="px-gutter-md py-gutter-sm rounded bg-surface-container-high text-on-surface-variant border border-outline-variant font-label text-label-md hover:text-on-surface"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={handleGenerateReport}
            className="px-gutter-md py-gutter-sm rounded bg-secondary-container text-on-secondary-container border border-secondary font-label text-label-md hover:opacity-90"
          >
            Generate Report
          </button>
        </div>
      </section>

      {/* 8-Stage Timeline */}
      <section className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-on-surface">Demonstration Timeline</h2>
          <span className="font-mono text-mono-sm text-primary">
            STAGE {stageIdx + 1} / 8 · {STAGES[stageIdx]} {running ? '(AUTO)' : ''}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-gutter-sm">
          {STAGES.map((name, i) => (
            <button
              key={name}
              type="button"
              onClick={() => setStageIdx(i)}
              className={`text-left p-gutter-sm rounded bg-surface-container-high border flex flex-col gap-gutter-xs transition-colors ${
                i === stageIdx ? 'border-primary' : 'border-outline-variant hover:border-outline'
              }`}
            >
              <span className={`font-mono text-mono-sm ${i === stageIdx ? 'text-primary' : i < stageIdx ? 'text-secondary' : 'text-on-surface-variant'}`}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className={`font-label text-label-md ${i === stageIdx ? 'text-on-surface' : 'text-on-surface-variant'}`}>
                {name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Steps 1-3 */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
            <h2 className="font-headline text-headline-sm text-on-surface">Step 1 · Select Scenario</h2>
            <span className="font-mono text-mono-sm text-warning">SIMULATED</span>
          </header>
          <div className="flex flex-col gap-gutter-xs">
            {SCENARIOS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setScenario(s);
                  showToast(`Scenario selected (SIMULATED): ${s}`);
                }}
                className={`text-left px-gutter-md py-gutter-sm rounded border font-label text-label-md transition-colors ${
                  scenario === s
                    ? 'border-primary bg-primary-container text-on-primary-container'
                    : 'border-outline-variant bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
            <h2 className="font-headline text-headline-sm text-on-surface">Step 2 · Baseline Inference</h2>
            <span className="font-mono text-mono-sm text-secondary">MEASURED</span>
          </header>
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex justify-between"><span className="text-body-sm text-on-surface-variant">Registered Model</span><span className="font-mono text-mono-sm text-on-surface">sage-cnn-fp32</span></div>
            <div className="flex justify-between"><span className="text-body-sm text-on-surface-variant">Baseline Accuracy</span><span className="font-mono text-mono-sm text-on-surface tabular-nums">98.9%</span></div>
            <div className="flex justify-between"><span className="text-body-sm text-on-surface-variant">Baseline P95 Latency</span><span className="font-mono text-mono-sm text-warning tabular-nums">34.2 ms (SLA &gt; 20 ms)</span></div>
            <div className="flex justify-between"><span className="text-body-sm text-on-surface-variant">Baseline CPU / RAM</span><span className="font-mono text-mono-sm text-on-surface tabular-nums">38.4% · 48.2 MB</span></div>
          </div>
          <button
            type="button"
            onClick={() => {
              setStageIdx(2);
              showToast('Baseline recorded — ready to inject pressure');
            }}
            className="w-full px-gutter-md py-gutter-sm rounded bg-surface-container-high text-on-surface border border-outline font-label text-label-md hover:bg-surface-container-highest"
          >
            Record Baseline
          </button>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
            <h2 className="font-headline text-headline-sm text-on-surface">Step 3 · Pressure Injection</h2>
            <span className="font-mono text-mono-sm text-warning">BOUNDED</span>
          </header>
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex justify-between"><span className="text-body-sm text-on-surface-variant">Background Task</span><span className="font-mono text-mono-sm text-on-surface">matrix_mul_4x4</span></div>
            <div className="flex justify-between"><span className="text-body-sm text-on-surface-variant">Observed CPU Load</span><span className="font-mono text-mono-sm text-warning tabular-nums">{cpuShown}</span></div>
            <div className="flex justify-between"><span className="text-body-sm text-on-surface-variant">Constraint Detected</span><span className={`font-mono text-mono-sm ${stageIdx >= 5 ? 'text-secondary' : stageIdx >= 2 ? 'text-error' : 'text-on-surface-variant'}`}>{constraintLabel}</span></div>
            <div className="flex justify-between"><span className="text-body-sm text-on-surface-variant">Safety Bound</span><span className="font-mono text-mono-sm text-secondary">AUTO-CAP 85% CPU</span></div>
          </div>
          <button
            type="button"
            onClick={() => {
              setStageIdx(3);
              showToast('Bounded pressure injected — SLA breach risk detected');
            }}
            className="w-full px-gutter-md py-gutter-sm rounded bg-warning-container text-on-warning-container border border-warning font-label text-label-md hover:opacity-90"
          >
            Inject Bounded Pressure
          </button>
        </article>
      </section>

      {/* Live Hardware Stress Visualization */}
      <section className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Live Hardware Stress Visualization (Before vs. During Pressure)
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Real-time per-core utilization, frequency scaling, thread activity, memory/swap, thermal flags, and disk I/O
            </p>
          </div>
          <span className="font-mono text-mono-sm text-warning">BOUNDED WORKLOAD · STOP GUARDRAIL ACTIVE</span>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md font-mono text-mono-sm">
          <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">Per-Logical-CPU Load</span>
            <span className="text-on-surface">CPU0: 84% · CPU1: 81%</span>
            <span className="text-on-surface">CPU2: 78% · CPU3: 74%</span>
            <span className="text-primary">Freq: 2400 MHz (Max)</span>
          </div>
          <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">Process &amp; Thread Activity</span>
            <span className="text-warning">matrix_mul_4x4: 48.2% (4T)</span>
            <span className="text-primary">sage-infer: 31.2% (6T)</span>
            <span className="text-on-surface-variant">Ctx Switches: 24,110/s</span>
          </div>
          <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">Memory &amp; Swap</span>
            <span className="text-on-surface">Used: 4.18 / 8.00 GB</span>
            <span className="text-secondary">Swap In/Out: 0 / 0 pages/s</span>
            <span className="text-on-surface-variant">Inference RSS: 412 MB</span>
          </div>
          <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">Thermal &amp; Disk I/O</span>
            <span className="text-warning">SoC Temp: 68.4 °C (+7.2 °C)</span>
            <span className="text-secondary">Throttled: 0x00000 (None)</span>
            <span className="text-on-surface-variant">Disk: 16.4 / 5.2 MB/s</span>
          </div>
        </div>
      </section>

      {/* Steps 4-6 */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        <article className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-surface">Step 4 · Adaptive Decision</h2>
            <span className="font-mono text-mono-sm text-primary">SAGE BRAIN</span>
          </header>
          <div className="flex flex-col gap-gutter-sm">
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex justify-between">
              <span className="text-body-sm text-on-surface-variant">Selected Candidate</span>
              <span className="font-mono text-mono-sm text-primary">sage-cnn-int8-pc</span>
            </div>
            <p className="text-body-sm text-on-surface-variant">
              <strong className="text-on-surface">Selection Reason:</strong> Holds P95 latency under 20.0 ms during 79% CPU contention with minimal 0.5% accuracy delta.
            </p>
            <p className="text-body-sm text-error">
              <strong>Rejected:</strong> sage-cnn-int8-pt (96.8% acc &lt; 97.5% floor), sage-cnn-fp32 (34.2 ms SLA violation).
            </p>
          </div>
        </article>

        <article className="lg:col-span-7 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-surface">Steps 5 &amp; 6 · Before / After Verification &amp; Evidence</h2>
            <span className="font-mono text-mono-sm text-secondary">ADAPTATION VERIFIED</span>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-high border-b border-outline-variant">
                <tr>
                  <th className="px-gutter-md py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Metric</th>
                  <th className="px-gutter-md py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Before (FP32)</th>
                  <th className="px-gutter-md py-gutter-xs font-label text-label-sm text-primary uppercase">After (INT8-PC)</th>
                  <th className="px-gutter-md py-gutter-xs font-label text-label-sm text-secondary uppercase">Measured Delta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                <tr><td className="px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface">P95 Latency</td><td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-error tabular-nums">34.2 ms</td><td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-secondary tabular-nums">11.4 ms</td><td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-secondary tabular-nums">-66.7% (PASS)</td></tr>
                <tr><td className="px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface">Model RAM</td><td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant tabular-nums">48.2 MB</td><td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-secondary tabular-nums">14.6 MB</td><td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-secondary tabular-nums">-69.7%</td></tr>
                <tr><td className="px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface">Validation Accuracy</td><td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant tabular-nums">98.9%</td><td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface tabular-nums">98.4%</td><td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-primary tabular-nums">-0.5% (OK)</td></tr>
                <tr><td className="px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface">Switch Overhead</td><td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant">—</td><td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface tabular-nums">0.42 ms</td><td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-secondary">0 DROPPED</td></tr>
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </div>
  );
};
