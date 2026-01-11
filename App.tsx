import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { ContractsView } from './components/ContractsView';
import { ArmsFlowView } from './components/ArmsFlowView';
import { IntelligenceSearch } from './components/IntelligenceSearch';
import { WeaponryView } from './components/WeaponryView';
import { View } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard onViewChange={setCurrentView} />;
      case 'contracts':
        return <ContractsView />;
      case 'armsflow':
        return <ArmsFlowView />;
      case 'weaponry':
        return <WeaponryView />;
      case 'search':
        return <IntelligenceSearch />;
      default:
        return <Dashboard onViewChange={setCurrentView} />;
    }
  };

  return (
    <Layout currentView={currentView} onViewChange={setCurrentView}>
      {renderView()}
    </Layout>
  );
}