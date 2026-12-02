let lock: { release(): Promise<void> } | null = null;

export async function keepAwake(on: boolean) {
  const wl = (navigator as unknown as { wakeLock?: { request(t: 'screen'): Promise<{ release(): Promise<void> }> } }).wakeLock;
  try {
    if (on && wl && !lock) lock = await wl.request('screen');
    if (!on && lock) {
      await lock.release();
      lock = null;
    }
  } catch {
    lock = null;
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && lock === null && keepWanted) void keepAwake(true);
});
let keepWanted = false;
export function wantAwake(on: boolean) {
  keepWanted = on;
  void keepAwake(on);
}
