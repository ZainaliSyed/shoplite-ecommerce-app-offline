import { normalize } from './bundle';
const url = 'https://mocki.io/v1/c53fb45e-5085-487a-afac-0295f62fb86e';
function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(Error('Cancelled'));
      },
      { once: true },
    );
  });
}
export function repository(request = fetch, random = Math.random) {
  let current: ReturnType<typeof load> | undefined;
  let owner: AbortController | undefined;
  async function load(signal: AbortSignal) {
    const deadline = Date.now() + 20000;
    for (let i = 0; i < 4; i++) {
      if (signal.aborted || Date.now() >= deadline) break;
      const attempt = new AbortController();
      const abort = () => attempt.abort();
      signal.addEventListener('abort', abort);
      const timer = setTimeout(abort, Math.min(5000, deadline - Date.now()));
      let permanent = false;
      try {
        const res = await request(url, { signal: attempt.signal });
        if (!res.ok) {
          permanent = res.status < 500;
          throw Error('HTTP ' + res.status);
        }
        permanent = true;
        const result = normalize(await res.json());
        if (signal.aborted || attempt.signal.aborted) throw Error('Cancelled');
        return result;
      } catch (e) {
        if (permanent || signal.aborted || i === 3) throw e;
      } finally {
        clearTimeout(timer);
        signal.removeEventListener('abort', abort);
      }
      await wait(Math.min(1000 * 2 ** i * random(), Math.max(0, deadline - Date.now())), signal);
    }
    throw Error('Refresh expired');
  }
  return {
    refresh() {
      if (current) return current;
      const token = new AbortController();
      owner = token;
      current = load(token.signal).finally(() => {
        if (owner === token) current = undefined;
      });
      return current;
    },
    cancel() {
      owner?.abort();
      current = undefined;
    },
  };
}
