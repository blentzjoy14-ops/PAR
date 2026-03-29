// Mock for expo-task-manager to work in Expo Go
// Background tasks might be limited or unavailable in Expo Go SDK 53

export function defineTask<T>(taskName: string, taskExecutor: (args: T) => Promise<void>): void {
  console.log('[MOCK] Defining background task:', taskName);
}

export async function isTaskRegisteredAsync(taskName: string): Promise<boolean> {
  return false;
}

export async function unregisterTaskAsync(taskName: string): Promise<void> {
  console.log('[MOCK] Unregistering background task:', taskName);
}

export async function isTaskDefined(taskName: string): Promise<boolean> {
  return false;
}
