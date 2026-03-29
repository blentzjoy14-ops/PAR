// Mock for expo-notifications to work in Expo Go
// Android Push notifications are not available in Expo Go since SDK 53

export interface NotificationContentInput {
  title?: string;
  subtitle?: string;
  body?: string;
  data?: Record<string, unknown>;
  sound?: boolean | string;
  badge?: number;
  priority?: 'default' | 'high' | 'low' | 'min';
}

export interface NotificationRequest {
  identifier: string;
  content: {
    title: string | null;
    subtitle: string | null;
    body: string | null;
    data: Record<string, unknown> | null;
    sound: string | null;
    priority: number;
  };
  trigger: unknown;
}

export interface Notification {
  request: NotificationRequest;
  date: number;
}

export enum AndroidImportance {
  MAX = 5,
  HIGH = 4,
  DEFAULT = 3,
  LOW = 2,
  MIN = 1,
  NONE = 0,
}

// Mock functions
export async function scheduleNotificationAsync(options: {
  content: NotificationContentInput;
  trigger: unknown;
}): Promise<string> {
  console.log('[MOCK] Scheduling notification:', options.content.title);
  return 'mock-notification-id';
}

export function setNotificationHandler(handler: {
  handleNotification: (notification: Notification) => Promise<{
    shouldShowAlert: boolean;
    shouldPlaySound: boolean;
    shouldSetBadge: boolean;
    shouldShowBanner?: boolean;
    shouldShowList?: boolean;
  }>;
  handleSuccess?: (notificationId: string) => void;
  handleError?: (error: Error) => void;
}): void {
  console.log('[MOCK] Notification handler set');
}

export async function getExpoPushTokenAsync(_options?: {
  projectId: string;
}): Promise<{ data: string }> {
  // Return a mock token for Expo Go
  return { data: 'mock-expo-push-token-for-demo' };
}

export async function setNotificationChannelAsync(
  _channelId: string,
  _channel: unknown
): Promise<void> {
  console.log('[MOCK] Setting notification channel');
}

export async function requestPermissionsAsync(): Promise<{
  status: string;
  ios?: { allowsSound: boolean; allowsAlert: boolean; allowsBadge: boolean };
  android?: { sound: boolean; vibration: boolean };
}> {
  console.log('[MOCK] Requesting notification permissions');
  return { status: 'granted' };
}

export async function getPermissionsAsync(): Promise<{
  status: string;
  ios?: { allowsSound: boolean; allowsAlert: boolean; allowsBadge: boolean };
  android?: { sound: boolean; vibration: boolean };
}> {
  return { status: 'granted' };
}

export function addNotificationReceivedListener(
  listener: (event: { request: NotificationRequest }) => void
): { remove: () => void } {
  console.log('[MOCK] Notification received listener added');
  return { remove: () => {} };
}

export function addNotificationResponseReceivedListener(
  listener: (event: { notification: Notification; actionIdentifier: string }) => void
): { remove: () => void } {
  console.log('[MOCK] Notification response listener added');
  return { remove: () => {} };
}

export function removeNotificationSubscription(subscription: { remove: () => void }): void {
  subscription.remove();
}

export async function cancelScheduledNotificationAsync(identifier: string): Promise<void> {
  console.log('[MOCK] Canceling notification:', identifier);
}

export async function cancelAllScheduledNotificationsAsync(): Promise<void> {
  console.log('[MOCK] Canceling all notifications');
}

export async function getPresentedNotificationsAsync(): Promise<Notification[]> {
  return [];
}

export async function dismissNotificationAsync(identifier: string): Promise<void> {
  console.log('[MOCK] Dismissing notification:', identifier);
}

export async function dismissAllNotificationsAsync(): Promise<void> {
  console.log('[MOCK] Dismissing all notifications');
}

export async function registerTaskAsync(taskName: string): Promise<void> {
  console.log('[MOCK] Registering background task:', taskName);
}
