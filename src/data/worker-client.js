export class DataWorkerClient {
  constructor(worker = new Worker(new URL('./data.worker.js', import.meta.url), { type: 'module' })) {
    this.worker = worker;
    this.nextId = 0;
    this.pending = new Map();
    worker.onmessage = ({ data }) => {
      const request = this.pending.get(data.id);
      if (!request) return;
      this.pending.delete(data.id);
      if (data.error) {
        const error = new Error(data.error.message || 'Unknown worker error');
        error.name = data.error.name || 'Error';
        if (data.error.stack) error.stack = data.error.stack;
        if (data.error.cause) error.cause = data.error.cause;
        request.reject(error);
      } else {
        request.resolve(data.result);
      }
    };
  }

  call(method, ...args) {
    const id = ++this.nextId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.worker.postMessage({ id, method, args });
    });
  }

  loadCity(url) { return this.call('loadCity', url); }
  search(query, limit) { return this.call('search', query, limit); }
  getSpeciesMatches(query, origin, limitPerGroup) { return this.call('getSpeciesMatches', query, origin, limitPerGroup); }
  nearest(point, limit) { return this.call('nearest', point, limit); }
  queryBounds(bounds) { return this.call('queryBounds', bounds); }
  queryViewportFeatures(bounds, intentId, limit) { return this.call('queryViewportFeatures', bounds, intentId, limit); }
  queryNearby(origin, radiusM, intentId, limit) { return this.call('queryNearby', origin, radiusM, intentId, limit); }
  generateWalk(origin, options) { return this.call('generateWalk', origin, options); }
  getTreeContext(treeId, origin) { return this.call('getTreeContext', treeId, origin); }
  getTree(id) { return this.call('getTree', id); }

  terminate() {
    this.worker.terminate();
    for (const { reject } of this.pending.values()) reject(new DOMException('Worker terminated', 'AbortError'));
    this.pending.clear();
  }
}
