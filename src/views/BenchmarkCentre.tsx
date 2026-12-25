import React, { useState } from 'react';
import { Download, Play } from 'lucide-react';
import { useSage } from '../context/SageContext';
import { BENCHMARK_MATRIX } from '../data/sageData';

export const BenchmarkCentre: React.FC = () => {
  const { showToast, addAuditEvent } = useSage();
  const [running, setRunning] = useState(false);

  const handleRunSuite = () => {
    setRunning(true);
    showToast('Executing CIFAR-100 · 1,000-frame benchmark suite…');
    window.setTimeout(() => {
      setRunning(false);
      addAuditEvent({
        event: 'Benchmark Suite Run',
        transition: '6 candidates on RPI5-EDGE-01',
        outcome: 'PASS (INT8-PC OPTIMAL)',
        tone: 'secondary',
      });
      showToast('Benchmark suite completed — all 6 candidates verified');
    }, 1800);
  };

  const handleExportCsv = () => {
    const header = 'Candidate,LoadTime,MedianP95,Throughput,Accuracy,PeakRSS,CPUThreads,PeakTemp,SwitchOverhead,EstEnergy';
    const rows = BENCHMARK_MATRIX.map(
      (r) =>
        `"${r.name}","${r.loadTime}","${r.medianP95}","${r.throughput}","${r.accuracy}","${r.peakRss}","${r.cpuThreads}","${r.peakTemp}","${r.switchOverhead}","${r.estEnergy}"`
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sage-edge-benchmarks.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported benchmark matrix CSV');
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg border-b border-outline-variant pb-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-secondary-container text-on-secondary-container border border-secondary font-mono text-mono-sm uppercase">
              LOCKED WORKLOAD: CIFAR-100 · 1,000 FRAMES
            </span>
            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-primary-container text-on-primary-container border border-primary font-mono text-mono-sm uppercase whitespace-nowrap">
              DEVICE: RPI5 BCM2712 · 4P/4L
            </span>
          </div>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface tracking-tight">
            BENCHMARK CENTRE — HARDWARE EVIDENCE
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Hardware-attributed inference benchmarks comparing every model family on identical inputs, with before/during/after telemetry.
          </p>
        </div>

        <div className="flex flex-col items-start lg:items-end gap-gutter-sm">
          <div className="bg-surface-container border border-outline-variant rounded p-gutter-sm font-mono text-mono-sm text-on-surface-variant">
            Energy Provenance: <strong className="text-warning">ESTIMATED (PMIC VDD_CORE + 5V rail model)</strong>
          </div>
          <div className="flex flex-wrap gap-gutter-sm">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-primary"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={handleRunSuite}
              disabled={running}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container disabled:opacity-60"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{running ? 'Running Suite…' : 'Run Suite'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Before / During / After Capture Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant uppercase">Before Benchmark (Idle Baseline)</span>
          <span className="font-mono text-mono-md text-on-surface">CPU 8.4% · 1.50 GHz · 48.1 °C · 1.92 GB RAM</span>
          <span className="font-mono text-mono-sm text-secondary">Throttling: 0x00000 · Swap: 0 B</span>
        </article>
        <article className="bg-surface-container border border-primary rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-primary uppercase">During Benchmark (Peak Load)</span>
          <span className="font-mono text-mono-md text-on-surface">CPU 78.2% · 2.40 GHz · 66.4 °C · 3.14 GB RAM</span>
          <span className="font-mono text-mono-sm text-secondary">Throttling: 0x00000 · Disk: 14.2 MB/s</span>
        </article>
        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant uppercase">After Benchmark (Cooldown +10s)</span>
          <span className="font-mono text-mono-md text-on-surface">CPU 11.2% · 1.50 GHz · 52.8 °C · 1.98 GB RAM</span>
          <span className="font-mono text-mono-sm text-secondary">Memory Released: 1.16 GB · Clean</span>
        </article>
      </section>

      {/* Comparison Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">Latency Comparison (Median vs. P95 ms)</h2>
              <p className="font-body text-body-sm text-on-surface-variant">Lower is better · Dashed line marks 20.0 ms SLA target</p>
            </div>
            <span className="font-mono text-mono-sm text-secondary">UNIT: ms</span>
          </header>
          <svg viewBox="0 0 460 190" className="w-full h-auto" role="img" aria-label="Median and P95 Latency comparison across 6 candidates">
            <line x1="88" y1="20" x2="88" y2="160" stroke="#414845" strokeWidth="1" />
            <line x1="88" y1="160" x2="440" y2="160" stroke="#414845" strokeWidth="1" />
            <line x1="308" y1="16" x2="308" y2="164" stroke="#E45F5F" strokeWidth="1.25" strokeDasharray="4 3" />
            <text x="312" y="24" fill="#E45F5F" fontFamily="JetBrains Mono, monospace" fontSize="9">SLA 20.0 ms</text>

            <text x="8" y="37" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">FP32 Base</text>
            <rect x="88" y="26" width="240" height="7" rx="1" fill="#A3B86A" />
            <rect x="88" y="35" width="312" height="7" rx="1" fill="#E45F5F" />
            <text x="405" y="40" fill="#E45F5F" fontFamily="JetBrains Mono, monospace" fontSize="9">28.4</text>

            <text x="8" y="61" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">FP16 Half</text>
            <rect x="88" y="50" width="167" height="7" rx="1" fill="#A3B86A" />
            <rect x="88" y="59" width="215" height="7" rx="1" fill="#E9AD48" />
            <text x="308" y="64" fill="#E9AD48" fontFamily="JetBrains Mono, monospace" fontSize="9">19.6</text>

            <text x="8" y="85" fill="#D5EC98" fontFamily="JetBrains Mono, monospace" fontSize="9">INT8 PC</text>
            <rect x="88" y="74" width="103" height="7" rx="1" fill="#A3B86A" />
            <rect x="88" y="83" width="125" height="7" rx="1" fill="#43C98B" />
            <text x="218" y="88" fill="#43C98B" fontFamily="JetBrains Mono, monospace" fontSize="9">11.4</text>

            <text x="8" y="109" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">Pruned 50%</text>
            <rect x="88" y="98" width="130" height="7" rx="1" fill="#A3B86A" />
            <rect x="88" y="107" width="164" height="7" rx="1" fill="#43C98B" />
            <text x="257" y="112" fill="#E8EEE9" fontFamily="JetBrains Mono, monospace" fontSize="9">14.9</text>

            <text x="8" y="133" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">Distilled</text>
            <rect x="88" y="122" width="68" height="7" rx="1" fill="#A3B86A" />
            <rect x="88" y="131" width="86" height="7" rx="1" fill="#43C98B" />
            <text x="179" y="136" fill="#E8EEE9" fontFamily="JetBrains Mono, monospace" fontSize="9">7.8</text>

            <text x="8" y="155" fill="#43C98B" fontFamily="JetBrains Mono, monospace" fontSize="9">SAGE Auto</text>
            <rect x="88" y="144" width="108" height="7" rx="1" fill="#A3B86A" />
            <rect x="88" y="153" width="131" height="7" rx="1" fill="#43C98B" />
            <text x="224" y="158" fill="#43C98B" fontFamily="JetBrains Mono, monospace" fontSize="9">11.9</text>

            <text x="88" y="178" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">0 ms</text>
            <text x="198" y="178" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">10 ms</text>
            <text x="300" y="178" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">20 ms</text>
            <text x="410" y="178" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">30 ms</text>
          </svg>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">Accuracy vs. Peak RSS Footprint</h2>
              <p className="font-body text-body-sm text-on-surface-variant">Top-left is optimal (high accuracy, low memory) · Min accuracy 92.0%</p>
            </div>
            <span className="font-mono text-mono-sm text-primary">PARETO FRONTIER</span>
          </header>
          <svg viewBox="0 0 460 190" className="w-full h-auto" role="img" aria-label="Accuracy versus Peak RSS memory footprint scatter plot">
            <line x1="56" y1="16" x2="56" y2="156" stroke="#414845" strokeWidth="1" />
            <line x1="56" y1="156" x2="440" y2="156" stroke="#414845" strokeWidth="1" />
            <line x1="56" y1="86" x2="440" y2="86" stroke="#E9AD48" strokeWidth="1" strokeDasharray="4 3" />
            <text x="352" y="81" fill="#E9AD48" fontFamily="JetBrains Mono, monospace" fontSize="9">Min Acc 92.0%</text>

            <path d="M112,135 Q160,55 166,46 T258,34 T404,28" fill="none" stroke="#414845" strokeWidth="1.25" strokeDasharray="3 3" />

            <circle cx="112" cy="135" r="5" fill="#E9AD48" />
            <text x="120" y="138" fill="#E9AD48" fontFamily="JetBrains Mono, monospace" fontSize="9">Distilled (218MB, 88.9%)</text>

            <circle cx="166" cy="46" r="7" fill="#43C98B" stroke="#D5EC98" strokeWidth="1.5" />
            <text x="178" y="44" fill="#43C98B" fontFamily="JetBrains Mono, monospace" fontSize="9">INT8 / SAGE (412MB, 93.6%)</text>

            <circle cx="182" cy="82" r="5" fill="#A3B86A" />
            <text x="190" y="80" fill="#A3B86A" fontFamily="JetBrains Mono, monospace" fontSize="9">Pruned (468MB)</text>

            <circle cx="258" cy="34" r="5" fill="#8D9990" />
            <text x="266" y="37" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">FP16 (740MB)</text>

            <circle cx="404" cy="28" r="5" fill="#E45F5F" />
            <text x="328" y="22" fill="#E45F5F" fontFamily="JetBrains Mono, monospace" fontSize="9">FP32 (1.24GB)</text>

            <text x="16" y="28" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">95%</text>
            <text x="16" y="88" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">92%</text>
            <text x="16" y="152" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">88%</text>
            <text x="56" y="176" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">0 MB</text>
            <text x="196" y="176" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">512 MB</text>
            <text x="360" y="176" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">1,280 MB</text>
          </svg>
        </article>
      </section>

      {/* Candidate Comparison Matrix */}
      <section className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-sm">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Candidate Benchmark Matrix (Identical Workload &amp; Inputs)
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              FP32 Baseline vs. FP16 vs. INT8 vs. Pruned vs. Distilled vs. Adaptive SAGE
            </p>
          </div>
          <span className="font-mono text-mono-sm text-secondary">MEASURED ON RPI5-EDGE-01</span>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-high border-b border-outline-variant">
              <tr>
                <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Candidate</th>
                <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Load Time</th>
                <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Median / P95</th>
                <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Throughput</th>
                <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Accuracy</th>
                <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Peak RSS</th>
                <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">CPU / Threads</th>
                <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Peak Temp</th>
                <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Switch Overhead</th>
                <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Est. Energy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant font-mono text-mono-sm tabular-nums">
              {BENCHMARK_MATRIX.map((r) => (
                <tr key={r.name} className={r.highlight ? 'bg-primary-container/30' : ''}>
                  <td className={`px-gutter-sm py-gutter-xs ${r.primary ? 'text-primary' : 'text-on-surface'}`}>{r.name}</td>
                  <td className="px-gutter-sm py-gutter-xs">{r.loadTime}</td>
                  <td className={`px-gutter-sm py-gutter-xs ${r.primary ? 'text-secondary' : ''}`}>{r.medianP95}</td>
                  <td className={`px-gutter-sm py-gutter-xs ${r.primary ? 'text-secondary' : ''}`}>{r.throughput}</td>
                  <td className={`px-gutter-sm py-gutter-xs ${r.accWarn ? 'text-warning' : r.highlight ? 'text-secondary' : ''}`}>{r.accuracy}</td>
                  <td className={`px-gutter-sm py-gutter-xs ${r.rssWarn ? 'text-warning' : r.primary ? 'text-secondary' : ''}`}>{r.peakRss}</td>
                  <td className="px-gutter-sm py-gutter-xs">{r.cpuThreads}</td>
                  <td className="px-gutter-sm py-gutter-xs">{r.peakTemp}</td>
                  <td className="px-gutter-sm py-gutter-xs">{r.switchOverhead}</td>
                  <td className="px-gutter-sm py-gutter-xs text-warning">{r.estEnergy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
