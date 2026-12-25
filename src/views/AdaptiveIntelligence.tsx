import React, { useState } from 'react';
import { useSage } from '../context/SageContext';
import { FLOW_STAGES } from '../data/sageData';

export const AdaptiveIntelligence: React.FC = () => {
  const { auditLog, policy, currentModel, previousModel, cpuPct, latencyMs, ramUsedGb, tempC, host } = useSage();
  const [flowIdx, setFlowIdx] = useState(0);

  const availRam = ((host === 'win' ? 32 : 8) - ramUsedGb).toFixed(2);
  const thermalHeadroom = tempC !== null ? (policy.thermalWarnC - tempC).toFixed(1) : 'N/A';

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg border-b border-outline-variant pb-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-primary-container text-on-primary-container border border-primary font-mono text-mono-sm uppercase whitespace-nowrap">
              CONTROLLER: AUTONOMOUS
            </span>
            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-secondary-container text-on-secondary-container border border-secondary font-mono text-mono-sm uppercase whitespace-nowrap">
              CONFIDENCE: 0.94 (HIGH)
            </span>
          </div>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface tracking-tight">
            ADAPTIVE INTELLIGENCE CENTRE
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Explainable policy evaluation, hardware-aware candidate selection, and predicted vs. measured verification.
          </p>
        </div>
        <span className="font-mono text-mono-sm text-on-surface-variant">
          POLICY ENGINE v2.4 · HYSTERESIS {policy.hysteresisPct.toFixed(1)}%
        </span>
      </section>

      {/* 9-Stage Interactive Decision Architecture */}
      <section className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-on-surface">9-Stage Autonomous Decision Architecture</h2>
          <span className="font-mono text-mono-sm text-primary">CLICK ANY STAGE TO INSPECT</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-9 gap-gutter-sm">
          {FLOW_STAGES.map((st, idx) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setFlowIdx(idx)}
              className={`text-left p-gutter-sm rounded bg-surface-container-high border flex flex-col gap-gutter-xs transition-colors ${
                flowIdx === idx ? 'border-primary' : 'border-outline-variant hover:border-outline'
              }`}
            >
              <span className={`font-mono text-mono-sm ${flowIdx === idx ? 'text-primary' : 'text-on-surface-variant'}`}>
                {st.id}
              </span>
              <span className="font-label text-label-md text-on-surface">{st.label}</span>
            </button>
          ))}
        </div>
        <div className="bg-surface-container-high border border-outline-variant rounded px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="font-mono text-mono-sm text-on-surface">{FLOW_STAGES[flowIdx].detail}</span>
          <span className="font-mono text-mono-sm text-secondary shrink-0">STATE: NOMINAL</span>
        </div>
      </section>

      {/* Panels A & B */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-surface">A. Granular Hardware Decision Inputs</h2>
            <span className="font-mono text-mono-sm text-secondary">MEASURED · DIGITAL TWIN</span>
          </header>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">CPU Peak / Freq</span>
              <span className="font-mono text-mono-sm text-secondary tabular-nums">{Math.min(99, cpuPct + 14).toFixed(1)}% · {host === 'win' ? '4.20' : '2.40'} GHz</span>
            </div>
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">CPU PSI / Quota</span>
              <span className="font-mono text-mono-sm text-secondary">1.84% · 0 throt</span>
            </div>
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Avail RAM / RSS</span>
              <span className="font-mono text-mono-sm text-on-surface tabular-nums">{availRam} GB · 412 MB</span>
            </div>
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Swap / Mem PSI</span>
              <span className="font-mono text-mono-sm text-secondary tabular-nums">0 /s · 0.12%</span>
            </div>
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Temp / Headroom</span>
              <span className="font-mono text-mono-sm text-secondary tabular-nums">
                {tempC !== null ? `${tempC.toFixed(1)} °C · +${thermalHeadroom} °C` : 'N/A'}
              </span>
            </div>
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Throttle Flags</span>
              <span className="font-mono text-mono-sm text-secondary">0x00000 (Clear)</span>
            </div>
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Threads / Prio</span>
              <span className="font-mono text-mono-sm text-primary">6 TIDs · -5 nice</span>
            </div>
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">P95 / Deadline</span>
              <span className="font-mono text-mono-sm text-on-surface tabular-nums">{latencyMs.toFixed(1)} / {policy.latencySlaMs.toFixed(1)} ms</span>
            </div>
          </div>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-surface">B. Adaptive Policy Guardrails</h2>
            <span className="font-mono text-mono-sm text-primary">SAFETY LAYER ACTIVE</span>
          </header>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-md">
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Max RAM Cap</span>
              <span className="font-mono text-mono-md text-on-surface tabular-nums">{policy.maxRamCap.toFixed(1)}%</span>
            </div>
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Latency SLA</span>
              <span className="font-mono text-mono-md text-on-surface tabular-nums">{policy.latencySlaMs.toFixed(1)} ms</span>
            </div>
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Min Accuracy</span>
              <span className="font-mono text-mono-md text-on-surface tabular-nums">{policy.minAccuracy.toFixed(1)}%</span>
            </div>
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Thermal Warn</span>
              <span className="font-mono text-mono-md text-warning tabular-nums">{policy.thermalWarnC.toFixed(1)} °C</span>
            </div>
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Cooldown</span>
              <span className="font-mono text-mono-md text-on-surface tabular-nums">{policy.cooldownS.toFixed(1)} s</span>
            </div>
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Fallback Model</span>
              <span className="font-mono text-mono-md text-primary">distill-s</span>
            </div>
          </div>
        </article>
      </section>

      {/* Decision Trace Graph SVG */}
      <section className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Hardware-Aware Decision &amp; Candidate Pruning Graph
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Visualizing how live hardware constraints filter candidate models into a verified selection
            </p>
          </div>
          <span className="font-mono text-mono-sm text-primary">DECISION TRACE #412</span>
        </header>
        <div className="overflow-x-auto">
          <svg viewBox="0 0 920 185" className="w-full min-w-[680px] h-auto" role="img" aria-label="Hardware telemetry inputs feeding policy gate and candidate selection tree">
            <rect x="8" y="10" width="190" height="34" rx="4" fill="#18211C" stroke="#43C98B" strokeWidth="1.25" />
            <text x="18" y="31" fill="#E8EEE9" fontFamily="JetBrains Mono, monospace" fontSize="10">CPU: {cpuPct.toFixed(1)}% · PSI 1.84%</text>
            <rect x="8" y="54" width="190" height="34" rx="4" fill="#18211C" stroke="#43C98B" strokeWidth="1.25" />
            <text x="18" y="75" fill="#E8EEE9" fontFamily="JetBrains Mono, monospace" fontSize="10">RAM: {availRam}GB · RSS 412MB</text>
            <rect x="8" y="98" width="190" height="34" rx="4" fill="#18211C" stroke="#E9AD48" strokeWidth="1.25" />
            <text x="18" y="119" fill="#E9AD48" fontFamily="JetBrains Mono, monospace" fontSize="10">
              THERMAL: {tempC !== null ? `${tempC.toFixed(1)}°C (+${thermalHeadroom}°C)` : 'N/A'}
            </text>
            <rect x="8" y="142" width="190" height="34" rx="4" fill="#18211C" stroke="#A3B86A" strokeWidth="1.25" />
            <text x="18" y="163" fill="#D5EC98" fontFamily="JetBrains Mono, monospace" fontSize="10">
              SLA: P95 &lt; {policy.latencySlaMs}ms · Acc ≥{policy.minAccuracy}%
            </text>

            <path d="M198,27 L270,92 M198,71 L270,92 M198,115 L270,92 M198,159 L270,92" stroke="#414845" strokeWidth="1.5" fill="none" />

            <rect x="270" y="52" width="190" height="80" rx="6" fill="#283500" stroke="#A3B86A" strokeWidth="1.75" />
            <text x="286" y="78" fill="#D5EC98" fontFamily="Space Grotesk, sans-serif" fontWeight="700" fontSize="12">POLICY GATE</text>
            <text x="286" y="96" fill="#E8EEE9" fontFamily="JetBrains Mono, monospace" fontSize="10">1. RAM &lt; {policy.maxRamCap}% &amp; Swap=0</text>
            <text x="286" y="112" fill="#E8EEE9" fontFamily="JetBrains Mono, monospace" fontSize="10">2. P95 ≤ {policy.latencySlaMs}ms &amp; Acc ≥ {policy.minAccuracy}%</text>

            <path d="M460,92 C500,92 500,30 540,30" stroke="#E45F5F" strokeWidth="1.5" strokeDasharray="4 3" fill="none" />
            <path d="M460,92 L540,92" stroke="#43C98B" strokeWidth="2.25" fill="none" />
            <path d="M460,92 C500,92 500,154 540,154" stroke="#E45F5F" strokeWidth="1.5" strokeDasharray="4 3" fill="none" />

            <rect x="540" y="12" width="210" height="36" rx="4" fill="#18211C" stroke="#E45F5F" strokeWidth="1.25" />
            <text x="550" y="34" fill="#E45F5F" fontFamily="JetBrains Mono, monospace" fontSize="10">REJECTED: fp32 (34.2ms &gt; SLA)</text>

            <rect x="540" y="68" width="210" height="48" rx="4" fill="#003822" stroke="#43C98B" strokeWidth="1.75" />
            <text x="550" y="88" fill="#79FBB8" fontFamily="Space Grotesk, sans-serif" fontWeight="700" fontSize="11">
              SELECTED: {currentModel}
            </text>
            <text x="550" y="104" fill="#E8EEE9" fontFamily="JetBrains Mono, monospace" fontSize="10">
              {latencyMs.toFixed(1)}ms · 412MB · 98.4% Acc
            </text>

            <rect x="540" y="136" width="210" height="36" rx="4" fill="#18211C" stroke="#E45F5F" strokeWidth="1.25" />
            <text x="550" y="158" fill="#E45F5F" fontFamily="JetBrains Mono, monospace" fontSize="10">REJECTED: int8-pt (Acc 96.8%)</text>

            <path d="M750,92 L790,92" stroke="#43C98B" strokeWidth="2" fill="none" />
            <rect x="790" y="68" width="122" height="48" rx="4" fill="#18211C" stroke="#43C98B" strokeWidth="1.5" />
            <text x="802" y="88" fill="#43C98B" fontFamily="JetBrains Mono, monospace" fontSize="10">VERIFIED</text>
            <text x="802" y="104" fill="#E8EEE9" fontFamily="JetBrains Mono, monospace" fontSize="10">0.42ms swap</text>
          </svg>
        </div>
      </section>

      {/* Panels D & E */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        <article className="lg:col-span-7 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">D. Explainable Decision Record</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Why the controller selected the active candidate and rejected alternatives
              </p>
            </div>
            <span className="font-mono text-mono-sm text-primary">DECISION #412</span>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Trigger</span>
              <span className="font-mono text-mono-sm text-warning">SLA &amp; Thermal Guard</span>
            </div>
            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Previous</span>
              <span className="font-mono text-mono-sm text-on-surface-variant">{previousModel}</span>
            </div>
            <div className="bg-surface-container-high border border-primary rounded p-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-primary uppercase">Selected</span>
              <span className="font-mono text-mono-sm text-primary">{currentModel}</span>
            </div>
          </div>

          <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">Selection Rationale</span>
            <p className="font-body text-body-md text-on-surface">
              FP16 exceeded the 20.0 ms SLA (22.6 ms measured). Verified INT8 Per-Channel reduces memory footprint by 50% and holds P95 latency at 11.4 ms while keeping 98.4% accuracy.
            </p>
          </div>

          <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-error uppercase">Rejected Alternatives</span>
            <p className="font-body text-body-sm text-on-surface-variant">
              • <strong className="text-on-surface">sage-cnn-int8-pt</strong>: Rejected — 96.8% accuracy falls below 97.5% policy floor.<br />
              • <strong className="text-on-surface">sage-cnn-unstruct</strong>: Rejected — Sparse NEON overhead pushes latency to 29.4 ms.
            </p>
          </div>
        </article>

        <article className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">E. Outcome Verification</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Predicted expectation vs. post-switch measurement
              </p>
            </div>
            <span className="font-mono text-mono-sm text-secondary">VERIFIED</span>
          </header>

          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-high border-b border-outline-variant">
              <tr>
                <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Metric</th>
                <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-warning uppercase">Predicted</th>
                <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-secondary uppercase">Actual (Meas.)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              <tr><td className="px-gutter-sm py-gutter-sm font-body text-body-sm text-on-surface">P95 Latency</td><td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm text-warning tabular-nums">11.8 ms</td><td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm text-secondary tabular-nums">{latencyMs.toFixed(1)} ms</td></tr>
              <tr><td className="px-gutter-sm py-gutter-sm font-body text-body-sm text-on-surface">Peak RAM</td><td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm text-warning tabular-nums">15.0 MB</td><td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm text-secondary tabular-nums">14.6 MB</td></tr>
              <tr><td className="px-gutter-sm py-gutter-sm font-body text-body-sm text-on-surface">CPU Usage</td><td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm text-warning tabular-nums">44.0%</td><td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm text-secondary tabular-nums">{cpuPct.toFixed(1)}%</td></tr>
              <tr><td className="px-gutter-sm py-gutter-sm font-body text-body-sm text-on-surface">Accuracy</td><td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm text-warning tabular-nums">98.4%</td><td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm text-secondary tabular-nums">98.4%</td></tr>
              <tr><td className="px-gutter-sm py-gutter-sm font-body text-body-sm text-on-surface">Switch Overhead</td><td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm text-warning tabular-nums">&lt; 1.00 ms</td><td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm text-secondary tabular-nums">0.42 ms</td></tr>
            </tbody>
          </table>
        </article>
      </section>

      {/* Panel F: Audit Log */}
      <section className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">F. Adaptation &amp; Recovery History</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Chronological audit trail of constraint detections, switches, and rollbacks
            </p>
          </div>
          <span className="font-mono text-mono-sm text-on-surface-variant">AUDIT LOG · {auditLog.length} EVENTS</span>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-high border-b border-outline-variant">
              <tr>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant uppercase">Timestamp</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant uppercase">Event</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant uppercase">Transition</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant uppercase">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {auditLog.map((row) => (
                <tr key={row.id}>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant tabular-nums">{row.timestamp}</td>
                  <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface">{row.event}</td>
                  <td className={`px-gutter-md py-gutter-sm font-mono text-mono-sm ${row.tone === 'error' ? 'text-error' : row.tone === 'warning' ? 'text-warning' : 'text-primary'}`}>
                    {row.transition}
                  </td>
                  <td className={`px-gutter-md py-gutter-sm font-mono text-mono-sm ${row.tone === 'error' ? 'text-error' : row.tone === 'warning' ? 'text-warning' : 'text-secondary'}`}>
                    {row.outcome}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
