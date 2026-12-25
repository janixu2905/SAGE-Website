import React, { useState } from 'react';
import {
  Activity,
  Brain,
  Cpu,
  FileText,
  FlaskConical,
  Gauge,
  GitBranch,
  Grid2x2,
  Info,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  Radar,
  Settings,
  Sliders,
} from 'lucide-react';
import { useSage } from '../context/SageContext';
import { HostKey, RouteId } from '../data/sageData';

const NAV_ITEMS: { id: RouteId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'mission-control', label: 'Mission Control', icon: Radar },
  { id: 'digital-twin', label: 'Digital Twin', icon: Cpu },
  { id: 'adaptive-intelligence', label: 'Adaptive Intelligence', icon: Brain },
  { id: 'jury-challenge', label: 'Jury Challenge', icon: FlaskConical },
  { id: 'live-task-manager', label: 'Live Task Manager', icon: Activity },
  { id: 'inference-lab', label: 'Inference & Input Lab', icon: Grid2x2 },
  { id: 'compression-lab', label: 'Compression Lab', icon: Sliders },
  { id: 'benchmark-centre', label: 'Benchmark Centre', icon: Gauge },
  { id: 'model-registry', label: 'Model Registry', icon: Package },
  { id: 'architecture-search', label: 'Architecture Search', icon: GitBranch },
  { id: 'system-diagnostics', label: 'System Diagnostics', icon: Activity },
  { id: 'evidence-reports', label: 'Evidence & Reports', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    route,
    setRoute,
    host,
    setHost,
    monitoringActive,
    toggleMonitoring,
    cpuPct,
    ramUsedGb,
    currentModel,
    utcTime,
    toastMessage,
  } = useSage();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const handleNavClick = (id: RouteId) => {
    setRoute(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface font-body antialiased selection:bg-primary-container selection:text-on-primary-container">
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-surface/80 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Persistent Left Navigation Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen bg-surface-container border-r border-outline-variant flex flex-col justify-between transition-all duration-200 ease-out shrink-0 ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        } w-64 ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          {/* Brand Header */}
          <div className="h-14 px-gutter-lg border-b border-outline-variant flex items-center justify-between gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => handleNavClick('mission-control')}
              className="flex items-center gap-gutter-md min-w-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded"
            >
              <div className="w-8 h-8 rounded bg-primary-container border border-primary flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" stroke="#A3B86A" strokeWidth="1.75" />
                  <circle cx="12" cy="12" r="3" fill="#43C98B" />
                  <line x1="12" y1="2" x2="12" y2="9" stroke="#A3B86A" strokeWidth="1.25" />
                  <line x1="21" y1="17" x2="14.6" y2="13.5" stroke="#A3B86A" strokeWidth="1.25" />
                  <line x1="3" y1="17" x2="9.4" y2="13.5" stroke="#A3B86A" strokeWidth="1.25" />
                </svg>
              </div>
              {!collapsed && (
                <div className="flex flex-col min-w-0">
                  <span className="font-headline text-headline-sm text-on-surface tracking-tight truncate">
                    SAGE-EDGE
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant truncate">
                    AICUXORA 2027 · PS-01
                  </span>
                </div>
              )}
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
              className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded bg-surface-container-high text-on-surface-variant border border-outline-variant transition-colors hover:text-on-surface hover:border-outline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary shrink-0"
            >
              {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav aria-label="Primary Navigation" className="p-gutter-md flex flex-col gap-gutter-xs overflow-y-auto flex-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  title={collapsed ? item.label : undefined}
                  className={`flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded border transition-colors text-left whitespace-nowrap ${
                    active
                      ? 'bg-primary-container text-on-primary-container border-primary'
                      : 'text-on-surface-variant border-transparent hover:bg-surface-container-high hover:text-on-surface hover:border-outline-variant'
                  } ${collapsed ? 'justify-center px-gutter-sm' : ''}`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-primary' : ''}`} />
                  {!collapsed && <span className="font-label text-label-lg truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        {!collapsed && (
          <div className="p-gutter-lg border-t border-outline-variant flex flex-col gap-gutter-xs shrink-0">
            <span className="font-label text-label-sm text-primary uppercase">Defense PS-01</span>
            <p className="font-body text-body-sm text-on-surface-variant">
              Adaptive Intelligence. Efficient Execution. Edge Autonomy.
            </p>
          </div>
        )}
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Top Status Bar */}
        <header className="sticky top-0 z-20 min-h-14 bg-surface-container border-b border-outline-variant px-gutter-lg lg:px-gutter-xl py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded bg-surface-container-high text-on-surface border border-outline-variant"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">SYSTEM:</span>
              <span className="font-mono text-mono-sm text-on-surface">SAGE-EDGE</span>
            </div>

            <span className="text-outline hidden sm:inline">|</span>

            <div className="flex items-center gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">HOST:</span>
              <select
                value={host}
                onChange={(e) => setHost(e.target.value as HostKey)}
                aria-label="Target host platform"
                className="bg-surface-container-high border border-outline-variant rounded-sm px-gutter-sm py-gutter-xs font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="pi">Raspberry Pi 5 (ARM64)</option>
                <option value="win">Windows 11 Workstation</option>
              </select>
            </div>

            <span className="text-outline hidden md:inline">|</span>

            <div className="flex items-center gap-gutter-xs">
              <span
                role="status"
                aria-label={monitoringActive ? 'Telemetry connected' : 'Telemetry paused'}
                className={`inline-block w-2 h-2 rounded-full ${monitoringActive ? 'bg-secondary' : 'bg-warning'}`}
              />
              <span className={`font-mono text-mono-sm ${monitoringActive ? 'text-secondary' : 'text-warning'}`}>
                {monitoringActive ? 'CONNECTED' : 'PAUSED'}
              </span>
            </div>

            <div className="hidden xl:flex items-center gap-gutter-md pl-gutter-sm border-l border-outline-variant">
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                CPU <strong className="text-on-surface">{cpuPct.toFixed(1)}%</strong>
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                RAM <strong className="text-on-surface">{ramUsedGb.toFixed(2)} GB</strong>
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant">
                MODEL <strong className="text-primary">{currentModel}</strong>
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant">
                CTRL <strong className="text-secondary">AUTO</strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-gutter-md">
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums hidden sm:inline">
              {utcTime}
            </span>
            <button
              type="button"
              onClick={toggleMonitoring}
              className={`inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded font-label text-label-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                monitoringActive
                  ? 'bg-primary text-on-primary hover:bg-on-primary-container'
                  : 'bg-surface-container-high text-on-surface border border-outline hover:border-primary'
              }`}
            >
              {monitoringActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{monitoringActive ? 'Stop Monitoring' : 'Start Monitoring'}</span>
            </button>
          </div>
        </header>

        {/* Central Workspace */}
        <main className="flex-1 p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-xl max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-gutter-lg right-gutter-lg z-50 bg-surface-container-highest border border-primary rounded-md px-gutter-lg py-gutter-md flex items-center gap-gutter-sm"
        >
          <Info className="w-4 h-4 text-primary shrink-0" />
          <span className="font-body text-body-md text-on-surface">{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
