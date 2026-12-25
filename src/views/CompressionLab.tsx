import React, { useState } from 'react';
import { BarChart3, Play } from 'lucide-react';
import { useSage } from '../context/SageContext';
import { TECH_DATA } from '../data/sageData';

export const CompressionLab: React.FC = () => {
  const { showToast, candidates, addCandidate, addAuditEvent } = useSage();
  const [techKey, setTechKey] = useState('int8_pc');
  const [baseline, setBaseline] = useState('cnn');
  const [precision, setPrecision] = useState('int8_pc');
  const [sparsity, setSparsity] = useState(20);
  const [maxSla, setMaxSla] = useState('20.0');
  const [minAcc, setMinAcc] = useState('97.5');
  const [searchResult, setSearchResult] = useState<{
    badge: string;
    tone: 'warning' | 'secondary' | 'error';
    summary: string;
  }>({
    badge: 'PENDING BENCHMARK',
    tone: 'warning',
    summary: 'Configure bounds and run bounded search to generate a candidate for hardware validation.',
  });

  const d = TECH_DATA.find((t) => t.key === techKey) || TECH_DATA[3];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const slaNum = parseFloat(maxSla) || 20;
    const accNum = parseFloat(minAcc) || 97.5;

    if (precision === 'int8_pt' || accNum > 98.5) {
      setSearchResult({
        badge: 'INFEASIBLE (SIMULATED)',
        tone: 'error',
        summary: `No candidate satisfied ${accNum}% accuracy within ${slaNum} ms P95. Relax accuracy floor or switch to INT8 Per-Channel.`,
      });
      showToast('Bounded search found no feasible candidate');
    } else {
      const id = `sage-cand-${precision}-p${sparsity}`;
      setSearchResult({
        badge: 'CANDIDATE READY · UNVERIFIED',
        tone: 'secondary',
        summary: `Generated ${id} (est. 10.2 ms P95, 98.1% acc). Queued for hardware benchmark before promotion.`,
      });
      addCandidate({
        id,
        method: `${precision.toUpperCase()} + Prune ${sparsity}%`,
        size: `${(1.8 - sparsity * 0.015).toFixed(2)} MB`,
        accuracy: `${(98.4 - sparsity * 0.015).toFixed(1)}%`,
        p95Latency: `${Math.max(6.2, 11.4 - sparsity * 0.06).toFixed(1)} ms`,
        estEnergy: `${(18.2 - sparsity * 0.08).toFixed(1)} mJ`,
        status: 'CANDIDATE · UNVERIFIED',
        tone: 'warning',
      });
      addAuditEvent({
        event: 'Candidate Generated',
        transition: `search → ${id}`,
        outcome: 'QUEUED FOR BENCHMARK',
        tone: 'primary',
      });
      showToast('Candidate generated — added to matrix awaiting verification');
    }
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Screen Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg border-b border-outline-variant pb-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-primary-container text-on-primary-container border border-primary font-mono text-mono-sm uppercase whitespace-nowrap">
              OPTIMIZATION PIPELINE
            </span>
            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-secondary-container text-on-secondary-container border border-secondary font-mono text-mono-sm uppercase whitespace-nowrap">
              PARETO FRONTIER: 4 VERIFIED
            </span>
          </div>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface tracking-tight">
            COMPRESSION &amp; OPTIMIZATION LAB
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Scientific trade-off explorer, bounded architecture search, and hardware-aware candidate validation.
          </p>
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <label htmlFor="baseline-select" className="font-label text-label-sm text-on-surface-variant uppercase">
            Baseline Reference Model
          </label>
          <select
            id="baseline-select"
            value={baseline}
            onChange={(e) => {
              setBaseline(e.target.value);
              showToast(`Switched baseline reference to ${e.target.value === 'cnn' ? 'sage-cnn-fp32' : 'sage-mlp-fp32'}`);
            }}
            className="bg-surface-container border border-outline-variant rounded px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none"
          >
            <option value="cnn">sage-cnn-fp32 (5.68 MB · 98.9% acc)</option>
            <option value="mlp">sage-mlp-fp32 (2.14 MB · 97.6% acc)</option>
          </select>
        </div>
      </section>

      {/* Technique Selector */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-on-surface">Optimization Techniques</h2>
          <span className="font-mono text-mono-sm text-on-surface-variant">
            SELECT TECHNIQUE TO INSPECT BEFORE / AFTER TRADE-OFFS
          </span>
        </div>
        <div className="flex flex-wrap gap-gutter-sm" role="tablist" aria-label="Optimization techniques">
          {TECH_DATA.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={techKey === t.key}
              onClick={() => setTechKey(t.key)}
              className={`px-gutter-md py-gutter-xs rounded border font-label text-label-md transition-colors whitespace-nowrap ${
                techKey === t.key
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-outline-variant bg-surface-container text-on-surface-variant hover:text-on-surface hover:border-outline'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      {/* KPI Comparison Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg items-stretch">
        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-label text-label-md text-on-surface-variant uppercase">Model Size</h3>
            <span className="font-mono text-mono-sm text-secondary">MEASURED</span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <p className="font-mono text-mono-xl text-on-surface tabular-nums">
              {d.size}
              <span className="text-body-md text-on-surface-variant ml-gutter-xs">MB</span>
            </p>
            <span className="font-mono text-mono-sm text-primary">{d.ratio}</span>
          </div>
          <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">Baseline: 5.68 MB</span>
            <span className="font-mono text-mono-sm text-secondary">{d.sDelta}</span>
          </footer>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-label text-label-md text-on-surface-variant uppercase">Validation Accuracy</h3>
            <span className="font-mono text-mono-sm text-secondary">MEASURED</span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <p className="font-mono text-mono-xl text-on-surface tabular-nums">
              {d.acc}
              <span className="text-body-md text-on-surface-variant ml-gutter-xs">%</span>
            </p>
            <span className="font-mono text-mono-sm text-secondary">{d.aDelta}</span>
          </div>
          <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">Baseline: 98.9%</span>
            <span className={`font-mono text-mono-sm ${d.aGate.includes('BELOW') ? 'text-error' : 'text-secondary'}`}>
              {d.aGate}
            </span>
          </footer>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-label text-label-md text-on-surface-variant uppercase">P95 Latency</h3>
            <span className="font-mono text-mono-sm text-secondary">MEASURED</span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <p className="font-mono text-mono-xl text-on-surface tabular-nums">
              {d.lat}
              <span className="text-body-md text-on-surface-variant ml-gutter-xs">ms</span>
            </p>
            <span className="font-mono text-mono-sm text-primary">{d.speed}</span>
          </div>
          <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">Baseline: 34.2 ms</span>
            <span className={`font-mono text-mono-sm ${d.lGate.includes('EXCEEDS') ? 'text-error' : d.lGate.includes('MARGINAL') ? 'text-warning' : 'text-secondary'}`}>
              {d.lGate}
            </span>
          </footer>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-label text-label-md text-on-surface-variant uppercase">Peak RAM / Energy</h3>
            <span className="font-mono text-mono-sm text-warning">ESTIMATED</span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <p className="font-mono text-mono-xl text-on-surface tabular-nums">
              {d.ram}
              <span className="text-body-md text-on-surface-variant ml-gutter-xs">MB</span>
            </p>
            <span className="font-mono text-mono-sm text-warning">{d.nrg}</span>
          </div>
          <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">Baseline: 48.2 MB</span>
            <span className={`font-mono text-mono-sm ${d.status === 'REJECTED' ? 'text-error' : d.status === 'ACTIVE' ? 'text-primary' : 'text-secondary'}`}>
              {d.status}
            </span>
          </footer>
        </article>
      </section>

      {/* Trade-Off Banner */}
      <div className="bg-surface-container-high border border-outline-variant rounded-md px-gutter-lg py-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-md">
          <BarChart3 className="w-5 h-5 text-primary shrink-0" />
          <p className="font-body text-body-md text-on-surface">{d.note}</p>
        </div>
        <span className={`font-mono text-mono-sm shrink-0 ${d.verdict.includes('REJECTED') ? 'text-error' : 'text-secondary'}`}>
          {d.verdict}
        </span>
      </div>

      {/* Pareto Chart + Bounded Search */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        <article className="lg:col-span-7 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Accuracy vs. P95 Latency (Pareto Frontier)
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Non-dominated candidates inside the 20.0 ms SLA and 97.5% accuracy envelope
              </p>
            </div>
            <div className="flex items-center gap-gutter-md">
              <span className="font-mono text-mono-sm text-secondary">● VERIFIED</span>
              <span className="font-mono text-mono-sm text-error">✕ REJECTED</span>
            </div>
          </header>

          <svg viewBox="0 0 640 280" className="w-full h-auto" role="img" aria-label="Accuracy versus P95 Latency scatter plot with Pareto frontier">
            <line x1="60" y1="30" x2="610" y2="30" stroke="#2B322F" strokeWidth="1" />
            <line x1="60" y1="90" x2="610" y2="90" stroke="#2B322F" strokeWidth="1" />
            <line x1="60" y1="150" x2="610" y2="150" stroke="#2B322F" strokeWidth="1" />
            <line x1="60" y1="210" x2="610" y2="210" stroke="#414845" strokeWidth="1" />
            <line x1="60" y1="30" x2="60" y2="210" stroke="#414845" strokeWidth="1" />

            <line x1="335" y1="30" x2="335" y2="210" stroke="#E9AD48" strokeWidth="1.5" strokeDasharray="4 4" />
            <text x="342" y="44" fill="#E9AD48" fontFamily="JetBrains Mono, monospace" fontSize="11">SLA 20.0 ms</text>
            <line x1="60" y1="130" x2="610" y2="130" stroke="#E45F5F" strokeWidth="1.2" strokeDasharray="4 4" />
            <text x="515" y="124" fill="#E45F5F" fontFamily="JetBrains Mono, monospace" fontSize="11">MIN 97.5%</text>

            <polyline fill="none" stroke="#A3B86A" strokeWidth="2" points="145,105 215,65 305,46 530,36" />

            <text x="16" y="34" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="11">99.0%</text>
            <text x="16" y="94" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="11">98.0%</text>
            <text x="16" y="154" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="11">97.0%</text>
            <text x="16" y="214" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="11">96.0%</text>

            <text x="60" y="232" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="11">0 ms</text>
            <text x="195" y="232" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="11">10 ms</text>
            <text x="325" y="232" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="11">20 ms</text>
            <text x="460" y="232" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="11">30 ms</text>
            <text x="580" y="232" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="11">40 ms</text>

            <circle cx="145" cy="105" r="6" fill="#43C98B" stroke="#0A0D0C" strokeWidth="2" />
            <text x="108" y="94" fill="#E8EEE9" fontFamily="Inter, sans-serif" fontSize="11">Distilled</text>

            <circle cx="215" cy="65" r="8" fill="#A3B86A" stroke="#E8EEE9" strokeWidth="2" />
            <text x="178" y="50" fill="#A3B86A" fontFamily="Inter, sans-serif" fontWeight="600" fontSize="11">INT8-PC (Active)</text>

            <circle cx="305" cy="46" r="6" fill="#43C98B" stroke="#0A0D0C" strokeWidth="2" />
            <text x="270" y="34" fill="#E8EEE9" fontFamily="Inter, sans-serif" fontSize="11">Struct-Pruned</text>

            <circle cx="530" cy="36" r="6" fill="#E9AD48" stroke="#0A0D0C" strokeWidth="2" />
            <text x="492" y="54" fill="#E9AD48" fontFamily="Inter, sans-serif" fontSize="11">FP32 Baseline</text>

            <circle cx="210" cy="162" r="6" fill="#E45F5F" stroke="#0A0D0C" strokeWidth="2" />
            <text x="165" y="180" fill="#E45F5F" fontFamily="Inter, sans-serif" fontSize="11">INT8-PT (Rejected)</text>

            <circle cx="465" cy="84" r="6" fill="#E45F5F" stroke="#0A0D0C" strokeWidth="2" />
            <text x="412" y="102" fill="#E45F5F" fontFamily="Inter, sans-serif" fontSize="11">Unstruct-Prune (Rejected)</text>
          </svg>

          <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-sm text-on-surface-variant">
              Measured on Raspberry Pi 5 ARM64 · 1,000-sample validation set
            </span>
            <span className="font-mono text-mono-sm text-primary">OPTIMAL: sage-cnn-int8-pc</span>
          </footer>
        </article>

        <article className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Candidate Builder &amp; Search</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Bounded parameter search under target hardware constraints
              </p>
            </div>
            <span className="font-mono text-mono-sm text-warning">SIMULATED</span>
          </header>

          <form onSubmit={handleSearch} className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="builder-precision" className="font-label text-label-md text-on-surface">
                Quantization &amp; Precision
              </label>
              <select
                id="builder-precision"
                value={precision}
                onChange={(e) => setPrecision(e.target.value)}
                className="bg-surface-container-high border border-outline-variant rounded px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="int8_pc">INT8 Per-Channel (ARM64 NEON)</option>
                <option value="mixed">Mixed INT8 / FP16</option>
                <option value="fp16">FP16 Half Precision</option>
                <option value="int8_pt">INT8 Per-Tensor</option>
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <label htmlFor="builder-sparsity" className="font-label text-label-md text-on-surface">
                  Structured Channel Pruning
                </label>
                <span className="font-mono text-mono-sm text-primary tabular-nums">{sparsity}%</span>
              </div>
              <input
                id="builder-sparsity"
                type="range"
                min="0"
                max="50"
                step="5"
                value={sparsity}
                onChange={(e) => setSparsity(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="builder-sla" className="font-label text-label-md text-on-surface">Max P95 (ms)</label>
                <input
                  id="builder-sla"
                  type="number"
                  step="0.5"
                  value={maxSla}
                  onChange={(e) => setMaxSla(e.target.value)}
                  className="bg-surface-container-high border border-outline-variant rounded px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="builder-min-acc" className="font-label text-label-md text-on-surface">Min Accuracy (%)</label>
                <input
                  id="builder-min-acc"
                  type="number"
                  step="0.1"
                  value={minAcc}
                  onChange={(e) => setMinAcc(e.target.value)}
                  className="bg-surface-container-high border border-outline-variant rounded px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">Search Output</span>
                <span className={`font-mono text-mono-sm ${searchResult.tone === 'error' ? 'text-error' : searchResult.tone === 'secondary' ? 'text-secondary' : 'text-warning'}`}>
                  {searchResult.badge}
                </span>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant">{searchResult.summary}</p>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg transition-colors hover:bg-on-primary-container"
            >
              <Play className="w-4 h-4" />
              <span>Run Bounded Search</span>
            </button>
          </form>
        </article>
      </section>

      {/* Candidate Matrix Table */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">Candidate Optimization Matrix</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Only verified candidates within SLA and accuracy bounds are eligible for autonomous deployment.
            </p>
          </div>
          <span className="font-mono text-mono-sm text-on-surface-variant">
            {candidates.length} CANDIDATES EVALUATED
          </span>
        </div>

        <div className="w-full overflow-x-auto bg-surface-container border border-outline-variant rounded-md">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-high border-b border-outline-variant">
              <tr>
                <th className="px-gutter-lg py-gutter-md font-label text-label-md text-on-surface-variant uppercase">Candidate ID</th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-md text-on-surface-variant uppercase">Method</th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-md text-on-surface-variant uppercase">Size</th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-md text-on-surface-variant uppercase">Accuracy</th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-md text-on-surface-variant uppercase">P95 Latency</th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-md text-on-surface-variant uppercase">Est. Energy</th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-md text-on-surface-variant uppercase">Validation Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {candidates.map((row) => (
                <tr key={row.id} className="hover:bg-surface-container-high transition-colors">
                  <td className={`px-gutter-lg py-gutter-md font-mono text-mono-md ${row.tone === 'primary' ? 'text-primary' : row.muted ? 'text-on-surface-variant' : 'text-on-surface'}`}>
                    {row.id}
                  </td>
                  <td className={`px-gutter-lg py-gutter-md font-body text-body-md ${row.muted ? 'text-on-surface-variant' : 'text-on-surface'}`}>
                    {row.method}
                  </td>
                  <td className={`px-gutter-lg py-gutter-md font-mono text-mono-md tabular-nums ${row.muted ? 'text-on-surface-variant' : 'text-on-surface'}`}>
                    {row.size}
                  </td>
                  <td className={`px-gutter-lg py-gutter-md font-mono text-mono-md tabular-nums ${row.id === 'sage-cnn-int8-pt' ? 'text-error' : row.muted ? 'text-on-surface-variant' : 'text-on-surface'}`}>
                    {row.accuracy}
                  </td>
                  <td className={`px-gutter-lg py-gutter-md font-mono text-mono-md tabular-nums ${row.tone === 'error' && row.id === 'sage-cnn-unstruct' ? 'text-error' : row.tone === 'warning' ? 'text-warning' : row.muted ? 'text-on-surface-variant' : 'text-secondary'}`}>
                    {row.p95Latency}
                  </td>
                  <td className={`px-gutter-lg py-gutter-md font-mono text-mono-md tabular-nums ${row.muted ? 'text-on-surface-variant' : 'text-warning'}`}>
                    {row.estEnergy}
                  </td>
                  <td className={`px-gutter-lg py-gutter-md font-mono text-mono-sm ${row.tone === 'primary' ? 'text-primary' : row.tone === 'secondary' ? 'text-secondary' : row.tone === 'warning' ? 'text-warning' : 'text-error'}`}>
                    {row.status}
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
