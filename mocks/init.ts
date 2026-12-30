/**
 * Start the mock service worker once per document. A locale switch remounts the
 * locale layout (and with it the providers), so this must not start the worker a
 * second time: between a second `worker.start()` and the worker being ready, real
 * requests leave the page and come back as 404s.
 */
let started: Promise<void> | undefined;

export function initMocks(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();

  if (!started) {
    started = import('./browser').then(({ worker }) =>
      worker.start({ onUnhandledRequest: 'bypass' }).then(() => undefined)
    );
  }

  return started;
}
