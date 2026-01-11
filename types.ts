export type View = 'dashboard' | 'contracts' | 'armsflow' | 'search' | 'weaponry';

export interface Source {
  title: string;
  uri: string;
}

export interface IntelligenceResponse {
  text: string;
  sources: Source[];
}

export interface ContractData {
  id: string;
  recipient: string;
  provider: string;
  amount: string;
  description: string;
  date: string;
  sourceUrl?: string;
}

export interface ArmsTransfer {
  from: string;
  to: string;
  system: string;
  status: string;
  sourceUrl?: string;
}

export interface ConflictZone {
  region: string;
  intensity: 'High' | 'Medium' | 'Low';
  activeSystems: string[];
}

export interface Alert {
  headline: string;
  timestamp: string;
  type: 'contract' | 'conflict' | 'political';
  priority: 'High' | 'Normal';
}

export interface WeaponSystem {
  name: string;
  type: string;
  manufacturer: string;
  specs: {
    range?: string;
    speed?: string;
    crew?: string;
    weight?: string;
  };
  conflicts: string[];
  description: string;
  sourceUrl?: string;
}