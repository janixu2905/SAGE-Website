import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AuditEvent,
  CandidateRow,
  HOST_PROFILES,
  HostKey,
  INITIAL_AUDIT_LOG,
  INITIAL_CANDIDATES,
  INITIAL_PROCESSES,
  OperatingProfile,
  ProcessItem,
  RouteId,
} from '../data/sageData';

export interface PolicyGuardrails {
  maxRamCap: number;
  latencySlaMs: number;
  minAccuracy: number;
  thermalWarnC: number;
  cooldownS: number;
  hysteresisPct: number;
}

interface SageContextValue {
  route: RouteId;
  setRoute: (route: RouteId) => void;
  host: HostKey;
  setHost: (host: HostKey) => void;
  monitoringActive: boolean;
  toggleMonitoring: () => void;
  profile: OperatingProfile;
  setProfile: (profile: OperatingProfile) => void;
  cycleCount: number;
  activeStage: number;
  setActiveStage: (idx: number) => void;
  spikeMode: boolean;
  toggleSpikeMode: () => void;
  currentModel: string;
  previousModel: string;
  selectedCandidateLabel: string;
  adaptReason: string;
  cpuPct: number;
  ramUsedGb: number;
  ramPct: number;
  tempC: number | null;
  latencyMs: number;
  energyMj: number;
  cpuHistory: number[];
  ramHistory: number[];
  tempHistory: number[];
  latHistory: number[];
  perCoreHistory: number[][];
  utcTime: string;
  processes: ProcessItem[];
  performProcessAction: (pid: number, action: 'start' | 'pause' | 'resume' | 'restart' | 'stop') => void;
  auditLog: AuditEvent[];
  addAuditEvent: (event: Omit<AuditEvent, 'id' | 'timestamp'>) => void;
  candidates: CandidateRow[];
  addCandidate: (candidate: CandidateRow) => void;
  policy: PolicyGuardrails;
  updatePolicy: (patch: Partial<PolicyGuardrails>) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const DEFAULT_POLICY: PolicyGuardrails = {
  maxRamCap: 80.0,
  latencySlaMs: 20.0,
  minAccuracy: 97.5,
  thermalWarnC: 75.0,
  cooldownS: 5.0,
  hysteresisPct: 3.0,
};

const STORAGE_KEY = 'sage_edge_state_v1';

const SageContext = createContext<SageContextValue | null>(null);

function formatUtc(d: Date): string {
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const ss = String(d.getUTCSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export const SageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<RouteId>(() => {
    const hash = window.location.hash.replace('#', '') as RouteId;
    const valid: RouteId[] = [
      'mission-control',
      'digital-twin',
      'adaptive-intelligence',
      'jury-challenge',
      'live-task-manager',
      'inference-lab',
      'compression-lab',
      'benchmark-centre',
      'model-registry',
      'architecture-search',
      'system-diagnostics',
      'evidence-reports',
      'settings',
    ];
    return valid.includes(hash) ? hash : 'mission-control';
  });

  const [host, setHostState] = useState<HostKey>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return saved.host === 'win' ? 'win' : 'pi';
    } catch {
      return 'pi';
    }
  });

  const [profile, setProfileState] = useState<OperatingProfile>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      if (['HIGH-ACCURACY', 'BALANCED-TACTICAL', 'LOW-POWER'].includes(saved.profile)) {
        return saved.profile;
      }
    } catch {
      // ignore
    }
    return 'BALANCED-TACTICAL';
  });

  const [policy, setPolicy] = useState<PolicyGuardrails>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      if (saved.policy) return { ...DEFAULT_POLICY, ...saved.policy };
    } catch {
      // ignore
    }
    return DEFAULT_POLICY;
  });

  const [monitoringActive, setMonitoringActive] = useState(true);
  const [cycleCount, setCycleCount] = useState(1428);
  const [activeStage, setActiveStage] = useState(0);
  const [spikeMode, setSpikeMode] = useState(false);

  const [currentModel, setCurrentModel] = useState('sage-cnn-int8-pc');
  const [previousModel, setPreviousModel] = useState('sage-cnn-fp16');
  const [selectedCandidateLabel, setSelectedCandidateLabel] = useState('INT8 Per-Channel');
  const [adaptReason, setAdaptReason] = useState(
    'Thermal headroom narrowed during concurrent matrix workload; controller selected INT8 per-channel quantization to preserve the 20.0 ms latency budget with 98.4% validation accuracy.'
  );

  const [cpuPct, setCpuPct] = useState(HOST_PROFILES[host].cpuPct);
  const [ramUsedGb, setRamUsedGb] = useState(HOST_PROFILES[host].ramUsed);
  const [tempC, setTempC] = useState<number | null>(HOST_PROFILES[host].tempC);
  const [latencyMs, setLatencyMs] = useState(11.4);
  const [energyMj, setEnergyMj] = useState(18.2);

  const [cpuHistory, setCpuHistory] = useState([38, 40, 44, 39, 46, 43, 42.6]);
  const [ramHistory, setRamHistory] = useState([34.5, 34.8, 35.0, 35.1, 35.3, 35.4, 35.5]);
  const [tempHistory, setTempHistory] = useState([57.8, 58.6, 59.4, 60.0, 60.6, 60.9, 61.2]);
  const [latHistory, setLatHistory] = useState([12.4, 11.9, 12.1, 11.5, 11.7, 11.2, 11.4]);
  const [perCoreHistory, setPerCoreHistory] = useState<number[][]>([
    [54, 56, 61, 58, 63, 59, 60, 57, 58.2],
    [41, 43, 42, 46, 44, 47, 45, 46, 44.1],
    [34, 35, 38, 36, 39, 37, 38, 36, 36.4],
    [29, 31, 32, 31, 33, 32, 34, 33, 31.7],
  ]);

  const [utcTime, setUtcTime] = useState(() => `${formatUtc(new Date())} UTC`);
  const [processes, setProcesses] = useState<ProcessItem[]>(INITIAL_PROCESSES);
  const [auditLog, setAuditLog] = useState<AuditEvent[]>(INITIAL_AUDIT_LOG);
  const [candidates, setCandidates] = useState<CandidateRow[]>(INITIAL_CANDIDATES);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ host, profile, policy }));
    } catch {
      // ignore storage quota errors
    }
  }, [host, profile, policy]);

  useEffect(() => {
    const onHashChange = () => {
      const h = window.location.hash.replace('#', '') as RouteId;
      if (h) setRoute(h);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleSetRoute = useCallback((next: RouteId) => {
    setRoute(next);
    if (window.location.hash !== `#${next}`) {
      window.location.hash = next;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const addAuditEvent = useCallback((evt: Omit<AuditEvent, 'id' | 'timestamp'>) => {
    const now = new Date();
    const ms = String(now.getUTCMilliseconds()).padStart(3, '0');
    setAuditLog((prev) => [
      { ...evt, id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, timestamp: `${formatUtc(now)}.${ms}` },
      ...prev.slice(0, 29),
    ]);
  }, []);

  const setHost = useCallback(
    (nextHost: HostKey) => {
      const p = HOST_PROFILES[nextHost];
      setHostState(nextHost);
      setSpikeMode(false);
      setCpuPct(p.cpuPct);
      setRamUsedGb(p.ramUsed);
      setTempC(p.tempC);
      setLatencyMs(nextHost === 'win' ? 6.2 : 11.4);
      setEnergyMj(nextHost === 'win' ? 28.4 : 18.2);
      showToast(`Switched host view to ${p.label}`);
    },
    [showToast]
  );

  const setProfile = useCallback(
    (nextProfile: OperatingProfile) => {
      setProfileState(nextProfile);
      if (nextProfile === 'HIGH-ACCURACY') {
        setPreviousModel(currentModel);
        setCurrentModel('sage-cnn-fp16');
        setSelectedCandidateLabel('FP16 Half Precision');
        setLatencyMs(host === 'win' ? 9.4 : 19.6);
        setEnergyMj(29.8);
        setAdaptReason('Operator selected High Accuracy profile; promoting FP16 precision within marginal 20.0 ms SLA envelope.');
      } else if (nextProfile === 'LOW-POWER') {
        setPreviousModel(currentModel);
        setCurrentModel('sage-cnn-distill-s');
        setSelectedCandidateLabel('Knowledge Distillation');
        setLatencyMs(host === 'win' ? 4.1 : 6.8);
        setEnergyMj(11.4);
        setAdaptReason('Low Power profile active; switching to distilled compact student network for minimum energy per inference.');
      } else {
        setPreviousModel(currentModel);
        setCurrentModel('sage-cnn-int8-pc');
        setSelectedCandidateLabel('INT8 Per-Channel');
        setLatencyMs(host === 'win' ? 6.2 : 11.4);
        setEnergyMj(18.2);
        setAdaptReason('Balanced Tactical profile active; INT8 per-channel quantization selected for optimal accuracy-latency Pareto trade-off.');
      }
      addAuditEvent({
        event: 'Profile Change',
        transition: `profile → ${nextProfile}`,
        outcome: 'POLICY UPDATED',
        tone: 'primary',
      });
      showToast(`Operating profile set to ${nextProfile}`);
    },
    [addAuditEvent, currentModel, host, showToast]
  );

  const toggleMonitoring = useCallback(() => {
    setMonitoringActive((prev) => {
      const next = !prev;
      showToast(next ? 'Live telemetry monitoring resumed' : 'Telemetry polling paused');
      return next;
    });
  }, [showToast]);

  const toggleSpikeMode = useCallback(() => {
    setSpikeMode((prev) => {
      const next = !prev;
      if (next) {
        setPreviousModel(currentModel);
        setCurrentModel('sage-mlp-pruned-i8');
        setSelectedCandidateLabel('Structured Pruned INT8');
        setAdaptReason('Simulated CPU contention pushed utilization above 78%; controller switched to Structured Pruned INT8 to hold latency at 8.1 ms.');
        setCpuPct(79.4);
        setLatencyMs(8.1);
        setTempC(host === 'pi' ? 68.4 : null);
        setActiveStage(3);
        addAuditEvent({
          event: 'Load Spike Switch',
          transition: `${currentModel} → sage-mlp-pruned-i8`,
          outcome: 'VERIFIED (8.1 ms SLA HOLD)',
          tone: 'warning',
        });
        showToast('Adaptive switch executed: sage-mlp-pruned-i8');
      } else {
        setPreviousModel(currentModel);
        setCurrentModel('sage-cnn-int8-pc');
        setSelectedCandidateLabel('INT8 Per-Channel');
        setAdaptReason('Thermal headroom stabilized; controller restored INT8 per-channel candidate for higher 98.4% validation accuracy.');
        setCpuPct(HOST_PROFILES[host].cpuPct);
        setLatencyMs(host === 'win' ? 6.2 : 11.4);
        setTempC(HOST_PROFILES[host].tempC);
        setActiveStage(4);
        addAuditEvent({
          event: 'Baseline Restore',
          transition: `${currentModel} → sage-cnn-int8-pc`,
          outcome: 'VERIFIED (98.4% ACC)',
          tone: 'secondary',
        });
        showToast('Restored baseline candidate: sage-cnn-int8-pc');
      }
      return next;
    });
  }, [addAuditEvent, currentModel, host, showToast]);

  const performProcessAction = useCallback(
    (pid: number, action: 'start' | 'pause' | 'resume' | 'restart' | 'stop') => {
      setProcesses((prev) =>
        prev.map((p) => {
          if (p.pid !== pid || p.group === 'system') return p;
          let status = p.status;
          let cpu = p.cpu;
          let cpuNum = p.cpuNum;
          if (action === 'pause') {
            status = 'PAUSED';
            cpu = '0.0%';
            cpuNum = 0;
          } else if (action === 'stop') {
            status = 'STOPPED';
            cpu = '0.0%';
            cpuNum = 0;
          } else {
            status = 'RUNNING';
            const base = p.pid === 4102 ? 24.2 : p.pid === 4290 ? 14.1 : p.pid === 4118 ? 2.1 : 1.2;
            cpu = `${base.toFixed(1)}%`;
            cpuNum = base;
          }
          const stamp = formatUtc(new Date());
          return {
            ...p,
            status,
            cpu,
            cpuNum,
            logs: `${p.logs}\n[${stamp}] Operator issued ${action.toUpperCase()} signal`,
          };
        })
      );
      const target = processes.find((p) => p.pid === pid);
      if (target && target.group !== 'system') {
        showToast(`Sent ${action.toUpperCase()} to ${target.name} (PID ${pid})`);
        addAuditEvent({
          event: `Process ${action.toUpperCase()}`,
          transition: `${target.name} (${pid})`,
          outcome: action === 'stop' ? 'TERMINATED SAFELY' : 'SIGNAL ACKNOWLEDGED',
          tone: action === 'stop' ? 'warning' : 'secondary',
        });
      }
    },
    [addAuditEvent, processes, showToast]
  );

  const addCandidate = useCallback((candidate: CandidateRow) => {
    setCandidates((prev) => [candidate, ...prev]);
  }, []);

  const updatePolicy = useCallback(
    (patch: Partial<PolicyGuardrails>) => {
      setPolicy((prev) => ({ ...prev, ...patch }));
      showToast('Adaptive policy guardrails updated');
    },
    [showToast]
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setUtcTime(`${formatUtc(new Date())} UTC`);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!monitoringActive) return;
    const id = window.setInterval(() => {
      setCycleCount((c) => c + 1);
      setActiveStage((s) => (s + 1) % 6);
      setCpuPct((prev) => {
        const base = spikeMode ? 79.4 : HOST_PROFILES[host].cpuPct;
        const next = Math.max(8, Math.min(96, +(prev + (Math.random() - 0.5) * 2.4 + (base - prev) * 0.25).toFixed(1)));
        setCpuHistory((h) => [...h.slice(1), next]);
        return next;
      });
      setRamUsedGb((prev) => {
        const total = HOST_PROFILES[host].ramTotal;
        const base = spikeMode ? total * 0.52 : HOST_PROFILES[host].ramUsed;
        const next = Math.max(1.2, Math.min(total * 0.92, +(prev + (Math.random() - 0.5) * 0.08 + (base - prev) * 0.2).toFixed(2)));
        setRamHistory((h) => [...h.slice(1), +((next / total) * 100).toFixed(1)]);
        return next;
      });
      setTempC((prev) => {
        if (!HOST_PROFILES[host].tempAvailable || prev === null) return null;
        const base = spikeMode ? 68.4 : 61.2;
        const next = Math.max(45, Math.min(79, +(prev + (Math.random() - 0.5) * 0.6 + (base - prev) * 0.18).toFixed(1)));
        setTempHistory((h) => [...h.slice(1), next]);
        return next;
      });
      setLatencyMs((prev) => {
        const base = spikeMode
          ? 8.1
          : currentModel === 'sage-cnn-distill-s'
          ? 6.8
          : currentModel === 'sage-cnn-fp16'
          ? 19.6
          : host === 'win'
          ? 6.2
          : 11.4;
        const next = Math.max(3.5, Math.min(36, +(prev + (Math.random() - 0.5) * 0.6 + (base - prev) * 0.25).toFixed(1)));
        setLatHistory((h) => [...h.slice(1), next]);
        return next;
      });
      setPerCoreHistory((prev) =>
        prev.map((series, idx) => {
          const last = series[series.length - 1];
          const target = spikeMode ? [84, 81, 78, 74][idx] : HOST_PROFILES[host].logicalCpus[idx].util;
          const next = Math.max(8, Math.min(96, +(last + (Math.random() - 0.5) * 4.5 + (target - last) * 0.25).toFixed(1)));
          return [...series.slice(1), next];
        })
      );
    }, 1800);
    return () => window.clearInterval(id);
  }, [monitoringActive, spikeMode, host, currentModel]);

  const ramPct = useMemo(
    () => +((ramUsedGb / HOST_PROFILES[host].ramTotal) * 100).toFixed(1),
    [ramUsedGb, host]
  );

  const value: SageContextValue = {
    route,
    setRoute: handleSetRoute,
    host,
    setHost,
    monitoringActive,
    toggleMonitoring,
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
    utcTime,
    processes,
    performProcessAction,
    auditLog,
    addAuditEvent,
    candidates,
    addCandidate,
    policy,
    updatePolicy,
    toastMessage,
    showToast,
  };

  return <SageContext.Provider value={value}>{children}</SageContext.Provider>;
};

export function useSage(): SageContextValue {
  const ctx = useContext(SageContext);
  if (!ctx) throw new Error('useSage must be used inside SageProvider');
  return ctx;
}
