import React, { useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Cpu,
  Download,
  Eraser,
  FileJson,
  FileSpreadsheet,
  FlaskConical,
  GitBranch,
  Play,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useSage } from '../context/SageContext';
import { BENCHMARK_MATRIX, HOST_PROFILES, OperatingProfile } from '../data/sageData';

const DIGIT_PRESETS: Record<string, number[]> = {
  '0': [
    0, 2, 6, 6, 3, 0, 0, 0,
    0, 6, 2, 1, 7, 1, 0, 0,
    1, 6, 0, 0, 6, 2, 0, 0,
    2, 5, 0, 0, 5, 2, 0, 0,
    2, 5, 0, 0, 6, 1, 0, 0,
    1, 6, 0, 0, 6, 1, 0, 0,
    0, 5, 3, 2, 6, 0, 0, 0,
    0, 1, 5, 6, 2, 0, 0, 0,
  ],
  '1': [
    0, 0, 0, 5, 3, 0, 0, 0,
    0, 0, 4, 7, 3, 0, 0, 0,
    0, 2, 1, 6, 3, 0, 0, 0,
    0, 0, 0, 6, 3, 0, 0, 0,
    0, 0, 0, 6, 3, 0, 0, 0,
    0, 0, 0, 6, 3, 0, 0, 0,
    0, 0, 0, 6, 3, 0, 0, 0,
    0, 1, 5, 7, 6, 3, 0, 0,
  ],
  '3': [
    0, 2, 6, 6, 5, 1, 0, 0,
    0, 4, 1, 0, 4, 4, 0, 0,
    0, 0, 0, 0, 4, 3, 0, 0,
    0, 0, 3, 6, 5, 0, 0, 0,
    0, 0, 0, 1, 6, 2, 0, 0,
    0, 0, 0, 0, 4, 4, 0, 0,
    0, 3, 1, 0, 4, 4, 0, 0,
    0, 2, 6, 7, 5, 1, 0, 0,
  ],
  '4': [
    0, 0, 0, 2, 6, 2, 0, 0,
    0, 0, 2, 6, 6, 2, 0, 0,
    0, 2, 6, 1, 6, 2, 0, 0,
    1, 6, 2, 0, 6, 2, 0, 0,
    2, 7, 6, 6, 7, 5, 1, 0,
    0, 1, 1, 1, 6, 2, 0, 0,
    0, 0, 0, 0, 6, 2, 0, 0,
    0, 0, 0, 0, 6, 2, 0, 0,
  ],
  '7': [
    0, 5, 7, 7, 7, 6, 1, 0,
    0, 2, 1, 0, 3, 6, 1, 0,
    0, 0, 0, 0, 5, 3, 0, 0,
    0, 0, 0, 3, 5, 0, 0, 0,
    0, 0, 1, 6, 2, 0, 0, 0,
    0, 0, 3, 5, 0, 0, 0, 0,
    0, 0, 5, 3, 0, 0, 0, 0,
    0, 0, 6, 2, 0, 0, 0, 0,
  ],
  '8': [
    0, 2, 6, 6, 4, 0, 0, 0,
    0, 5, 1, 1, 6, 1, 0, 0,
    0, 5, 2, 1, 5, 1, 0, 0,
    0, 1, 6, 6, 4, 0, 0, 0,
    0, 5, 2, 1, 6, 1, 0, 0,
    1, 6, 0, 0, 6, 2, 0, 0,
    0, 5, 1, 1, 6, 1, 0, 0,
    0, 2, 6, 6, 3, 0, 0, 0,
  ],
};

function scoreDigitGrid(grid: number[], modelName: string): { digit: number; prob: number }[] {
  const sum = grid.reduce((a, b) => a + b, 0);
  if (sum < 10) {
    return Array.from({ length: 10 }, (_, d) => ({ digit: d, prob: 10 }));
  }

  // Cosine similarity against canonical templates + simple geometric priors for missing digits
  const scores = Array.from({ length: 10 }, (_, d) => {
    const preset = DIGIT_PRESETS[String(d)];
    if (preset) {
      let dot = 0;
      let magA = 0;
      let magB = 0;
      for (let i = 0; i < 64; i++) {
        dot += grid[i] * preset[i];
        magA += grid[i] * grid[i];
        magB += preset[i] * preset[i];
      }
      const cos = magA && magB ? dot / Math.sqrt(magA * magB) : 0;
      return Math.exp(cos * 6.4);
    }
    // Lightweight heuristic scores for digits without explicit presets
    const topMass = grid.slice(0, 24).reduce((a, b) => a + b, 0) / sum;
    const midMass = grid.slice(24, 40).reduce((a, b) => a + b, 0) / sum;
    const botMass = grid.slice(40, 64).reduce((a, b) => a + b, 0) / sum;
    if (d === 2) return Math.exp(2.8 * (topMass + botMass) - midMass);
    if (d === 5) return Math.exp(2.6 * (topMass + midMass));
    if (d === 6) return Math.exp(2.8 * (botMass + midMass));
    if (d === 9) return Math.exp(2.8 * (topMass + midMass));
    return 1;
  });

  // Model precision sharpening factor (FP16 sharpest, distilled slightly softer)
  const sharpen = modelName.includes('fp16') ? 1.15 : modelName.includes('distill') ? 0.88 : 1.0;
  const powered = scores.map((s) => Math.pow(s, sharpen));
  const total = powered.reduce((a, b) => a + b, 0) || 1;
  return powered
    .map((v, digit) => ({ digit, prob: +((v / total) * 100).toFixed(1) }))
    .sort((a, b) => b.prob - a.prob);
}

function downloadBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/* =========================================================================
   1. INFERENCE & INPUT LAB
   ========================================================================= */
export const InferenceLab: React.FC = () => {
  const { currentModel, latencyMs, energyMj, profile, addAuditEvent, showToast } = useSage();
  const [grid, setGrid] = useState<number[]>(() => [...DIGIT_PRESETS['8']]);
  const [activePreset, setActivePreset] = useState<string>('8');
  const [isDrawing, setIsDrawing] = useState(false);
  const [batchCount, setBatchCount] = useState(142);

  const predictions = useMemo(() => scoreDigitGrid(grid, currentModel), [grid, currentModel]);
  const topPred = predictions[0];
  const nonZeroCells = grid.filter((v) => v > 0).length;
  const tensorNorm = Math.sqrt(grid.reduce((a, b) => a + b * b, 0));

  const paintCell = (idx: number, erase = false) => {
    setActivePreset('custom');
    setGrid((prev) => {
      const next = [...prev];
      next[idx] = erase ? 0 : Math.min(7, next[idx] + 4 || 6);
      return next;
    });
  };

  const handleLoadPreset = (key: string) => {
    setActivePreset(key);
    setGrid([...DIGIT_PRESETS[key]]);
  };

  const handleRunBatch = () => {
    const nextCount = batchCount + 64;
    setBatchCount(nextCount);
    addAuditEvent({
      event: 'Inference Batch',
      transition: `${currentModel} · pred=${topPred.digit} (${topPred.prob}%)`,
      outcome: `64 FRAMES IN ${latencyMs.toFixed(1)} MS P95`,
      tone: 'secondary',
    });
    showToast(`Executed 64-frame inference batch on ${currentModel} (top class: ${topPred.digit})`);
  };

  return (
    <div className="flex flex-col gap-gutter-xl" onMouseUp={() => setIsDrawing(false)}>
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg border-b border-outline-variant pb-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-primary uppercase">LIVE WORKLOAD SANDBOX</span>
          <h1 className="font-display text-display-lg text-on-surface">Inference &amp; Input Lab</h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Interactive 8×8 handwritten digit input tensor routed through the active edge model with real-time probability inspection.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={handleRunBatch}
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container transition-colors"
          >
            <Play className="w-4 h-4" />
            Run 64-Frame Batch
          </button>
          <button
            type="button"
            onClick={() => {
              setActivePreset('empty');
              setGrid(Array(64).fill(0));
            }}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-outline transition-colors"
          >
            <Eraser className="w-4 h-4" />
            Clear Tensor
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        {/* Interactive 8x8 Grid */}
        <div className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-surface">8×8 Input Matrix</h2>
            <span className="font-mono text-mono-sm text-on-surface-variant uppercase">
              {activePreset === 'custom' ? 'CUSTOM INPUT' : activePreset === 'empty' ? 'ZERO TENSOR' : `PRESET "${activePreset}"`}
            </span>
          </div>

          <div
            className="grid grid-cols-8 gap-1 bg-surface p-gutter-md rounded border border-outline-variant select-none aspect-square max-w-[360px] w-full mx-auto"
            onMouseLeave={() => setIsDrawing(false)}
          >
            {grid.map((val, idx) => {
              const alpha = val / 7;
              return (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Cell ${idx}, intensity ${val}`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setIsDrawing(true);
                    paintCell(idx, e.button === 2 || e.shiftKey);
                  }}
                  onMouseEnter={(e) => {
                    if (isDrawing) paintCell(idx, e.shiftKey);
                  }}
                  onClick={() => paintCell(idx, false)}
                  className="rounded-sm border border-outline-variant/60 flex items-center justify-center font-mono text-[10px] transition-colors cursor-crosshair"
                  style={{
                    backgroundColor:
                      val === 0 ? '#111815' : `rgba(163, 184, 106, ${Math.max(0.22, alpha).toFixed(2)})`,
                    color: alpha > 0.55 ? '#161F00' : '#8D9990',
                  }}
                >
                  {val}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">Load Digit Preset</span>
            <div className="flex flex-wrap gap-gutter-xs">
              {Object.keys(DIGIT_PRESETS).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleLoadPreset(key)}
                  className={`px-gutter-md py-gutter-xs rounded border font-mono text-mono-sm transition-colors ${
                    activePreset === key
                      ? 'bg-primary-container text-on-primary-container border-primary'
                      : 'bg-surface-container-high text-on-surface border-outline-variant hover:border-outline'
                  }`}
                >
                  {key}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setActivePreset('custom');
                  setGrid(Array.from({ length: 64 }, () => (Math.random() > 0.72 ? Math.ceil(Math.random() * 5) : 0)));
                }}
                className="px-gutter-md py-gutter-xs rounded border bg-surface-container-high text-on-surface-variant border-outline-variant hover:border-outline hover:text-on-surface font-mono text-mono-sm"
              >
                Noise
              </button>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant mt-gutter-xs">
              Click or drag to draw intensity (0–7). Hold Shift while dragging to erase.
            </p>
          </div>
        </div>

        {/* Classification Results & Telemetry */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
            <div className="bg-surface-container border border-outline-variant rounded-md p-gutter-md">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Active Model</span>
              <div className="font-mono text-mono-md text-primary mt-1 truncate">{currentModel}</div>
              <span className="font-mono text-mono-sm text-on-surface-variant">{profile}</span>
            </div>
            <div className="bg-surface-container border border-outline-variant rounded-md p-gutter-md">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Predicted Class</span>
              <div className="font-mono text-mono-xl text-secondary mt-1 tabular-nums">{topPred.digit}</div>
              <span className="font-mono text-mono-sm text-on-surface-variant">{topPred.prob}% conf.</span>
            </div>
            <div className="bg-surface-container border border-outline-variant rounded-md p-gutter-md">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Latency (P95)</span>
              <div className="font-mono text-mono-xl text-on-surface mt-1 tabular-nums">{latencyMs.toFixed(1)} ms</div>
              <span className="font-mono text-mono-sm text-secondary">SLA ≤ 20.0 ms</span>
            </div>
            <div className="bg-surface-container border border-outline-variant rounded-md p-gutter-md">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Batches Run</span>
              <div className="font-mono text-mono-xl text-on-surface mt-1 tabular-nums">{batchCount}</div>
              <span className="font-mono text-mono-sm text-on-surface-variant">{energyMj.toFixed(1)} mJ/inf</span>
            </div>
          </div>

          <div className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md flex-1">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface">Output Logit Distribution</h2>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                L2={tensorNorm.toFixed(1)} · nnz={nonZeroCells}/64
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {predictions.map((row, idx) => (
                <div key={row.digit} className="grid grid-cols-[44px_1fr_56px] items-center gap-gutter-md">
                  <span className="font-mono text-mono-sm text-on-surface tabular-nums">CLS {row.digit}</span>
                  <div className="h-3 bg-surface-container-highest rounded-sm overflow-hidden border border-outline-variant/60">
                    <div
                      className={`h-full transition-all duration-200 ${
                        idx === 0 ? 'bg-secondary' : idx === 1 ? 'bg-primary' : 'bg-outline'
                      }`}
                      style={{ width: `${Math.max(1, row.prob)}%` }}
                    />
                  </div>
                  <span
                    className={`font-mono text-mono-sm text-right tabular-nums ${
                      idx === 0 ? 'text-secondary font-semibold' : 'text-on-surface-variant'
                    }`}
                  >
                    {row.prob.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   2. MODEL REGISTRY
   ========================================================================= */
export const ModelRegistry: React.FC = () => {
  const { candidates, currentModel, setRoute, addAuditEvent, showToast } = useSage();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'VERIFIED' | 'REJECTED'>('ALL');

  const filtered = useMemo(() => {
    return candidates.filter((c) => {
      const matchesQ =
        c.id.toLowerCase().includes(query.toLowerCase()) || c.method.toLowerCase().includes(query.toLowerCase());
      const isRejected = c.status.toUpperCase().includes('REJECTED');
      if (statusFilter === 'REJECTED' && !isRejected) return false;
      if (statusFilter === 'VERIFIED' && isRejected) return false;
      return matchesQ;
    });
  }, [candidates, query, statusFilter]);

  return (
    <div className="flex flex-col gap-gutter-xl">
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg border-b border-outline-variant pb-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-primary uppercase">IMMUTABLE ARTIFACT CATALOG</span>
          <h1 className="font-display text-display-lg text-on-surface">Model Registry</h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Verified, active, and rejected edge model artifacts available to the adaptive controller.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRoute('compression-lab')}
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container transition-colors"
        >
          <Sliders className="w-4 h-4" />
          Open Compression Lab
        </button>
      </section>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by artifact ID or compression method..."
            className="w-full bg-surface-container border border-outline-variant rounded pl-9 pr-3 py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-gutter-xs">
          {(['ALL', 'VERIFIED', 'REJECTED'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-gutter-md py-gutter-xs rounded border font-label text-label-md transition-colors ${
                statusFilter === tab
                  ? 'bg-primary-container text-on-primary-container border-primary'
                  : 'bg-surface-container text-on-surface-variant border-outline-variant hover:text-on-surface'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-surface-container border border-outline-variant rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-high">
                <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-on-surface-variant uppercase">Artifact ID</th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-on-surface-variant uppercase">Method</th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-on-surface-variant uppercase">Size</th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-on-surface-variant uppercase">Accuracy</th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-on-surface-variant uppercase">P95 Latency</th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-on-surface-variant uppercase">Est. Energy</th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-on-surface-variant uppercase">Status</th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-on-surface-variant uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const isActive = c.id === currentModel;
                const isRejected = c.status.toUpperCase().includes('REJECTED');
                return (
                  <tr
                    key={c.id}
                    className={`border-b border-outline-variant/60 transition-colors hover:bg-surface-container-high/60 ${
                      isActive ? 'bg-primary-container/25' : ''
                    } ${c.muted ? 'opacity-70' : ''}`}
                  >
                    <td className="px-gutter-lg py-gutter-md font-mono text-mono-sm text-on-surface whitespace-nowrap">
                      {c.id}
                      {isActive && <span className="ml-2 text-primary font-semibold">[LIVE]</span>}
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-body text-body-md text-on-surface">{c.method}</td>
                    <td className="px-gutter-lg py-gutter-md font-mono text-mono-sm text-on-surface tabular-nums">{c.size}</td>
                    <td className="px-gutter-lg py-gutter-md font-mono text-mono-sm text-on-surface tabular-nums">{c.accuracy}</td>
                    <td className="px-gutter-lg py-gutter-md font-mono text-mono-sm text-on-surface tabular-nums">{c.p95Latency}</td>
                    <td className="px-gutter-lg py-gutter-md font-mono text-mono-sm text-on-surface-variant tabular-nums">{c.estEnergy}</td>
                    <td
                      className={`px-gutter-lg py-gutter-md font-mono text-mono-sm whitespace-nowrap ${
                        c.tone === 'primary'
                          ? 'text-primary'
                          : c.tone === 'secondary'
                          ? 'text-secondary'
                          : c.tone === 'warning'
                          ? 'text-warning'
                          : 'text-error'
                      }`}
                    >
                      {c.status}
                    </td>
                    <td className="px-gutter-lg py-gutter-md text-right whitespace-nowrap">
                      <button
                        type="button"
                        disabled={isRejected}
                        onClick={() => {
                          addAuditEvent({
                            event: 'Registry Inspect',
                            transition: `verified ${c.id}`,
                            outcome: isActive ? 'ALREADY LIVE' : 'READY FOR BENCHMARK',
                            tone: 'primary',
                          });
                          showToast(isActive ? `${c.id} is currently active` : `Verified ${c.id} checksum and metadata`);
                        }}
                        className={`px-gutter-sm py-gutter-xs rounded border font-label text-label-sm ${
                          isRejected
                            ? 'border-outline-variant text-on-surface-variant/50 cursor-not-allowed'
                            : 'border-outline text-on-surface hover:border-primary hover:text-primary'
                        }`}
                      >
                        {isRejected ? 'Blocked' : 'Verify'}
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-gutter-lg py-gutter-xl text-center font-body text-body-md text-on-surface-variant">
                    No matching model artifacts found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   3. ARCHITECTURE SEARCH
   ========================================================================= */
export const ArchitectureSearch: React.FC = () => {
  const { candidates, addCandidate, addAuditEvent, policy, showToast, setRoute } = useSage();
  const [quant, setQuant] = useState('INT8 Per-Channel');
  const [pruningPct, setPruningPct] = useState(25);
  const [channels, setChannels] = useState(32);

  const estSize = Math.max(0.65, +(2.4 * (1 - pruningPct / 160) * (channels / 32) * (quant.includes('FP16') ? 1.85 : 1)).toFixed(2));
  const estAcc = Math.min(98.9, Math.max(96.4, +(98.6 - pruningPct * 0.018 + (channels - 32) * 0.01 + (quant.includes('FP16') ? 0.3 : 0)).toFixed(1)));
  const estLat = Math.max(5.2, +(11.8 * (1 - pruningPct / 180) * (channels / 32) * (quant.includes('FP16') ? 1.65 : 1)).toFixed(1));
  const estEnergy = +(estLat * 1.55).toFixed(1);

  const handleQueue = () => {
    const slug = `sage-nas-${channels}c-p${pruningPct}-${quant.includes('FP16') ? 'f16' : 'i8'}`;
    addCandidate({
      id: slug,
      method: `NAS (${quant}, ${pruningPct}% pruned)`,
      size: `${estSize.toFixed(2)} MB`,
      accuracy: `${estAcc.toFixed(1)}%`,
      p95Latency: `${estLat.toFixed(1)} ms`,
      estEnergy: `${estEnergy.toFixed(1)} mJ`,
      status: 'UNVERIFIED (QUEUED)',
      tone: estAcc >= policy.minAccuracy && estLat <= policy.latencySlaMs ? 'warning' : 'error',
    });
    addAuditEvent({
      event: 'NAS Candidate Queued',
      transition: `new → ${slug}`,
      outcome: 'AWAITING HARDWARE BENCH',
      tone: 'primary',
    });
    showToast(`Queued candidate ${slug} in Model Registry`);
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg border-b border-outline-variant pb-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-primary uppercase">BOUNDED PARETO EXPLORATION</span>
          <h1 className="font-display text-display-lg text-on-surface">Architecture Search</h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Constrained neural architecture search targeting Raspberry Pi 5 latency and accuracy guardrails.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRoute('benchmark-centre')}
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-primary transition-colors"
        >
          <FlaskConical className="w-4 h-4" />
          Open Benchmark Centre
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <div className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg">
          <h2 className="font-headline text-headline-md text-on-surface flex items-center gap-gutter-sm">
            <GitBranch className="w-4 h-4 text-primary" />
            Search Space Proposal
          </h2>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">Quantization Scheme</span>
            <select
              value={quant}
              onChange={(e) => setQuant(e.target.value)}
              className="bg-surface-container-high border border-outline-variant rounded px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none"
            >
              <option>INT8 Per-Channel</option>
              <option>Mixed Precision (FP16/INT8)</option>
              <option>FP16 Half Precision</option>
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <div className="flex justify-between">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Structured Pruning Ratio</span>
              <span className="font-mono text-mono-sm text-primary tabular-nums">{pruningPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={60}
              step={5}
              value={pruningPct}
              onChange={(e) => setPruningPct(Number(e.target.value))}
              className="accent-primary"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <div className="flex justify-between">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Base Filter Channels</span>
              <span className="font-mono text-mono-sm text-primary tabular-nums">{channels}</span>
            </div>
            <input
              type="range"
              min={16}
              max={48}
              step={8}
              value={channels}
              onChange={(e) => setChannels(Number(e.target.value))}
              className="accent-primary"
            />
          </label>

          <div className="grid grid-cols-2 gap-gutter-md bg-surface p-gutter-md rounded border border-outline-variant">
            <div>
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Est. Size</span>
              <div className="font-mono text-mono-lg text-on-surface tabular-nums">{estSize} MB</div>
            </div>
            <div>
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Est. Accuracy</span>
              <div className={`font-mono text-mono-lg tabular-nums ${estAcc >= policy.minAccuracy ? 'text-secondary' : 'text-error'}`}>
                {estAcc}%
              </div>
            </div>
            <div>
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Est. P95 Latency</span>
              <div className={`font-mono text-mono-lg tabular-nums ${estLat <= policy.latencySlaMs ? 'text-secondary' : 'text-warning'}`}>
                {estLat} ms
              </div>
            </div>
            <div>
              <span className="font-label text-label-sm text-on-surface-variant uppercase">Est. Energy</span>
              <div className="font-mono text-mono-lg text-on-surface tabular-nums">{estEnergy} mJ</div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleQueue}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Queue Candidate Evaluation
          </button>
        </div>

        <div className="lg:col-span-7 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">Explored Candidates ({candidates.length})</h2>
            <span className="font-mono text-mono-sm text-on-surface-variant">
              SLA ≤ {policy.latencySlaMs.toFixed(1)} ms · ACC ≥ {policy.minAccuracy.toFixed(1)}%
            </span>
          </div>
          <div className="flex flex-col gap-gutter-sm max-h-[420px] overflow-y-auto pr-1">
            {candidates.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-gutter-md bg-surface-container-high border border-outline-variant rounded p-gutter-md"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-mono-sm text-on-surface">{c.id}</span>
                  <span className="font-body text-body-sm text-on-surface-variant">{c.method}</span>
                </div>
                <div className="flex items-center gap-gutter-lg font-mono text-mono-sm tabular-nums">
                  <span className="text-on-surface-variant">{c.size}</span>
                  <span className="text-on-surface">{c.accuracy}</span>
                  <span className="text-primary">{c.p95Latency}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   4. SYSTEM DIAGNOSTICS
   ========================================================================= */
export const SystemDiagnostics: React.FC = () => {
  const { host, monitoringActive, cpuPct, ramPct, tempC, latencyMs, policy } = useSage();
  const profile = HOST_PROFILES[host];

  const checks = [
    {
      name: 'Telemetry Bus Polling',
      source: 'sage-telem-agent',
      status: monitoringActive ? 'PASS' : 'PAUSED',
      ok: monitoringActive,
      detail: monitoringActive ? '500 ms interval active · 0 dropped samples' : 'Polling paused by operator',
    },
    {
      name: 'Memory Guardrail',
      source: '/proc/meminfo · cgroup v2',
      status: ramPct <= policy.maxRamCap ? 'PASS' : 'WARN',
      ok: ramPct <= policy.maxRamCap,
      detail: `${ramPct.toFixed(1)}% used vs ${policy.maxRamCap.toFixed(1)}% cap`,
    },
    {
      name: 'Latency SLA Gate',
      source: 'ort-runtime histogram',
      status: latencyMs <= policy.latencySlaMs ? 'PASS' : 'WARN',
      ok: latencyMs <= policy.latencySlaMs,
      detail: `${latencyMs.toFixed(1)} ms P95 vs ${policy.latencySlaMs.toFixed(1)} ms ceiling`,
    },
    {
      name: 'Thermal Sensor Provenance',
      source: profile.tempAvailable ? '/sys/class/thermal/thermal_zone0' : 'Win32 PerfCounters',
      status: !profile.tempAvailable ? 'N/A' : tempC !== null && tempC <= policy.thermalWarnC ? 'PASS' : 'WARN',
      ok: !profile.tempAvailable || (tempC !== null && tempC <= policy.thermalWarnC),
      detail: profile.tempAvailable && tempC !== null ? `${tempC.toFixed(1)} °C vs ${policy.thermalWarnC.toFixed(1)} °C limit` : 'Hardware thermal register unavailable on this host',
    },
    {
      name: 'PSI Contention Hooks',
      source: '/proc/pressure/{cpu,memory,io}',
      status: host === 'pi' ? 'PASS' : 'N/A',
      ok: true,
      detail: host === 'pi' ? 'Linux kernel PSI enabled and readable' : 'Windows host uses scheduler queue length fallback',
    },
    {
      name: 'CPU Headroom',
      source: 'procfs / schedutil',
      status: cpuPct < 80 ? 'PASS' : 'WARN',
      ok: cpuPct < 80,
      detail: `${cpuPct.toFixed(1)}% active utilization (${(100 - cpuPct).toFixed(1)}% headroom)`,
    },
  ];

  const psi = [
    { label: 'CPU Some Stall (10s)', value: +(cpuPct * 0.045).toFixed(2), warn: 15 },
    { label: 'Memory Some Stall (10s)', value: +(ramPct * 0.012).toFixed(2), warn: 8 },
    { label: 'I/O Some Stall (10s)', value: 0.42, warn: 10 },
  ];

  return (
    <div className="flex flex-col gap-gutter-xl">
      <section className="flex flex-col gap-gutter-xs border-b border-outline-variant pb-gutter-lg">
        <span className="font-label text-label-sm text-primary uppercase">SENSOR &amp; KERNEL INTEGRITY</span>
        <h1 className="font-display text-display-lg text-on-surface">System Diagnostics</h1>
        <p className="font-body text-body-lg text-on-surface-variant">
          Automated health audit, telemetry provenance status, and kernel pressure stall counters for {profile.label}.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
        {checks.map((chk) => (
          <div key={chk.name} className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-start justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-xs">
                {chk.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-warning shrink-0" />
                )}
                <h2 className="font-headline text-headline-sm text-on-surface">{chk.name}</h2>
              </div>
              <span
                className={`font-mono text-mono-sm ${
                  chk.status === 'PASS' ? 'text-secondary' : chk.status === 'N/A' ? 'text-on-surface-variant' : 'text-warning'
                }`}
              >
                {chk.status}
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">{chk.detail}</p>
            <span className="font-mono text-mono-sm text-on-surface-variant/80 pt-gutter-xs border-t border-outline-variant/60">
              {chk.source}
            </span>
          </div>
        ))}
      </div>

      <div className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-on-surface flex items-center gap-gutter-sm">
            <Activity className="w-4 h-4 text-primary" />
            Pressure Stall Information (PSI)
          </h2>
          <span className="font-mono text-mono-sm text-on-surface-variant">WINDOW: 10s AVG</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          {psi.map((item) => (
            <div key={item.label} className="flex flex-col gap-gutter-xs">
              <div className="flex justify-between font-mono text-mono-sm">
                <span className="text-on-surface-variant">{item.label}</span>
                <span className="text-on-surface tabular-nums">{item.value}%</span>
              </div>
              <div className="h-2.5 bg-surface-container-highest rounded-sm overflow-hidden border border-outline-variant/60">
                <div
                  className={`h-full ${item.value > item.warn ? 'bg-warning' : 'bg-secondary'}`}
                  style={{ width: `${Math.min(100, item.value * 5)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-headline-md text-on-surface flex items-center gap-gutter-sm">
          <Cpu className="w-4 h-4 text-primary" />
          Host Inventory Snapshot
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md pt-gutter-sm">
          {profile.specs.map(([k, v]) => (
            <div key={k} className="bg-surface border border-outline-variant rounded p-gutter-md">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">{k}</span>
              <div className="font-mono text-mono-sm text-on-surface mt-1">{v}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   5. EVIDENCE & REPORTS
   ========================================================================= */
export const EvidenceReports: React.FC = () => {
  const { auditLog, host, profile, currentModel, policy, candidates, showToast } = useSage();
  const [toneFilter, setToneFilter] = useState<'all' | 'secondary' | 'warning' | 'error' | 'primary'>('all');

  const filteredLog = useMemo(
    () => (toneFilter === 'all' ? auditLog : auditLog.filter((e) => e.tone === toneFilter)),
    [auditLog, toneFilter]
  );

  const exportAuditJson = () => {
    downloadBlob(
      'sage-edge-audit-log.json',
      JSON.stringify({ host, profile, currentModel, exportedAt: new Date().toISOString(), events: auditLog }, null, 2),
      'application/json'
    );
    showToast('Downloaded sage-edge-audit-log.json');
  };

  const exportAuditCsv = () => {
    const header = 'timestamp,event,transition,outcome,tone';
    const rows = auditLog.map((e) => `"${e.timestamp}","${e.event}","${e.transition}","${e.outcome}","${e.tone}"`);
    downloadBlob('sage-edge-audit-log.csv', [header, ...rows].join('\n'), 'text/csv');
    showToast('Downloaded sage-edge-audit-log.csv');
  };

  const exportBenchmarkCsv = () => {
    const header = 'model,loadTime,medianP95,throughput,accuracy,peakRss,peakTemp,switchOverhead,estEnergy';
    const rows = BENCHMARK_MATRIX.map(
      (b) => `"${b.name}","${b.loadTime}","${b.medianP95}","${b.throughput}","${b.accuracy}","${b.peakRss}","${b.peakTemp}","${b.switchOverhead}","${b.estEnergy}"`
    );
    downloadBlob('sage-edge-benchmarks.csv', [header, ...rows].join('\n'), 'text/csv');
    showToast('Downloaded sage-edge-benchmarks.csv');
  };

  const exportFullBundle = () => {
    downloadBlob(
      'sage-edge-evidence-bundle.json',
      JSON.stringify({ host, profile, currentModel, policy, candidates, benchmarks: BENCHMARK_MATRIX, auditLog }, null, 2),
      'application/json'
    );
    showToast('Downloaded full evidence bundle JSON');
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <section className="flex flex-col gap-gutter-xs border-b border-outline-variant pb-gutter-lg">
        <span className="font-label text-label-sm text-primary uppercase">VERIFIABLE AUDIT ARTIFACTS</span>
        <h1 className="font-display text-display-lg text-on-surface">Evidence &amp; Reports</h1>
        <p className="font-body text-body-lg text-on-surface-variant">
          Export timestamped adaptation decisions, benchmark tables, and policy configurations for independent verification.
        </p>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <button
          type="button"
          onClick={exportAuditJson}
          className="bg-surface-container border border-outline-variant hover:border-primary rounded-md p-gutter-lg text-left flex flex-col gap-gutter-sm transition-colors"
        >
          <FileJson className="w-5 h-5 text-primary" />
          <span className="font-headline text-headline-sm text-on-surface">Audit Log (JSON)</span>
          <span className="font-body text-body-sm text-on-surface-variant">{auditLog.length} recorded decision events</span>
        </button>
        <button
          type="button"
          onClick={exportAuditCsv}
          className="bg-surface-container border border-outline-variant hover:border-primary rounded-md p-gutter-lg text-left flex flex-col gap-gutter-sm transition-colors"
        >
          <FileSpreadsheet className="w-5 h-5 text-secondary" />
          <span className="font-headline text-headline-sm text-on-surface">Audit Log (CSV)</span>
          <span className="font-body text-body-sm text-on-surface-variant">Spreadsheet-ready transition trace</span>
        </button>
        <button
          type="button"
          onClick={exportBenchmarkCsv}
          className="bg-surface-container border border-outline-variant hover:border-primary rounded-md p-gutter-lg text-left flex flex-col gap-gutter-sm transition-colors"
        >
          <Download className="w-5 h-5 text-warning" />
          <span className="font-headline text-headline-sm text-on-surface">Benchmark Matrix (CSV)</span>
          <span className="font-body text-body-sm text-on-surface-variant">{BENCHMARK_MATRIX.length} evaluated candidate runs</span>
        </button>
        <button
          type="button"
          onClick={exportFullBundle}
          className="bg-surface-container border border-outline-variant hover:border-primary rounded-md p-gutter-lg text-left flex flex-col gap-gutter-sm transition-colors"
        >
          <ShieldCheck className="w-5 h-5 text-primary" />
          <span className="font-headline text-headline-sm text-on-surface">Full Evidence Bundle</span>
          <span className="font-body text-body-sm text-on-surface-variant">Policy, registry, benchmarks &amp; logs</span>
        </button>
      </div>

      <div className="bg-surface-container border border-outline-variant rounded-md overflow-hidden flex flex-col">
        <div className="px-gutter-lg py-gutter-md border-b border-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">Live Adaptation Audit Log</h2>
          <div className="flex flex-wrap gap-gutter-xs">
            {(['all', 'primary', 'secondary', 'warning', 'error'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setToneFilter(t)}
                className={`px-gutter-sm py-gutter-xs rounded border font-label text-label-sm uppercase ${
                  toneFilter === t
                    ? 'bg-primary-container text-on-primary-container border-primary'
                    : 'bg-surface-container-high text-on-surface-variant border-outline-variant hover:text-on-surface'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-high">
                <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-on-surface-variant uppercase">UTC Timestamp</th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-on-surface-variant uppercase">Event</th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-on-surface-variant uppercase">Transition</th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-sm text-on-surface-variant uppercase">Outcome</th>
              </tr>
            </thead>
            <tbody>
              {filteredLog.map((e) => (
                <tr key={e.id} className="border-b border-outline-variant/60 hover:bg-surface-container-high/50">
                  <td className="px-gutter-lg py-gutter-md font-mono text-mono-sm text-on-surface-variant tabular-nums">{e.timestamp}</td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-md text-on-surface">{e.event}</td>
                  <td className="px-gutter-lg py-gutter-md font-mono text-mono-sm text-on-surface">{e.transition}</td>
                  <td
                    className={`px-gutter-lg py-gutter-md font-mono text-mono-sm ${
                      e.tone === 'secondary'
                        ? 'text-secondary'
                        : e.tone === 'warning'
                        ? 'text-warning'
                        : e.tone === 'error'
                        ? 'text-error'
                        : 'text-primary'
                    }`}
                  >
                    {e.outcome}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   6. SETTINGS & POLICY GUARDRAILS
   ========================================================================= */
const DEFAULT_GUARDRAILS = {
  maxRamCap: 80.0,
  latencySlaMs: 20.0,
  minAccuracy: 97.5,
  thermalWarnC: 75.0,
  cooldownS: 5.0,
  hysteresisPct: 3.0,
};

export const SettingsView: React.FC = () => {
  const { policy, updatePolicy, host, setHost, profile, setProfile, monitoringActive, toggleMonitoring, showToast } = useSage();
  const [draft, setDraft] = useState(policy);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updatePolicy(draft);
  };

  const handleReset = () => {
    setDraft(DEFAULT_GUARDRAILS);
    updatePolicy(DEFAULT_GUARDRAILS);
    showToast('Policy guardrails reset to tactical defaults');
  };

  const fields: { key: keyof typeof draft; label: string; unit: string; min: number; max: number; step: number }[] = [
    { key: 'maxRamCap', label: 'Maximum RAM Cap', unit: '%', min: 30, max: 95, step: 1 },
    { key: 'latencySlaMs', label: 'P95 Latency SLA', unit: 'ms', min: 5, max: 60, step: 0.5 },
    { key: 'minAccuracy', label: 'Minimum Accuracy Floor', unit: '%', min: 85, max: 99, step: 0.1 },
    { key: 'thermalWarnC', label: 'Thermal Ceiling', unit: '°C', min: 50, max: 90, step: 1 },
    { key: 'cooldownS', label: 'Switch Cooldown Window', unit: 's', min: 1, max: 60, step: 1 },
    { key: 'hysteresisPct', label: 'Hysteresis Band', unit: '%', min: 0.5, max: 15, step: 0.5 },
  ];

  return (
    <div className="flex flex-col gap-gutter-xl">
      <section className="flex flex-col gap-gutter-xs border-b border-outline-variant pb-gutter-lg">
        <span className="font-label text-label-sm text-primary uppercase">CONTROLLER GOVERNANCE</span>
        <h1 className="font-display text-display-lg text-on-surface">Settings &amp; Guardrails</h1>
        <p className="font-body text-body-lg text-on-surface-variant">
          Configure adaptive safety bounds, target host platform, and operating profile preferences persisted locally.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg"
        >
          <h2 className="font-headline text-headline-md text-on-surface">Adaptive Policy Guardrails</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
            {fields.map((f) => (
              <label key={f.key} className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">
                  {f.label} ({f.unit})
                </span>
                <input
                  type="number"
                  min={f.min}
                  max={f.max}
                  step={f.step}
                  value={draft[f.key]}
                  onChange={(e) => setDraft((prev) => ({ ...prev, [f.key]: Number(e.target.value) }))}
                  className="bg-surface-container-high border border-outline-variant rounded px-gutter-md py-gutter-sm font-mono text-mono-md text-on-surface tabular-nums focus:border-primary focus:outline-none"
                />
              </label>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm border-t border-outline-variant">
            <button
              type="submit"
              className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container transition-colors"
            >
              <Save className="w-4 h-4" />
              Save Policy Guardrails
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-outline transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Defaults
            </button>
          </div>
        </form>

        <div className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg">
          <h2 className="font-headline text-headline-md text-on-surface">Runtime Preferences</h2>

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">Target Host Platform</span>
            <div className="grid grid-cols-1 gap-gutter-xs">
              {(['pi', 'win'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setHost(k)}
                  className={`px-gutter-md py-gutter-sm rounded border text-left font-mono text-mono-sm transition-colors ${
                    host === k
                      ? 'bg-primary-container text-on-primary-container border-primary'
                      : 'bg-surface-container-high text-on-surface border-outline-variant hover:border-outline'
                  }`}
                >
                  {HOST_PROFILES[k].label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">Operating Profile</span>
            <div className="grid grid-cols-1 gap-gutter-xs">
              {(['HIGH-ACCURACY', 'BALANCED-TACTICAL', 'LOW-POWER'] as OperatingProfile[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setProfile(p)}
                  className={`px-gutter-md py-gutter-sm rounded border text-left font-mono text-mono-sm transition-colors ${
                    profile === p
                      ? 'bg-primary-container text-on-primary-container border-primary'
                      : 'bg-surface-container-high text-on-surface border-outline-variant hover:border-outline'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-gutter-sm border-t border-outline-variant">
            <span className="font-body text-body-md text-on-surface">Live Telemetry Polling</span>
            <button
              type="button"
              onClick={toggleMonitoring}
              className={`px-gutter-md py-gutter-xs rounded border font-mono text-mono-sm ${
                monitoringActive
                  ? 'border-secondary text-secondary bg-secondary-container/40'
                  : 'border-warning text-warning bg-warning-container/40'
              }`}
            >
              {monitoringActive ? 'ENABLED' : 'PAUSED'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              localStorage.removeItem('sage_edge_state_v1');
              setHost('pi');
              setProfile('BALANCED-TACTICAL');
              setDraft(DEFAULT_GUARDRAILS);
              updatePolicy(DEFAULT_GUARDRAILS);
              showToast('Cleared saved local preferences');
            }}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-error/50 text-error hover:bg-error-container/30 font-label text-label-md transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Clear Saved State
          </button>
        </div>
      </div>
    </div>
  );
};
