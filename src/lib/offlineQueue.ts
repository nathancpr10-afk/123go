export type OfflineActionType = "dish_add" | "dish_update" | "dish_delete" | "dish_toggle";

export interface OfflineAction {
  id: string;
  type: OfflineActionType;
  payload: unknown;
  createdAt: string;
}

const KEY = "123go:offline_queue";

export function readOfflineQueue(): OfflineAction[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function enqueueOfflineAction(type: OfflineActionType, payload: unknown): OfflineAction {
  const item: OfflineAction = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    payload,
    createdAt: new Date().toISOString(),
  };
  const next = [item, ...readOfflineQueue()].slice(0, 100);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full */
  }
  return item;
}

export function clearOfflineQueue() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
