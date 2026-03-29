import AsyncStorage from '@react-native-async-storage/async-storage';

export type DemoApprovalRequest = {
  id: string;
  serviceName: string;
  serviceKey: string;
  amount: number;
  currency: 'SATS';
  recurrenceLabel: string;
  requestedAt: number;
};

export type DemoApprovedSubscription = {
  id: string;
  serviceName: string;
  serviceKey: string;
  amount: number;
  currency: 'SATS';
  recurrenceLabel: string;
  approvedAt: number;
  status: 'active' | 'cancelled';
};

const DEMO_PENDING_KEY = 'par_demo_pending_approvals';
const DEMO_APPROVED_KEY = 'par_demo_approved_subscriptions';
const DEMO_INIT_KEY = 'par_demo_initialized';

const DEFAULT_REQUESTS: DemoApprovalRequest[] = [
  {
    id: 'par-demo-subscription-request-1',
    serviceName: 'PAR AI Pro Service',
    serviceKey: 'par-demo-service-pubkey-1',
    amount: 2500,
    currency: 'SATS',
    recurrenceLabel: 'Every month',
    requestedAt: Date.now(),
  },
  {
    id: 'par-demo-subscription-request-2',
    serviceName: 'Polkadot RPC Node Pro',
    serviceKey: 'par-demo-service-pubkey-2',
    amount: 5000,
    currency: 'SATS',
    recurrenceLabel: 'Every month',
    requestedAt: Date.now() - 3600000, // 1 hour ago
  },
  {
    id: 'par-demo-subscription-request-3',
    serviceName: 'Subsquid Indexing Service',
    serviceKey: 'par-demo-service-pubkey-3',
    amount: 1500,
    currency: 'SATS',
    recurrenceLabel: 'Every week',
    requestedAt: Date.now() - 7200000, // 2 hours ago
  },
];

async function loadJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function saveJson<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function ensureDemoSubscriptionSeed(): Promise<void> {
  const initialized = await AsyncStorage.getItem(DEMO_INIT_KEY);
  
  // If not initialized, set the default requests
  if (initialized !== 'true') {
    await saveJson<DemoApprovalRequest[]>(DEMO_PENDING_KEY, DEFAULT_REQUESTS);
    await saveJson<DemoApprovedSubscription[]>(DEMO_APPROVED_KEY, []);
    await AsyncStorage.setItem(DEMO_INIT_KEY, 'true');
    return;
  }

  // If already initialized but pending is empty, we might want to re-seed for the demo
  const pending = await getDemoPendingApprovals();
  const approved = await getDemoApprovedSubscriptions();
  
  if (pending.length === 0 && approved.length < 2) {
    // Only re-seed if we don't have many approved ones either, 
    // to avoid cluttering but ensuring there's always something to show
    await saveJson<DemoApprovalRequest[]>(DEMO_PENDING_KEY, DEFAULT_REQUESTS);
  }
}

export async function getDemoPendingApprovals(): Promise<DemoApprovalRequest[]> {
  return loadJson<DemoApprovalRequest[]>(DEMO_PENDING_KEY, []);
}

export async function getDemoApprovedSubscriptions(): Promise<DemoApprovedSubscription[]> {
  return loadJson<DemoApprovedSubscription[]>(DEMO_APPROVED_KEY, []);
}

export async function approveDemoSubscription(requestId: string): Promise<void> {
  const pending = await getDemoPendingApprovals();
  const approved = await getDemoApprovedSubscriptions();
  const request = pending.find(item => item.id === requestId);
  if (!request) return;

  const updatedPending = pending.filter(item => item.id !== requestId);
  const alreadyApproved = approved.some(item => item.id === requestId);
  const updatedApproved = alreadyApproved
    ? approved
    : [
        {
          id: request.id,
          serviceName: request.serviceName,
          serviceKey: request.serviceKey,
          amount: request.amount,
          currency: request.currency,
          recurrenceLabel: request.recurrenceLabel,
          approvedAt: Date.now(),
          status: 'active',
        },
        ...approved,
      ];

  await saveJson(DEMO_PENDING_KEY, updatedPending);
  await saveJson(DEMO_APPROVED_KEY, updatedApproved);
}

export async function denyDemoSubscription(requestId: string): Promise<void> {
  const pending = await getDemoPendingApprovals();
  await saveJson(
    DEMO_PENDING_KEY,
    pending.filter(item => item.id !== requestId)
  );
}

export async function unsubscribeDemoSubscription(subscriptionId: string): Promise<void> {
  const approved = await getDemoApprovedSubscriptions();
  const updated = approved.map(item =>
    item.id === subscriptionId ? { ...item, status: 'cancelled' as const } : item
  );
  await saveJson(DEMO_APPROVED_KEY, updated);
}
