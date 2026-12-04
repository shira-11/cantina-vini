import { syncEventEmitter } from '@/lib/eventEmitter';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  let keepAliveTimer = null;
  const stream = new ReadableStream({
    start(controller) {
      const listener = () => {
        try {
          controller.enqueue(`data: update\n\n`);
        } catch (e) {}
      };

      // Send initial connection message
      controller.enqueue(`data: connected\n\n`);

      // Keepalive comment every 25s so Nginx never times out SSE connections
      keepAliveTimer = setInterval(() => {
        try {
          controller.enqueue(`: ping\n\n`);
        } catch (e) {
          clearInterval(keepAliveTimer);
        }
      }, 25000);

      syncEventEmitter.on('db_update', listener);

      request.signal.addEventListener('abort', () => {
        if (keepAliveTimer) clearInterval(keepAliveTimer);
        syncEventEmitter.off('db_update', listener);
        try {
          controller.close();
        } catch (e) {
          // ignore error if already closed
        }
      });
    },
    cancel() {
      if (keepAliveTimer) clearInterval(keepAliveTimer);
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
