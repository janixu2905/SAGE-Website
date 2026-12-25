/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Layout } from './components/Layout';
import { SageProvider, useSage } from './context/SageContext';
import { AdaptiveIntelligence } from './views/AdaptiveIntelligence';
import { BenchmarkCentre } from './views/BenchmarkCentre';
import { CompressionLab } from './views/CompressionLab';
import { DigitalTwin } from './views/DigitalTwin';
import { JuryChallenge } from './views/JuryChallenge';
import { LiveTaskManager } from './views/LiveTaskManager';
import { MissionControl } from './views/MissionControl';
import {
  ArchitectureSearch,
  EvidenceReports,
  InferenceLab,
  ModelRegistry,
  SettingsView,
  SystemDiagnostics,
} from './views/SecondaryViews';

const AppContent: React.FC = () => {
  const { route } = useSage();

  const renderView = () => {
    switch (route) {
      case 'mission-control':
        return <MissionControl />;
      case 'digital-twin':
        return <DigitalTwin />;
      case 'adaptive-intelligence':
        return <AdaptiveIntelligence />;
      case 'jury-challenge':
        return <JuryChallenge />;
      case 'live-task-manager':
        return <LiveTaskManager />;
      case 'inference-lab':
        return <InferenceLab />;
      case 'compression-lab':
        return <CompressionLab />;
      case 'benchmark-centre':
        return <BenchmarkCentre />;
      case 'model-registry':
        return <ModelRegistry />;
      case 'architecture-search':
        return <ArchitectureSearch />;
      case 'system-diagnostics':
        return <SystemDiagnostics />;
      case 'evidence-reports':
        return <EvidenceReports />;
      case 'settings':
        return <SettingsView />;
      default:
        return <MissionControl />;
    }
  };

  return <Layout>{renderView()}</Layout>;
};

export default function App() {
  return (
    <SageProvider>
      <AppContent />
    </SageProvider>
  );
}
