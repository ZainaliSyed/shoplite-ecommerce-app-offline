export interface StoragePort {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}
export function writer(storage: StoragePort, key: string, report: (failed: boolean) => void) {
  let pending: string | undefined;
  let running: Promise<void> | undefined;
  async function drain() {
    while (pending !== undefined) {
      const value = pending;
      pending = undefined;
      try {
        await storage.setItem(key, value);
        report(false);
      } catch {
        if (pending === undefined) {
          pending = value;
          report(true);
          break;
        }
      }
    }
    running = undefined;
  }
  return (value?: string) => {
    if (value !== undefined) pending = value;
    if (!running && pending !== undefined) running = Promise.resolve().then(drain);
    return running ?? Promise.resolve();
  };
}
