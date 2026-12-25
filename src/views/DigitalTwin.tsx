import React, { useState } from 'react';
import { useSage } from '../context/SageContext';
import { HOST_PROFILES, THREADS_BY_PID } from '../data/sageData';

type TwinTab =
  | 'overview'
  | 'cpu'
  | 'cores'
  | 'memory'
  | 'thermal'
  | 'storage'
  | 'network'
  | 'processes'
  | 'hwinfo';

const TABS: { id: TwinTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'cpu', label: 'CPU' },
  { id: 'cores', label: 'Cores & Threads' },
  { id: 'memory', label: 'Memory' },
  { id: 'thermal', label: 'Thermal' },
  { id: 'storage', label: 'Storage' },
  { id: 'network', label: 'Network' },
  { id: 'processes', label: 'Processes' },
  { id: 'hwinfo', label: 'Hardware Information' },
];

export const DigitalTwin: React.FC = () => {
  const { host, cpuPct, ramUsedGb, ramPct, tempC, latencyMs, currentModel, utcTime, showToast, setRoute, processes } =
    useSage();

  const [tab, setTab] = useState<TwinTab>('overview');
  const [cpuInterval, setCpuInterval] = useState('10s');
  const [threadPid, setThreadPid] = useState('4102');
  const [netPrivacy, setNetPrivacy] = useState(true);

  const h = HOST_PROFILES[host];
  const ramAvail = Math.max(0, h.ramTotal - ramUsedGb);
  const sampleTs = `2026-12-25T${utcTime.replace(' UTC', '')}Z`;

  const netRows = [
    {
      name: 'eth0',
      type: '1000BASE-T · UP',
      mac: netPrivacy ? 'd8:3a:dd:••:••:4a' : 'd8:3a:dd:91:c2:4a',
      ip: netPrivacy ? '10.24.••.14/24' : '10.24.88.14/24',
      rate: '1.8 / 0.4 Mbps',
      total: '4.12 / 1.08 GB',
      err: '0 / 0',
    },
    {
      name: 'wlan0',
      type: '802.11ac · STANDBY',
      mac: netPrivacy ? 'd8:3a:dd:••:••:4b' : 'd8:3a:dd:91:c2:4b',
      ip: 'UNASSIGNED',
      rate: '0.0 / 0.0 Mbps',
      total: '0.00 / 0.00 GB',
      err: '0 / 0',
    },
    {
      name: 'lo',
      type: 'Loopback · UP',
      mac: '00:00:00:00:00:00',
      ip: '127.0.0.1/8',
      rate: '0.4 / 0.4 Mbps',
      total: '312 / 312 MB',
      err: '0 / 0',
    },
  ];

  const threads = THREADS_BY_PID[threadPid] || [];

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Header & 9-Tab Bar */}
      <section className="flex flex-col gap-gutter-lg border-b border-outline-variant pb-gutter-lg">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-secondary-container text-on-secondary-container border border-secondary font-mono text-mono-sm uppercase whitespace-nowrap">
                DEVICE: LIVE KERNEL TELEMETRY
              </span>
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-primary-container text-on-primary-container border border-primary font-mono text-mono-sm uppercase whitespace-nowrap">
                {h.nodeBadge}
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                SAMPLE: {sampleTs}
              </span>
            </div>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface tracking-tight">
              DIGITAL TWIN — HARDWARE EXPLORER
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant">
              Granular Linux kernel, CPU topology, memory, thermal, storage, network, and thread observability.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">Provenance:</span>
            <span className="px-gutter-sm py-gutter-xs rounded-sm bg-secondary-container text-on-secondary-container font-mono text-mono-sm">MEASURED</span>
            <span className="px-gutter-sm py-gutter-xs rounded-sm bg-primary-container text-on-primary-container font-mono text-mono-sm">OS TELEMETRY</span>
            <span className="px-gutter-sm py-gutter-xs rounded-sm bg-warning-container text-on-warning-container font-mono text-mono-sm">ESTIMATED</span>
            <span className="px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-high border border-outline-variant text-on-surface-variant font-mono text-mono-sm">UNAVAILABLE</span>
          </div>
        </div>

        <div className="flex flex-wrap bg-surface-container border border-outline-variant rounded p-gutter-xs gap-gutter-xs" role="tablist" aria-label="Hardware Explorer Tabs">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md transition-colors whitespace-nowrap ${
                tab === t.id
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      {/* TAB 1: OVERVIEW */}
      {tab === 'overview' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          <div className="lg:col-span-4 flex flex-col gap-gutter-lg">
            <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md flex-1">
              <header className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                <h2 className="font-headline text-headline-sm text-on-surface">Logical CPUs &amp; Frequency</h2>
                <span className="font-mono text-mono-sm text-secondary">MEASURED · /proc/stat</span>
              </header>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-mono-lg text-on-surface tabular-nums">{h.freq}</span>
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">{h.load}</span>
              </div>
              <div className="flex flex-col gap-gutter-sm">
                {h.logicalCpus.map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-mono text-mono-sm text-on-surface-variant w-16">CPU {c.id}</span>
                    <div className="flex-1 h-2 bg-surface-container-high border border-outline-variant rounded-full overflow-hidden">
                      <div className={`h-full ${c.util > 50 ? 'bg-primary' : 'bg-secondary'}`} style={{ width: `${c.util}%` }} />
                    </div>
                    <span className="font-mono text-mono-sm text-on-surface tabular-nums w-14 text-right">{c.util.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => setTab('cores')} className="mt-auto self-start font-label text-label-md text-primary hover:underline">
                Inspect all logical CPUs &amp; threads →
              </button>
            </article>

            <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                <h2 className="font-headline text-headline-sm text-on-surface">Memory &amp; Swap</h2>
                <span className="font-mono text-mono-sm text-primary">OS TELEMETRY</span>
              </header>
              <div className="grid grid-cols-2 gap-gutter-md">
                <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">Used RAM</span>
                  <span className="font-mono text-mono-lg text-on-surface tabular-nums">{ramUsedGb.toFixed(2)} GB</span>
                </div>
                <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">Available</span>
                  <span className="font-mono text-mono-lg text-secondary tabular-nums">{ramAvail.toFixed(2)} GB</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-body-sm">
                <span className="font-body text-body-sm text-on-surface-variant">Swap (zram0)</span>
                <span className="font-mono text-mono-sm text-on-surface tabular-nums">0.00 / 2.00 GB</span>
              </div>
            </article>
          </div>

          <article className="lg:col-span-4 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface">{h.boardTitle}</h2>
                <p className="font-body text-body-sm text-on-surface-variant">{h.boardSub}</p>
              </div>
              <span className="font-mono text-mono-sm text-primary">INTERACTIVE</span>
            </header>

            <div className="w-full py-gutter-sm flex items-center justify-center">
              <svg viewBox="0 0 340 250" className="w-full h-auto" role="img" aria-label="Interactive Edge Device Hardware Explorer">
                <rect x="25" y="20" width="290" height="200" rx="8" fill="#18211C" stroke="#A3B86A" strokeWidth="1.5" />
                <rect x="45" y="30" width="180" height="14" rx="2" fill="#111815" stroke="#414845" strokeWidth="1" />
                <text x="52" y="40" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">40-PIN GPIO · I2C / SPI · PWM FAN</text>

                <g className="cursor-pointer" onClick={() => setTab('cpu')}>
                  <rect x="115" y="78" width="76" height="76" rx="4" fill="#111815" stroke="#43C98B" strokeWidth="1.75" />
                  <text x="124" y="106" fill="#E8EEE9" fontFamily="Space Grotesk, sans-serif" fontWeight="700" fontSize="11">{h.socName}</text>
                  <text x="124" y="122" fill="#43C98B" fontFamily="JetBrains Mono, monospace" fontSize="10">{cpuPct.toFixed(1)}% CPU</text>
                  <text x="124" y="138" fill="#E9AD48" fontFamily="JetBrains Mono, monospace" fontSize="10">
                    {tempC !== null ? `${tempC.toFixed(1)} °C` : 'N/A'}
                  </text>
                </g>

                <g className="cursor-pointer" onClick={() => setTab('memory')}>
                  <rect x="206" y="88" width="44" height="56" rx="3" fill="#111815" stroke="#A3B86A" strokeWidth="1.25" />
                  <text x="211" y="112" fill="#E8EEE9" fontFamily="JetBrains Mono, monospace" fontSize="9">{h.ramCapLabel}</text>
                  <text x="211" y="126" fill="#A3B86A" fontFamily="JetBrains Mono, monospace" fontSize="9">{ramPct.toFixed(1)}%</text>
                </g>

                <g className="cursor-pointer" onClick={() => setTab('storage')}>
                  <rect x="42" y="92" width="54" height="48" rx="3" fill="#111815" stroke="#414845" strokeWidth="1" />
                  <text x="48" y="114" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">NVMe</text>
                  <text x="48" y="128" fill="#E8EEE9" fontFamily="JetBrains Mono, monospace" fontSize="9">12.4 MB/s</text>
                </g>

                <g className="cursor-pointer" onClick={() => setTab('network')}>
                  <rect x="266" y="68" width="40" height="42" rx="2" fill="#111815" stroke="#43C98B" strokeWidth="1" />
                  <text x="272" y="93" fill="#43C98B" fontFamily="JetBrains Mono, monospace" fontSize="9">ETH0</text>
                  <rect x="266" y="122" width="40" height="42" rx="2" fill="#111815" stroke="#414845" strokeWidth="1" />
                  <text x="272" y="147" fill="#8D9990" fontFamily="JetBrains Mono, monospace" fontSize="9">WLAN0</text>
                </g>

                <g className="cursor-pointer" onClick={() => setTab('processes')}>
                  <rect x="42" y="172" width="256" height="34" rx="4" fill="#283500" stroke="#A3B86A" strokeWidth="1" />
                  <text x="52" y="193" fill="#D5EC98" fontFamily="JetBrains Mono, monospace" fontSize="10">
                    INFERENCE: {currentModel} · {latencyMs.toFixed(1)} ms
                  </text>
                </g>
              </svg>
            </div>

            <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between">
              <span className="font-mono text-mono-sm text-on-surface-variant">{h.kernel}</span>
              <span className="font-mono text-mono-sm text-secondary">{h.headroom}</span>
            </footer>
          </article>

          <div className="lg:col-span-4 flex flex-col gap-gutter-lg">
            <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md flex-1">
              <header className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                <h2 className="font-headline text-headline-sm text-on-surface">Thermal &amp; Throttling Flags</h2>
                <span className={`font-mono text-mono-sm ${h.tempAvailable ? 'text-secondary' : 'text-warning'}`}>
                  {h.tempAvailable ? 'MEASURED' : 'UNAVAILABLE'}
                </span>
              </header>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-mono-xl text-on-surface tabular-nums">
                  {tempC !== null ? `${tempC.toFixed(1)} °C` : '--.- °C'}
                </span>
                <span className={`font-mono text-mono-sm ${h.tempAvailable ? 'text-secondary' : 'text-warning'}`}>
                  {h.tempAvailable ? 'THERMAL OK (<75 °C)' : 'SENSOR UNAVAILABLE'}
                </span>
              </div>
              <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex items-center justify-between">
                <span className="font-body text-body-sm text-on-surface-variant">vcgencmd get_throttled</span>
                <span className="font-mono text-mono-sm text-secondary">
                  {h.tempAvailable ? '0x00000 · NONE' : 'N/A ON WINDOWS'}
                </span>
              </div>
            </article>

            <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                <h2 className="font-headline text-headline-sm text-on-surface">Storage &amp; Network I/O</h2>
                <span className="font-mono text-mono-sm text-primary">OS TELEMETRY</span>
              </header>
              <div className="grid grid-cols-2 gap-gutter-md">
                <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">NVMe R / W</span>
                  <span className="font-mono text-mono-md text-on-surface tabular-nums">12.4 / 4.8 MB/s</span>
                </div>
                <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">Eth0 Rx / Tx</span>
                  <span className="font-mono text-mono-md text-on-surface tabular-nums">1.8 / 0.4 Mbps</span>
                </div>
              </div>
            </article>
          </div>
        </section>
      )}

      {/* TAB 2: CPU */}
      {tab === 'cpu' && (
        <div className="flex flex-col gap-gutter-xl">
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
            <article className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
                <h2 className="font-headline text-headline-md text-on-surface">CPU Topology &amp; ISA</h2>
                <span className="font-mono text-mono-sm text-secondary">MEASURED · lscpu</span>
              </header>
              <dl className="grid grid-cols-2 gap-gutter-sm">
                {h.specs.map(([k, v]) => (
                  <div key={k} className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
                    <dt className="font-label text-label-sm text-on-surface-variant uppercase">{k}</dt>
                    <dd className="font-mono text-mono-sm text-on-surface">{v}</dd>
                  </div>
                ))}
              </dl>
            </article>

            <article className="lg:col-span-7 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">Interactive CPU Topology Diagram</h2>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Physical cores mapped to logical CPUs and shared cache domains
                  </p>
                </div>
                <span className="font-mono text-mono-sm text-on-surface-variant">{h.smt}</span>
              </header>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                {h.physicalCores.map((pc) => (
                  <div key={pc.core} className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-headline text-headline-sm text-on-surface">{pc.core}</span>
                      <span className="font-mono text-mono-sm text-primary">{pc.role}</span>
                    </div>
                    <div className={`grid gap-gutter-xs ${pc.logical.length === 2 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                      {pc.logical.map((lid) => {
                        const lc = h.logicalCpus.find((x) => x.id === lid) || { id: lid, util: 20, freq: h.freq };
                        return (
                          <div key={lid} className="bg-surface-container border border-primary/50 rounded-sm p-gutter-xs flex flex-col gap-gutter-xs">
                            <span className="font-mono text-mono-sm text-secondary">Logical CPU {lc.id}</span>
                            <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                              {lc.util}% · {lc.freq}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
                <span className="font-mono text-mono-sm text-on-surface-variant">{h.cache}</span>
                <span className="font-mono text-mono-sm text-primary">{h.numa}</span>
              </div>
            </article>
          </section>

          <section className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-sm">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  CPU Scheduling &amp; Pressure Stall Information (PSI)
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Run queue, context-switch rate, interrupts, and kernel PSI counters
                </p>
              </div>
              <div className="flex items-center gap-gutter-xs bg-surface-container-high border border-outline-variant rounded p-gutter-xs">
                {['10s', '1m', '5m', '15m', '1h'].map((iv) => (
                  <button
                    key={iv}
                    type="button"
                    onClick={() => {
                      setCpuInterval(iv);
                      showToast(`CPU scheduling history window: ${iv}`);
                    }}
                    className={`px-gutter-sm py-gutter-xs rounded-sm font-mono text-mono-sm transition-colors ${
                      cpuInterval === iv
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {iv}
                  </button>
                ))}
              </div>
            </header>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-gutter-md">
              <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">Load Avg (1/5/15m)</span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">1.42 / 1.18 / 0.94</span>
              </div>
              <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">Run Queue</span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">3 runnable / 184 total</span>
              </div>
              <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">Ctx Switches / s</span>
                <span className="font-mono text-mono-md text-primary tabular-nums">14,820 /s</span>
              </div>
              <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">Interrupts / s</span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">6,410 /s</span>
              </div>
              <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">CPU PSI (some avg10)</span>
                <span className="font-mono text-mono-md text-secondary tabular-nums">1.84%</span>
              </div>
              <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">SAGE CPU Time</span>
                <span className="font-mono text-mono-md text-primary tabular-nums">26.3% total</span>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: CORES & THREADS */}
      {tab === 'cores' && (
        <div className="flex flex-col gap-gutter-xl">
          <section className="flex flex-col gap-gutter-md">
            <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Individual Logical CPU Tiles (Dynamic Topology)
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Separate live tile for every detected logical CPU with user/sys/idle/iowait/irq/softirq/nice, governor, and frequency bounds
                </p>
              </div>
              <span className="font-mono text-mono-sm text-secondary">
                {h.logicalCpus.length} LOGICAL CPUs DISPLAYED · MEASURED
              </span>
            </header>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-gutter-lg">
              {h.logicalCpus.map((c) => (
                <article key={c.id} className="bg-surface-container border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
                  <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-xs">
                    <span className="font-headline text-headline-sm text-on-surface">
                      CPU {c.id} <span className="font-mono text-mono-sm text-on-surface-variant">(Core {c.phys})</span>
                    </span>
                    <span className="font-mono text-mono-sm text-primary tabular-nums">{c.util.toFixed(1)}%</span>
                  </header>
                  <div className="h-2 bg-surface-container-high rounded-full overflow-hidden">
                    <div className={`h-full ${c.util > 50 ? 'bg-primary' : 'bg-secondary'}`} style={{ width: `${c.util}%` }} />
                  </div>
                  <div className="grid grid-cols-2 gap-gutter-xs font-mono text-mono-sm">
                    <span className="text-on-surface-variant">Freq: <strong className="text-on-surface">{c.freq}</strong></span>
                    <span className="text-on-surface-variant">Gov: <strong className="text-secondary">{c.gov}</strong></span>
                    <span className="text-on-surface-variant">Min/Max: {c.min}/{c.max}</span>
                    <span className="text-on-surface-variant">Ctx: {c.ctx}</span>
                    <span className="text-on-surface-variant">Usr/Sys: {c.usr}/{c.sys}%</span>
                    <span className="text-on-surface-variant">IO/IRQ: {c.iow}/{c.irq}%</span>
                    <span className="text-on-surface-variant">SoftIRQ: {c.sirq}%</span>
                    <span className="text-on-surface-variant truncate" title={c.temp}>Temp: {c.temp}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Logical CPU Activity Heatmap (Last 16 Samples)
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">Per-logical-CPU utilization density over time</p>
              </div>
              <span className="font-mono text-mono-sm text-on-surface-variant">UNIT: % UTILIZATION</span>
            </header>
            <div className="flex flex-col gap-gutter-xs overflow-x-auto">
              {h.logicalCpus.map((c) => (
                <div key={c.id} className="flex items-center gap-gutter-sm">
                  <span className="font-mono text-mono-sm text-on-surface-variant w-14 shrink-0">CPU {c.id}</span>
                  <div className="flex gap-gutter-xs">
                    {Array.from({ length: 16 }, (_, i) => {
                      const v = Math.max(8, Math.min(95, Math.round(c.util + ((i * 7 + c.id * 11) % 24) - 12)));
                      const cls =
                        v > 65
                          ? 'bg-warning text-on-warning'
                          : v > 40
                          ? 'bg-primary text-on-primary'
                          : 'bg-secondary-container text-on-secondary-container';
                      return (
                        <span
                          key={i}
                          className={`w-8 h-6 rounded-sm ${cls} flex items-center justify-center font-mono text-mono-sm tabular-nums`}
                          title={`CPU ${c.id} t-${15 - i}: ${v}%`}
                        >
                          {v}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-sm">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Software Thread Intelligence (/proc/[pid]/task)
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Software execution threads (TIDs) scheduled onto hardware logical CPUs
                </p>
              </div>
              <select
                value={threadPid}
                onChange={(e) => setThreadPid(e.target.value)}
                aria-label="Select process for thread inspection"
                className="bg-surface-container-high border border-outline-variant rounded-sm px-gutter-sm py-gutter-xs font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="4102">PID 4102 · sage-inference-svc (6 threads)</option>
                <option value="4118">PID 4118 · sage-adaptive-ctrl (3 threads)</option>
                <option value="4290">PID 4290 · workload-matrix-op (4 threads)</option>
              </select>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-high border-b border-outline-variant">
                  <tr>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant uppercase">TID</th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant uppercase">Thread Name</th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant uppercase">State</th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant uppercase">CPU %</th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant uppercase">Affinity Mask</th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant uppercase">Last CPU</th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant uppercase">Policy / Prio</th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant uppercase">Ctx Switches</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant font-mono text-mono-sm">
                  {threads.map((t) => (
                    <tr key={t.tid} className="hover:bg-surface-container-high/50">
                      <td className="px-gutter-md py-gutter-sm text-on-surface-variant tabular-nums">{t.tid}</td>
                      <td className="px-gutter-md py-gutter-sm text-primary">{t.name}</td>
                      <td className={`px-gutter-md py-gutter-sm ${t.state.startsWith('R') ? 'text-secondary' : 'text-on-surface-variant'}`}>
                        {t.state}
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-on-surface tabular-nums">{t.cpu}</td>
                      <td className="px-gutter-md py-gutter-sm text-on-surface-variant">{t.aff}</td>
                      <td className="px-gutter-md py-gutter-sm text-on-surface">{t.last}</td>
                      <td className="px-gutter-md py-gutter-sm text-on-surface-variant">{t.pol}</td>
                      <td className="px-gutter-md py-gutter-sm text-on-surface tabular-nums">{t.ctx}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: MEMORY */}
      {tab === 'memory' && (
        <div className="flex flex-col gap-gutter-xl">
          <section className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Physical RAM &amp; Swap Composition (/proc/meminfo)
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Hardware capacity vs. kernel page cache, buffers, shared, active/inactive, and zram swap
                </p>
              </div>
              <span className="font-mono text-mono-sm text-secondary">OS TELEMETRY · MEASURED</span>
            </header>
            <div className="flex flex-col gap-gutter-xs">
              <div className="h-6 bg-surface-container-high border border-outline-variant rounded overflow-hidden flex">
                <div className="h-full bg-primary" style={{ width: '35.5%' }} title="Used Anonymous: 2.84 GB" />
                <div className="h-full bg-secondary" style={{ width: '22.0%' }} title="Page Cache: 1.76 GB" />
                <div className="h-full bg-warning" style={{ width: '4.5%' }} title="Buffers + Shmem: 0.36 GB" />
              </div>
              <div className="flex flex-wrap gap-gutter-lg font-mono text-mono-sm text-on-surface-variant">
                <span><strong className="text-primary">■</strong> Active Anon: {ramUsedGb.toFixed(2)} GB</span>
                <span><strong className="text-secondary">■</strong> Cached: 1.76 GB</span>
                <span><strong className="text-warning">■</strong> Buffers/Shmem: 0.36 GB</span>
                <span><strong className="text-on-surface">□</strong> Free: 3.04 GB (Available: {ramAvail.toFixed(2)} GB)</span>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-gutter-md">
              <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs"><span className="font-label text-label-sm text-on-surface-variant uppercase">Total Physical</span><span className="font-mono text-mono-md text-on-surface tabular-nums">{h.ramTotal.toFixed(2)} GB</span></div>
              <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs"><span className="font-label text-label-sm text-on-surface-variant uppercase">Active / Inactive</span><span className="font-mono text-mono-md text-on-surface tabular-nums">2.42 / 1.18 GB</span></div>
              <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs"><span className="font-label text-label-sm text-on-surface-variant uppercase">Swap In / Out</span><span className="font-mono text-mono-md text-secondary tabular-nums">0 / 0 pages/s</span></div>
              <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs"><span className="font-label text-label-sm text-on-surface-variant uppercase">Memory PSI (some)</span><span className="font-mono text-mono-md text-secondary tabular-nums">0.12%</span></div>
              <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs"><span className="font-label text-label-sm text-on-surface-variant uppercase">OOM Kill Events</span><span className="font-mono text-mono-md text-on-surface tabular-nums">0</span></div>
            </div>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
            <article className="lg:col-span-8 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Process-Level Memory Footprint (/proc/[pid]/smaps_rollup)
                </h2>
                <span className="font-mono text-mono-sm text-secondary">RSS · VMS · PSS · USS</span>
              </header>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-container-high border-b border-outline-variant">
                    <tr>
                      <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">PID</th>
                      <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Process</th>
                      <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">RSS</th>
                      <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">VMS</th>
                      <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">PSS</th>
                      <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">USS</th>
                      <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Mem %</th>
                      <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Growth</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant font-mono text-mono-sm">
                    <tr><td className="px-gutter-sm py-gutter-xs text-on-surface-variant">4290</td><td className="px-gutter-sm py-gutter-xs text-warning">workload-matrix-op</td><td className="px-gutter-sm py-gutter-xs">680 MB</td><td className="px-gutter-sm py-gutter-xs">1.42 GB</td><td className="px-gutter-sm py-gutter-xs">658 MB</td><td className="px-gutter-sm py-gutter-xs">642 MB</td><td className="px-gutter-sm py-gutter-xs">8.5%</td><td className="px-gutter-sm py-gutter-xs text-warning">+14 MB/m</td></tr>
                    <tr><td className="px-gutter-sm py-gutter-xs text-on-surface-variant">4102</td><td className="px-gutter-sm py-gutter-xs text-primary">sage-inference-svc</td><td className="px-gutter-sm py-gutter-xs">412 MB</td><td className="px-gutter-sm py-gutter-xs">1.18 GB</td><td className="px-gutter-sm py-gutter-xs">388 MB</td><td className="px-gutter-sm py-gutter-xs">374 MB</td><td className="px-gutter-sm py-gutter-xs">5.2%</td><td className="px-gutter-sm py-gutter-xs text-secondary">+0.2 MB/m</td></tr>
                    <tr><td className="px-gutter-sm py-gutter-xs text-on-surface-variant">4118</td><td className="px-gutter-sm py-gutter-xs">sage-adaptive-ctrl</td><td className="px-gutter-sm py-gutter-xs">96 MB</td><td className="px-gutter-sm py-gutter-xs">340 MB</td><td className="px-gutter-sm py-gutter-xs">84 MB</td><td className="px-gutter-sm py-gutter-xs">79 MB</td><td className="px-gutter-sm py-gutter-xs">1.2%</td><td className="px-gutter-sm py-gutter-xs text-secondary">0.0 MB/m</td></tr>
                  </tbody>
                </table>
              </div>
            </article>

            <article className="lg:col-span-4 bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
                <h2 className="font-headline text-headline-sm text-on-surface">cgroup v2 Limits</h2>
                <span className="font-mono text-mono-sm text-primary">SW ENFORCED</span>
              </header>
              <div className="flex flex-col gap-gutter-sm font-mono text-mono-sm">
                <div className="flex justify-between"><span className="text-on-surface-variant">Slice</span><span className="text-on-surface">/sage-edge.slice</span></div>
                <div className="flex justify-between"><span className="text-on-surface-variant">memory.max</span><span className="text-primary">4.00 GB (vs 8 GB HW)</span></div>
                <div className="flex justify-between"><span className="text-on-surface-variant">memory.current</span><span className="text-on-surface">1.19 GB</span></div>
                <div className="flex justify-between"><span className="text-on-surface-variant">cpu.max quota</span><span className="text-on-surface">300000 100000 (3.0 CPUs)</span></div>
                <div className="flex justify-between"><span className="text-on-surface-variant">nr_throttled</span><span className="text-secondary">0</span></div>
                <div className="flex justify-between"><span className="text-on-surface-variant">oom_kill</span><span className="text-secondary">0</span></div>
              </div>
            </article>
          </section>
        </div>
      )}

      {/* TAB 5: THERMAL */}
      {tab === 'thermal' && (
        <div className="flex flex-col gap-gutter-xl">
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
            <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
              <div className="flex justify-between"><span className="font-label text-label-sm text-on-surface-variant uppercase">CPU / SoC (thermal_zone0)</span><span className="font-mono text-mono-sm text-secondary">{h.tempAvailable ? 'MEASURED' : 'N/A'}</span></div>
              <span className="font-mono text-mono-xl text-on-surface tabular-nums">{tempC !== null ? `${tempC.toFixed(1)} °C` : '--.- °C'}</span>
              <span className="font-mono text-mono-sm text-on-surface-variant">Warn 75°C · Crit 85°C</span>
            </article>
            <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
              <div className="flex justify-between"><span className="font-label text-label-sm text-on-surface-variant uppercase">NVMe Controller</span><span className="font-mono text-mono-sm text-secondary">MEASURED</span></div>
              <span className="font-mono text-mono-xl text-on-surface tabular-nums">44.0 °C</span>
              <span className="font-mono text-mono-sm text-on-surface-variant">Warn 70°C · Crit 80°C</span>
            </article>
            <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
              <div className="flex justify-between"><span className="font-label text-label-sm text-on-surface-variant uppercase">Board / Ambient</span><span className="font-mono text-mono-sm text-on-surface-variant">UNAVAILABLE</span></div>
              <span className="font-mono text-mono-xl text-on-surface-variant tabular-nums">--.- °C</span>
              <span className="font-mono text-mono-sm text-on-surface-variant">No I2C board sensor exposed</span>
            </article>
            <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
              <div className="flex justify-between"><span className="font-label text-label-sm text-on-surface-variant uppercase">Cooling Fan (pwm1)</span><span className="font-mono text-mono-sm text-secondary">MEASURED</span></div>
              <span className="font-mono text-mono-xl text-primary tabular-nums">3,420 RPM</span>
              <span className="font-mono text-mono-sm text-on-surface-variant">Active PWM · 42% duty</span>
            </article>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
            <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex justify-between border-b border-outline-variant pb-gutter-sm">
                <h2 className="font-headline text-headline-sm text-on-surface">Hardware Throttle &amp; Frequency Reduction</h2>
                <span className="font-mono text-mono-sm text-secondary">MEASURED · vcgencmd</span>
              </header>
              <div className="flex flex-col gap-gutter-sm font-mono text-mono-sm">
                <div className="flex justify-between"><span className="text-on-surface-variant">get_throttled register</span><span className="text-secondary">0x00000 (Clear)</span></div>
                <div className="flex justify-between"><span className="text-on-surface-variant">Under-voltage detected</span><span className="text-secondary">FALSE</span></div>
                <div className="flex justify-between"><span className="text-on-surface-variant">ARM frequency capped</span><span className="text-secondary">FALSE (2400 / 2400 MHz)</span></div>
                <div className="flex justify-between"><span className="text-on-surface-variant">Soft temperature limit</span><span className="text-secondary">FALSE</span></div>
              </div>
            </article>
            <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex justify-between border-b border-outline-variant pb-gutter-sm">
                <h2 className="font-headline text-headline-sm text-on-surface">PMIC Voltage, Current &amp; Power Provenance</h2>
                <span className="font-mono text-mono-sm text-warning">MIXED PROVENANCE</span>
              </header>
              <div className="flex flex-col gap-gutter-sm font-mono text-mono-sm">
                <div className="flex justify-between"><span className="text-on-surface-variant">VDD_CORE Voltage (PMIC)</span><span className="text-secondary">0.876 V [MEASURED]</span></div>
                <div className="flex justify-between"><span className="text-on-surface-variant">VDD_CORE Current (PMIC)</span><span className="text-secondary">4.12 A [MEASURED]</span></div>
                <div className="flex justify-between"><span className="text-on-surface-variant">Board Total Power</span><span className="text-warning">6.84 W [ESTIMATED · PMIC + 5V rail model]</span></div>
                <div className="flex justify-between"><span className="text-on-surface-variant">External INA219 Shunt</span><span className="text-on-surface-variant">UNAVAILABLE (Not attached)</span></div>
              </div>
            </article>
          </section>
        </div>
      )}

      {/* TAB 6: STORAGE */}
      {tab === 'storage' && (
        <section className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex justify-between border-b border-outline-variant pb-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-surface">
              Block Devices &amp; I/O Throughput (/proc/diskstats)
            </h2>
            <span className="font-mono text-mono-sm text-secondary">OS TELEMETRY · MEASURED</span>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-high border-b border-outline-variant">
                <tr>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Device</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Type / FS</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Mount</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Used / Cap</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">R / W Rate</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">R / W IOPS</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Queue</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Temp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant font-mono text-mono-sm">
                <tr><td className="px-gutter-sm py-gutter-xs text-primary">/dev/nvme0n1p2</td><td className="px-gutter-sm py-gutter-xs">NVMe · ext4</td><td className="px-gutter-sm py-gutter-xs">/</td><td className="px-gutter-sm py-gutter-xs">64.2 / 256 GB</td><td className="px-gutter-sm py-gutter-xs">12.4 / 4.8 MB/s</td><td className="px-gutter-sm py-gutter-xs">310 / 94</td><td className="px-gutter-sm py-gutter-xs">2</td><td className="px-gutter-sm py-gutter-xs text-secondary">44.0 °C</td></tr>
                <tr><td className="px-gutter-sm py-gutter-xs">/dev/mmcblk0p1</td><td className="px-gutter-sm py-gutter-xs">SD · vfat</td><td className="px-gutter-sm py-gutter-xs">/boot/firmware</td><td className="px-gutter-sm py-gutter-xs">142 / 512 MB</td><td className="px-gutter-sm py-gutter-xs">0.0 / 0.0 MB/s</td><td className="px-gutter-sm py-gutter-xs">0 / 0</td><td className="px-gutter-sm py-gutter-xs">0</td><td className="px-gutter-sm py-gutter-xs text-on-surface-variant">UNAVAILABLE</td></tr>
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap justify-between gap-gutter-md pt-gutter-sm border-t border-outline-variant font-mono text-mono-sm text-on-surface-variant">
            <span>Benchmark Logs &amp; Evidence Artifacts: <strong className="text-on-surface">1.84 GB</strong> (/var/lib/sage/evidence)</span>
            <span>Global I/O Wait: <strong className="text-secondary">0.4%</strong></span>
          </div>
        </section>
      )}

      {/* TAB 7: NETWORK */}
      {tab === 'network' && (
        <section className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Network Interfaces &amp; Throughput (/proc/net/dev)
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Interface state, packet counters, drops/errors, and privacy-masked addressing
              </p>
            </div>
            <button
              type="button"
              onClick={() => setNetPrivacy((p) => !p)}
              className="px-gutter-md py-gutter-xs rounded bg-surface-container-high border border-outline-variant font-label text-label-md text-on-surface hover:border-primary"
            >
              Mask Sensitive IPs/MACs: {netPrivacy ? 'ON' : 'OFF'}
            </button>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-high border-b border-outline-variant">
                <tr>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Interface</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Type / Link</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">MAC</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">IPv4</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Rx / Tx Rate</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Total Rx / Tx</th>
                  <th className="px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant uppercase">Drops / Err</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant font-mono text-mono-sm">
                {netRows.map((i) => (
                  <tr key={i.name}>
                    <td className="px-gutter-sm py-gutter-xs text-primary">{i.name}</td>
                    <td className="px-gutter-sm py-gutter-xs">{i.type}</td>
                    <td className="px-gutter-sm py-gutter-xs text-on-surface-variant">{i.mac}</td>
                    <td className="px-gutter-sm py-gutter-xs">{i.ip}</td>
                    <td className="px-gutter-sm py-gutter-xs text-secondary">{i.rate}</td>
                    <td className="px-gutter-sm py-gutter-xs">{i.total}</td>
                    <td className="px-gutter-sm py-gutter-xs text-secondary">{i.err}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 8: PROCESSES */}
      {tab === 'processes' && (
        <section className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Active Edge Processes</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Open Live Task Manager for full thread inspection, affinity masks, and safe workload controls
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRoute('live-task-manager')}
              className="px-gutter-md py-gutter-xs rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container"
            >
              Open Live Task Manager →
            </button>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-high border-b border-outline-variant">
                <tr>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant uppercase">PID</th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant uppercase">Process</th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant uppercase">Threads</th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant uppercase">CPU</th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant uppercase">RSS</th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant uppercase">State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant font-mono text-mono-sm">
                {processes.slice(0, 3).map((p) => (
                  <tr key={p.pid}>
                    <td className="px-gutter-md py-gutter-sm text-on-surface-variant tabular-nums">{p.pid}</td>
                    <td className={`px-gutter-md py-gutter-sm ${p.group === 'sage' ? 'text-primary' : 'text-on-surface'}`}>{p.name}</td>
                    <td className="px-gutter-md py-gutter-sm tabular-nums">{p.threads}</td>
                    <td className={`px-gutter-md py-gutter-sm tabular-nums ${p.status === 'BOUNDED' ? 'text-warning' : ''}`}>{p.cpu}</td>
                    <td className="px-gutter-md py-gutter-sm tabular-nums">{p.rss}</td>
                    <td className={`px-gutter-md py-gutter-sm ${p.status === 'BOUNDED' ? 'text-warning' : 'text-secondary'}`}>{p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 9: HARDWARE INFO */}
      {tab === 'hwinfo' && (
        <section className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-surface">
              System &amp; Kernel Inventory (system_info)
            </h2>
            <span className="font-mono text-mono-sm text-secondary">MEASURED · uname / sysfs</span>
          </header>
          <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md font-mono text-mono-sm">
            {h.specs.map(([k, v]) => (
              <div key={k} className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
                <dt className="font-label text-label-sm text-on-surface-variant uppercase">{k}</dt>
                <dd className="text-on-surface">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
};
