export type RouteId =
  | 'mission-control'
  | 'digital-twin'
  | 'adaptive-intelligence'
  | 'jury-challenge'
  | 'live-task-manager'
  | 'inference-lab'
  | 'compression-lab'
  | 'benchmark-centre'
  | 'model-registry'
  | 'architecture-search'
  | 'system-diagnostics'
  | 'evidence-reports'
  | 'settings';

export type HostKey = 'pi' | 'win';
export type OperatingProfile = 'HIGH-ACCURACY' | 'BALANCED-TACTICAL' | 'LOW-POWER';

export interface LogicalCpu {
  id: number;
  phys: number;
  util: number;
  usr: number;
  sys: number;
  idle: number;
  iow: number;
  irq: number;
  sirq: number;
  nice: number;
  freq: string;
  min: string;
  max: string;
  gov: string;
  ctx: string;
  intr: string;
  temp: string;
}

export interface HostProfile {
  key: HostKey;
  label: string;
  nodeBadge: string;
  boardTitle: string;
  boardSub: string;
  socName: string;
  cpuPct: number;
  ramUsed: number;
  ramTotal: number;
  ramAvail: number;
  ramPct: number;
  ramCapLabel: string;
  freq: string;
  coresLabel: string;
  load: string;
  kernel: string;
  headroom: string;
  smt: string;
  cache: string;
  numa: string;
  tempAvailable: boolean;
  tempC: number | null;
  specs: [string, string][];
  physicalCores: { core: string; logical: number[]; role: string }[];
  logicalCpus: LogicalCpu[];
}

export interface ProcessItem {
  pid: number;
  name: string;
  group: 'sage' | 'workload' | 'system';
  status: 'RUNNING' | 'OBSERVING' | 'BOUNDED' | 'PROTECTED' | 'PAUSED' | 'STOPPED';
  cpu: string;
  cpuNum: number;
  rss: string;
  threads: number;
  io: string;
  runtime: string;
  prio: string;
  cmd: string;
  ppid: string;
  aff: string;
  rssVms: string;
  pssUss: string;
  tids: string[];
  logs: string;
}

export interface ThreadItem {
  tid: number;
  name: string;
  state: string;
  cpu: string;
  aff: string;
  last: string;
  pol: string;
  ctx: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  event: string;
  transition: string;
  outcome: string;
  tone: 'secondary' | 'error' | 'warning' | 'primary';
}

export interface TechEntry {
  key: string;
  label: string;
  size: string;
  ratio: string;
  sDelta: string;
  acc: string;
  aDelta: string;
  aGate: string;
  lat: string;
  speed: string;
  lGate: string;
  ram: string;
  nrg: string;
  status: string;
  note: string;
  verdict: string;
}

export interface CandidateRow {
  id: string;
  method: string;
  size: string;
  accuracy: string;
  p95Latency: string;
  estEnergy: string;
  status: string;
  tone: 'primary' | 'secondary' | 'warning' | 'error';
  muted?: boolean;
}

export const HOST_PROFILES: Record<HostKey, HostProfile> = {
  pi: {
    key: 'pi',
    label: 'Raspberry Pi 5 (ARM64)',
    nodeBadge: 'NODE: RPI5-EDGE-01 · 4P / 4L',
    boardTitle: 'Raspberry Pi 5 · Hardware Explorer',
    boardSub: 'BCM2712 ARM64 · 8 GB LPDDR4X · 4 Physical / 4 Logical',
    socName: 'BCM2712',
    cpuPct: 42.6,
    ramUsed: 2.84,
    ramTotal: 8.0,
    ramAvail: 5.16,
    ramPct: 35.5,
    ramCapLabel: '8GB',
    freq: '2.40 GHz',
    coresLabel: '4 cores · 2.40 GHz',
    load: 'LOAD: 1.42 · 1.18 · 0.94',
    kernel: 'KERNEL: 6.6.51-rpi-v8',
    headroom: 'HEADROOM: 57.4%',
    smt: 'SMT: NOT APPLICABLE (1 thread/core)',
    cache: 'L1d 256 KB (4×64KB) · L1i 256 KB (4×64KB) · L2 2 MB (4×512KB) · L3 2 MB Shared',
    numa: 'NUMA Nodes: 1 (node0: CPUs 0–3)',
    tempAvailable: true,
    tempC: 61.2,
    specs: [
      ['Manufacturer', 'ARM Holdings / Broadcom'],
      ['Processor', 'Cortex-A76 (BCM2712)'],
      ['Architecture', 'aarch64 (ARMv8.2-A)'],
      ['ISA Extensions', 'NEON, FP16, DotProd, AES'],
      ['Physical Cores', '4'],
      ['Logical CPUs', '4'],
      ['OS / Kernel', 'Debian 12 · 6.6.51-rpi-v8'],
      ['Package', '1 Socket · SoC'],
    ],
    physicalCores: [
      { core: 'Physical Core 0', logical: [0], role: 'Cortex-A76' },
      { core: 'Physical Core 1', logical: [1], role: 'Cortex-A76' },
      { core: 'Physical Core 2', logical: [2], role: 'Cortex-A76' },
      { core: 'Physical Core 3', logical: [3], role: 'Cortex-A76' },
    ],
    logicalCpus: [
      { id: 0, phys: 0, util: 58.2, usr: 44.1, sys: 10.2, idle: 41.8, iow: 1.4, irq: 0.8, sirq: 1.7, nice: 0.0, freq: '2400 MHz', min: '1500', max: '2400', gov: 'schedutil', ctx: '4,120/s', intr: '2,140/s', temp: '61.2 °C (SoC)' },
      { id: 1, phys: 1, util: 44.1, usr: 32.8, sys: 8.4, idle: 55.9, iow: 0.9, irq: 0.5, sirq: 1.5, nice: 0.0, freq: '2400 MHz', min: '1500', max: '2400', gov: 'schedutil', ctx: '3,680/s', intr: '1,620/s', temp: 'UNAVAILABLE' },
      { id: 2, phys: 2, util: 36.4, usr: 27.1, sys: 7.2, idle: 63.6, iow: 0.6, irq: 0.4, sirq: 1.1, nice: 0.0, freq: '2200 MHz', min: '1500', max: '2400', gov: 'schedutil', ctx: '3,410/s', intr: '1,410/s', temp: 'UNAVAILABLE' },
      { id: 3, phys: 3, util: 31.7, usr: 23.4, sys: 6.5, idle: 68.3, iow: 0.5, irq: 0.3, sirq: 1.0, nice: 0.0, freq: '1800 MHz', min: '1500', max: '2400', gov: 'schedutil', ctx: '3,610/s', intr: '1,240/s', temp: 'UNAVAILABLE' },
    ],
  },
  win: {
    key: 'win',
    label: 'Windows 11 Workstation',
    nodeBadge: 'NODE: WIN11-WS-01 · 6P / 12L',
    boardTitle: 'Windows 11 Workstation · Hardware Explorer',
    boardSub: 'x86_64 · 32 GB DDR5 · 6 Physical / 12 Logical (SMT ON)',
    socName: 'x86_64',
    cpuPct: 24.8,
    ramUsed: 11.4,
    ramTotal: 32.0,
    ramAvail: 20.6,
    ramPct: 35.6,
    ramCapLabel: '32GB',
    freq: '4.20 GHz',
    coresLabel: '6P / 12L · 4.20 GHz',
    load: 'QUEUE: 2 runnable',
    kernel: 'OS: Windows 11 24H2',
    headroom: 'HEADROOM: 75.2%',
    smt: 'SMT: ACTIVE (2 logical CPUs / physical core)',
    cache: 'L1d 288 KB · L1i 192 KB · L2 7.5 MB · L3 18 MB SmartCache',
    numa: 'NUMA Nodes: 1 (node0: CPUs 0–11)',
    tempAvailable: false,
    tempC: null,
    specs: [
      ['Manufacturer', 'Intel Corporation'],
      ['Processor', 'Core i5-13600H (Sample)'],
      ['Architecture', 'x86_64 (64-bit)'],
      ['ISA Extensions', 'AVX2, FMA, VNNI, AES-NI'],
      ['Physical Cores', '6 (Sampled P-Core Group)'],
      ['Logical CPUs', '12 (SMT Active)'],
      ['OS / Kernel', 'Windows 11 · NT 10.0.26100'],
      ['Package', '1 Socket'],
    ],
    physicalCores: [
      { core: 'Physical Core 0', logical: [0, 1], role: 'SMT Pair' },
      { core: 'Physical Core 1', logical: [2, 3], role: 'SMT Pair' },
      { core: 'Physical Core 2', logical: [4, 5], role: 'SMT Pair' },
      { core: 'Physical Core 3', logical: [6, 7], role: 'SMT Pair' },
    ],
    logicalCpus: [
      { id: 0, phys: 0, util: 38.4, usr: 29.1, sys: 7.2, idle: 61.6, iow: 0.4, irq: 0.5, sirq: 1.2, nice: 0.0, freq: '4200 MHz', min: '800', max: '4700', gov: 'Balanced', ctx: '9,410/s', intr: '3,110/s', temp: 'UNAVAILABLE' },
      { id: 1, phys: 0, util: 22.1, usr: 16.4, sys: 4.5, idle: 77.9, iow: 0.2, irq: 0.3, sirq: 0.7, nice: 0.0, freq: '4200 MHz', min: '800', max: '4700', gov: 'Balanced', ctx: '6,120/s', intr: '1,840/s', temp: 'UNAVAILABLE' },
      { id: 2, phys: 1, util: 31.0, usr: 24.0, sys: 5.2, idle: 69.0, iow: 0.3, irq: 0.4, sirq: 1.1, nice: 0.0, freq: '4000 MHz', min: '800', max: '4700', gov: 'Balanced', ctx: '7,200/s', intr: '2,100/s', temp: 'UNAVAILABLE' },
      { id: 3, phys: 1, util: 18.6, usr: 13.8, sys: 3.8, idle: 81.4, iow: 0.1, irq: 0.2, sirq: 0.7, nice: 0.0, freq: '4000 MHz', min: '800', max: '4700', gov: 'Balanced', ctx: '4,890/s', intr: '1,420/s', temp: 'UNAVAILABLE' },
    ],
  },
};

export const INITIAL_PROCESSES: ProcessItem[] = [
  {
    pid: 4102,
    name: 'sage-inference-svc',
    group: 'sage',
    status: 'RUNNING',
    cpu: '24.2%',
    cpuNum: 24.2,
    rss: '412 MB',
    threads: 6,
    io: '8.2 / 0.4 MB/s',
    runtime: '01:42:18',
    prio: '-5',
    cmd: '/opt/sage-edge/bin/sage-infer --model sage-cnn-int8-pc',
    ppid: 'PPID 1 · 0 children',
    aff: '0x0F (CPUs 0–3)',
    rssVms: '412 MB / 1.18 GB',
    pssUss: '388 MB / 374 MB',
    tids: [
      'TID 4102 · sage-main-loop · S · 1.2% · CPU 0',
      'TID 4104 · ort-intra-0 · R · 8.4% · CPU 0',
      'TID 4105 · ort-intra-1 · R · 7.9% · CPU 1',
      'TID 4106 · ort-intra-2 · S · 4.1% · CPU 2',
    ],
    logs: '[08:58:02] Verified model sage-cnn-int8-pc active (P95 11.4 ms)\n[08:58:10] Frame batch #8412 completed with 0 dropped frames',
  },
  {
    pid: 4118,
    name: 'sage-adaptive-ctrl',
    group: 'sage',
    status: 'OBSERVING',
    cpu: '2.1%',
    cpuNum: 2.1,
    rss: '96 MB',
    threads: 3,
    io: '0.1 / 0.6 MB/s',
    runtime: '01:42:19',
    prio: '-10',
    cmd: '/opt/sage-edge/bin/sage-ctrl --policy balanced',
    ppid: 'PPID 1 · 0 children',
    aff: '0x0F (CPUs 0–3)',
    rssVms: '96 MB / 340 MB',
    pssUss: '84 MB / 79 MB',
    tids: [
      'TID 4118 · ctrl-arbiter · S · 1.1% · CPU 2',
      'TID 4119 · psi-watcher · S · 0.6% · CPU 1',
      'TID 4120 · evidence-sync · S · 0.4% · CPU 3',
    ],
    logs: '[08:58:04] PSI cpu some=1.84%, mem some=0.12% — within guardrails\n[08:58:12] Headroom 57.4% — no candidate switch required',
  },
  {
    pid: 4290,
    name: 'workload-matrix-op',
    group: 'workload',
    status: 'BOUNDED',
    cpu: '14.1%',
    cpuNum: 14.1,
    rss: '680 MB',
    threads: 4,
    io: '4.1 / 3.8 MB/s',
    runtime: '00:18:04',
    prio: '+5',
    cmd: '/opt/sage-edge/bench/workload-matrix --cap-mb 768',
    ppid: 'PPID 4118 · 0 children',
    aff: '0x0C (CPUs 2–3)',
    rssVms: '680 MB / 1.42 GB',
    pssUss: '658 MB / 642 MB',
    tids: [
      'TID 4290 · matmul-worker-0 · R · 5.2% · CPU 2',
      'TID 4291 · matmul-worker-1 · R · 4.9% · CPU 3',
      'TID 4292 · mem-allocator · S · 2.4% · CPU 1',
    ],
    logs: '[08:57:50] Bounded background pressure active (680 MB / 768 MB cap)',
  },
  {
    pid: 4305,
    name: 'telemetry-exporter',
    group: 'workload',
    status: 'RUNNING',
    cpu: '1.2%',
    cpuNum: 1.2,
    rss: '48 MB',
    threads: 2,
    io: '0.2 / 0.4 MB/s',
    runtime: '01:42:10',
    prio: '0',
    cmd: '/opt/sage-edge/bin/telem-agent --interval 1000ms',
    ppid: 'PPID 1 · 0 children',
    aff: '0x0F (CPUs 0–3)',
    rssVms: '48 MB / 180 MB',
    pssUss: '41 MB / 38 MB',
    tids: [
      'TID 4305 · proc-poller · S · 0.8% · CPU 1',
      'TID 4306 · ws-sink · S · 0.4% · CPU 3',
    ],
    logs: '[08:58:13] Published 68 metrics to SAGE-EDGE telemetry bus',
  },
  {
    pid: 1,
    name: 'systemd',
    group: 'system',
    status: 'PROTECTED',
    cpu: '0.3%',
    cpuNum: 0.3,
    rss: '14 MB',
    threads: 1,
    io: '0.0 / 0.1 MB/s',
    runtime: '14:22:09',
    prio: '0',
    cmd: '/sbin/init',
    ppid: 'PPID 0 · 42 children',
    aff: '0x0F (CPUs 0–3)',
    rssVms: '14 MB / 168 MB',
    pssUss: '11 MB / 9 MB',
    tids: ['TID 1 · systemd · S · 0.3% · CPU 0'],
    logs: '[System daemon] Protected OS init process',
  },
  {
    pid: 512,
    name: 'systemd-journald',
    group: 'system',
    status: 'PROTECTED',
    cpu: '0.7%',
    cpuNum: 0.7,
    rss: '64 MB',
    threads: 1,
    io: '0.1 / 0.9 MB/s',
    runtime: '14:22:05',
    prio: '0',
    cmd: '/lib/systemd/systemd-journald',
    ppid: 'PPID 1 · 0 children',
    aff: '0x0F (CPUs 0–3)',
    rssVms: '64 MB / 210 MB',
    pssUss: '52 MB / 44 MB',
    tids: ['TID 512 · journald · S · 0.7% · CPU 2'],
    logs: '[System daemon] Kernel & unit journal logging active',
  },
];

export const THREADS_BY_PID: Record<string, ThreadItem[]> = {
  '4102': [
    { tid: 4102, name: 'sage-main-loop', state: 'S (Sleeping)', cpu: '1.2%', aff: '0x0F (0-3)', last: 'CPU 0', pol: 'SCHED_OTHER / 0', ctx: '420/s' },
    { tid: 4104, name: 'ort-intra-0', state: 'R (Running)', cpu: '8.4%', aff: '0x03 (0-1)', last: 'CPU 0', pol: 'SCHED_OTHER / -5', ctx: '1,840/s' },
    { tid: 4105, name: 'ort-intra-1', state: 'R (Running)', cpu: '7.9%', aff: '0x03 (0-1)', last: 'CPU 1', pol: 'SCHED_OTHER / -5', ctx: '1,790/s' },
    { tid: 4106, name: 'ort-intra-2', state: 'S (Sleeping)', cpu: '4.1%', aff: '0x0C (2-3)', last: 'CPU 2', pol: 'SCHED_OTHER / -5', ctx: '920/s' },
    { tid: 4107, name: 'frame-ingest', state: 'S (Sleeping)', cpu: '2.1%', aff: '0x0F (0-3)', last: 'CPU 3', pol: 'SCHED_OTHER / 0', ctx: '610/s' },
    { tid: 4108, name: 'telemetry-emit', state: 'S (Sleeping)', cpu: '0.5%', aff: '0x08 (3)', last: 'CPU 3', pol: 'SCHED_OTHER / 0', ctx: '110/s' },
  ],
  '4118': [
    { tid: 4118, name: 'ctrl-arbiter', state: 'S (Sleeping)', cpu: '1.1%', aff: '0x0F (0-3)', last: 'CPU 2', pol: 'SCHED_OTHER / -10', ctx: '210/s' },
    { tid: 4119, name: 'psi-watcher', state: 'S (Sleeping)', cpu: '0.6%', aff: '0x0F (0-3)', last: 'CPU 1', pol: 'SCHED_OTHER / 0', ctx: '140/s' },
    { tid: 4120, name: 'evidence-sync', state: 'S (Sleeping)', cpu: '0.4%', aff: '0x0F (0-3)', last: 'CPU 3', pol: 'SCHED_OTHER / 0', ctx: '65/s' },
  ],
  '4290': [
    { tid: 4290, name: 'matmul-worker-0', state: 'R (Running)', cpu: '5.2%', aff: '0x0C (2-3)', last: 'CPU 2', pol: 'SCHED_OTHER / +5', ctx: '1,120/s' },
    { tid: 4291, name: 'matmul-worker-1', state: 'R (Running)', cpu: '4.9%', aff: '0x0C (2-3)', last: 'CPU 3', pol: 'SCHED_OTHER / +5', ctx: '1,080/s' },
    { tid: 4292, name: 'mem-allocator', state: 'S (Sleeping)', cpu: '2.4%', aff: '0x0F (0-3)', last: 'CPU 1', pol: 'SCHED_OTHER / +5', ctx: '410/s' },
    { tid: 4293, name: 'ipc-heartbeat', state: 'S (Sleeping)', cpu: '1.6%', aff: '0x0F (0-3)', last: 'CPU 0', pol: 'SCHED_OTHER / +5', ctx: '190/s' },
  ],
};

export const INITIAL_AUDIT_LOG: AuditEvent[] = [
  {
    id: 'evt-1',
    timestamp: '08:48:12.404',
    event: 'SLA Margin Switch',
    transition: 'fp16 → int8-pc',
    outcome: 'VERIFIED (+11.2 ms saved)',
    tone: 'secondary',
  },
  {
    id: 'evt-2',
    timestamp: '08:31:05.118',
    event: 'Candidate Rejected',
    transition: 'int8-pt blocked',
    outcome: 'ACCURACY < 97.5% FLOOR',
    tone: 'error',
  },
  {
    id: 'evt-3',
    timestamp: '08:14:49.892',
    event: 'Rollback Recovery',
    transition: 'unstruct → fp16',
    outcome: 'RECOVERED IN 0.61 MS',
    tone: 'warning',
  },
];

export const TECH_DATA: TechEntry[] = [
  { key: 'fp32', label: 'FP32 Baseline', size: '5.68', ratio: '1.00× ratio', sDelta: '0.0%', acc: '98.9', aDelta: '0.0%', aGate: 'BASELINE', lat: '34.2', speed: '1.00×', lGate: 'EXCEEDS 20 MS', ram: '48.2', nrg: '44.6 mJ/inf', status: 'BASELINE', note: 'Uncompressed FP32 reference. Highest accuracy (98.9%) but exceeds the 20.0 ms edge latency budget on Raspberry Pi 5.', verdict: 'FALLBACK REFERENCE' },
  { key: 'fp16', label: 'FP16 Precision', size: '2.84', ratio: '2.00× ratio', sDelta: '-50.0%', acc: '98.9', aDelta: '0.0%', aGate: 'WITHIN TOLERANCE', lat: '22.6', speed: '1.51× faster', lGate: 'MARGINAL SLA', ram: '25.4', nrg: '29.8 mJ/inf', status: 'VERIFIED', note: 'FP16 halves weight footprint with zero accuracy loss, but ARM64 CPU execution sits slightly above the 20.0 ms SLA.', verdict: 'HIGH-ACCURACY PROFILE' },
  { key: 'int8_pt', label: 'INT8 Per-Tensor', size: '1.41', ratio: '4.03× ratio', sDelta: '-75.2%', acc: '96.8', aDelta: '-2.1%', aGate: 'BELOW 97.5% FLOOR', lat: '11.1', speed: '3.08× faster', lGate: 'SLA < 20.0 MS', ram: '14.2', nrg: '17.9 mJ/inf', status: 'REJECTED', note: 'Per-tensor quantization clips outlier activations in Conv2, dropping accuracy by 2.1% below the 97.5% safety floor.', verdict: 'REJECTED BY VALIDATOR' },
  { key: 'int8_pc', label: 'INT8 Per-Channel', size: '1.42', ratio: '4.00× ratio', sDelta: '-75.0%', acc: '98.4', aDelta: '-0.5%', aGate: 'WITHIN TOLERANCE', lat: '11.4', speed: '3.00× faster', lGate: 'SLA < 20.0 MS', ram: '14.6', nrg: '18.2 mJ/inf', status: 'ACTIVE', note: 'INT8 Per-Channel preserves per-filter dynamic range on ARM64 NEON, cutting latency by 66.7% with only 0.5% accuracy delta.', verdict: 'ELIGIBLE FOR AUTO-DEPLOY' },
  { key: 'prune_struct', label: 'Structured Pruning', size: '3.94', ratio: '1.44× ratio', sDelta: '-30.6%', acc: '98.6', aDelta: '-0.3%', aGate: 'WITHIN TOLERANCE', lat: '17.8', speed: '1.92× faster', lGate: 'SLA < 20.0 MS', ram: '32.0', nrg: '24.5 mJ/inf', status: 'VERIFIED', note: 'Removes 30% of low-L1 channels cleanly without sparse-index overhead, yielding deterministic speedup on standard dense kernels.', verdict: 'ELIGIBLE FOR AUTO-DEPLOY' },
  { key: 'prune_unstruct', label: 'Unstructured Pruning', size: '3.12', ratio: '1.82× ratio', sDelta: '-45.1%', acc: '98.1', aDelta: '-0.8%', aGate: 'WITHIN TOLERANCE', lat: '29.4', speed: '1.16× faster', lGate: 'EXCEEDS 20 MS', ram: '29.8', nrg: '31.2 mJ/inf', status: 'REJECTED', note: 'Unstructured weight sparsity requires CSR/CSC indexing that stalls ARM64 NEON vector pipelines, hurting real latency.', verdict: 'REJECTED (HW INCOMPATIBLE)' },
  { key: 'distill', label: 'Knowledge Distillation', size: '0.86', ratio: '6.60× ratio', sDelta: '-84.9%', acc: '97.6', aDelta: '-1.3%', aGate: 'NEAR FLOOR', lat: '6.8', speed: '5.03× faster', lGate: 'SLA < 20.0 MS', ram: '9.4', nrg: '11.4 mJ/inf', status: 'VERIFIED', note: 'Compact student network trained via logit distillation. Lowest energy & latency, reserved for thermal or survival profiles.', verdict: 'ELIGIBLE (LOW-POWER)' },
  { key: 'svd', label: 'Low-Rank SVD', size: '2.45', ratio: '2.32× ratio', sDelta: '-56.9%', acc: '97.9', aDelta: '-1.0%', aGate: 'WITHIN TOLERANCE', lat: '16.2', speed: '2.11× faster', lGate: 'SLA < 20.0 MS', ram: '21.8', nrg: '22.9 mJ/inf', status: 'VERIFIED', note: 'Low-rank SVD factorizes dense classifier layers into two smaller matmuls, reducing parameter memory without retraining.', verdict: 'ELIGIBLE FOR AUTO-DEPLOY' },
  { key: 'mixed', label: 'Mixed Precision', size: '1.98', ratio: '2.87× ratio', sDelta: '-65.1%', acc: '98.7', aDelta: '-0.2%', aGate: 'WITHIN TOLERANCE', lat: '14.5', speed: '2.36× faster', lGate: 'SLA < 20.0 MS', ram: '18.4', nrg: '21.1 mJ/inf', status: 'VERIFIED', note: 'Keeps sensitive first/last layers in FP16 while quantizing interior conv blocks to INT8 for near-baseline accuracy.', verdict: 'ELIGIBLE FOR AUTO-DEPLOY' },
];

export const INITIAL_CANDIDATES: CandidateRow[] = [
  { id: 'sage-cnn-int8-pc', method: 'INT8 Per-Channel', size: '1.42 MB', accuracy: '98.4%', p95Latency: '11.4 ms', estEnergy: '18.2 mJ', status: 'ACTIVE · VERIFIED', tone: 'primary' },
  { id: 'sage-cnn-distill-s', method: 'Knowledge Distillation', size: '0.86 MB', accuracy: '97.6%', p95Latency: '6.8 ms', estEnergy: '11.4 mJ', status: 'VERIFIED', tone: 'secondary' },
  { id: 'sage-cnn-prune-30', method: 'Structured Pruning (30%)', size: '3.94 MB', accuracy: '98.6%', p95Latency: '17.8 ms', estEnergy: '24.5 mJ', status: 'VERIFIED', tone: 'secondary' },
  { id: 'sage-cnn-fp16', method: 'FP16 Half Precision', size: '2.84 MB', accuracy: '98.9%', p95Latency: '22.6 ms', estEnergy: '29.8 mJ', status: 'VERIFIED (SLA MARGINAL)', tone: 'warning' },
  { id: 'sage-cnn-int8-pt', method: 'INT8 Per-Tensor', size: '1.41 MB', accuracy: '96.8%', p95Latency: '11.1 ms', estEnergy: '17.9 mJ', status: 'REJECTED (ACC < 97.5%)', tone: 'error', muted: true },
  { id: 'sage-cnn-unstruct', method: 'Unstructured Pruning', size: '3.12 MB', accuracy: '98.1%', p95Latency: '29.4 ms', estEnergy: '31.2 mJ', status: 'REJECTED (SPARSE OVERHEAD)', tone: 'error', muted: true },
];

export const BENCHMARK_MATRIX = [
  { name: 'FP32 Baseline', loadTime: '482 ms', medianP95: '21.8 / 28.4 ms', throughput: '45.8 fps', accuracy: '94.2%', peakRss: '1,240 MB', cpuThreads: '78.2% · 6T', peakTemp: '66.4 °C', switchOverhead: '—', estEnergy: '0.184 J/inf [EST]', rssWarn: true, accWarn: false, highlight: false },
  { name: 'FP16 Half', loadTime: '310 ms', medianP95: '15.2 / 19.6 ms', throughput: '65.7 fps', accuracy: '94.0%', peakRss: '740 MB', cpuThreads: '62.4% · 6T', peakTemp: '63.8 °C', switchOverhead: '112 ms', estEnergy: '0.128 J/inf [EST]', rssWarn: false, accWarn: false, highlight: false },
  { name: 'INT8 Per-Channel', loadTime: '184 ms', medianP95: '9.4 / 11.4 ms', throughput: '106.3 fps', accuracy: '93.4%', peakRss: '412 MB', cpuThreads: '38.6% · 4T', peakTemp: '59.2 °C', switchOverhead: '84 ms', estEnergy: '0.072 J/inf [EST]', rssWarn: false, accWarn: false, highlight: false, primary: true },
  { name: 'Pruned (50% L1)', loadTime: '210 ms', medianP95: '11.8 / 14.9 ms', throughput: '84.7 fps', accuracy: '92.1%', peakRss: '468 MB', cpuThreads: '44.1% · 4T', peakTemp: '60.1 °C', switchOverhead: '94 ms', estEnergy: '0.088 J/inf [EST]', rssWarn: false, accWarn: false, highlight: false },
  { name: 'Distilled Tiny', loadTime: '118 ms', medianP95: '6.2 / 7.8 ms', throughput: '161.2 fps', accuracy: '88.9%', peakRss: '218 MB', cpuThreads: '24.0% · 2T', peakTemp: '55.4 °C', switchOverhead: '62 ms', estEnergy: '0.044 J/inf [EST]', rssWarn: false, accWarn: true, highlight: false },
  { name: 'Adaptive SAGE', loadTime: '184 ms', medianP95: '9.8 / 11.9 ms', throughput: '102.0 fps', accuracy: '93.6%', peakRss: '412 MB', cpuThreads: '36.2% · 4T', peakTemp: '58.9 °C', switchOverhead: '84 ms (1x)', estEnergy: '0.074 J/inf [EST]', rssWarn: false, accWarn: false, highlight: true, primary: true },
];

export const STAGE_DETAILS = [
  'STAGE 01 · LIVE TELEMETRY: Sampling CPU, RAM, thermal sensor & process RSS at 500 ms (MEASURED)',
  'STAGE 02 · RESOURCE ANALYSIS: Evaluating CPU, memory, and 20.0 ms SLA headroom (MEASURED)',
  'STAGE 03 · ADAPTIVE DECISION: Ranking feasible quantized candidates under active profile',
  'STAGE 04 · MODEL SWITCH: Atomic weight pointer swap in 0.42 ms with zero dropped frames',
  'STAGE 05 · INFERENCE VERIFY: Output parity and latency gate passed within SLA threshold',
  'STAGE 06 · EVIDENCE LOGGING: Appending timestamped decision record to JSONL audit log',
];

export const FLOW_STAGES = [
  { id: '01', label: 'HW Monitor', detail: 'STAGE 01 · HW MONITOR: Polling Digital Twin (CPU 42.6%, RAM 35.5%, Temp 61.2°C) — MEASURED' },
  { id: '02', label: 'Analysis', detail: 'STAGE 02 · RESOURCE ANALYSIS: Evaluating CPU/RAM headroom and thermal derivative — MEASURED' },
  { id: '03', label: 'Constraints', detail: 'STAGE 03 · CONSTRAINT DETECTION: Checking 20.0 ms SLA, 80% RAM cap, and 75°C thermal ceiling' },
  { id: '04', label: 'Workload', detail: 'STAGE 04 · WORKLOAD CLASSIFICATION: Realtime 8x8 digit inference prioritized over background tasks' },
  { id: '05', label: 'Candidates', detail: 'STAGE 05 · CANDIDATE EVALUATION: Scoring 6 registry models; 2 rejected for accuracy/NEON overhead' },
  { id: '06', label: 'Selection', detail: 'STAGE 06 · MODEL SELECTION: Selected sage-cnn-int8-pc (confidence 0.94, within hysteresis)' },
  { id: '07', label: 'Execution', detail: 'STAGE 07 · INFERENCE EXECUTION: Atomic pointer swap completed in 0.42 ms with zero dropped frames' },
  { id: '08', label: 'Verification', detail: 'STAGE 08 · PERFORMANCE VERIFICATION: Measured 11.4 ms P95 vs 11.8 ms predicted — PASSED' },
  { id: '09', label: 'Feedback', detail: 'STAGE 09 · FEEDBACK: Updating empirical latency table for future selection cycles' },
];
