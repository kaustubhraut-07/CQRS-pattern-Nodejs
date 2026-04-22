export class EventBus {
  #handlersByType = new Map();

  subscribe(eventType, handler) {
    const handlers = this.#handlersByType.get(eventType) ?? [];
    handlers.push(handler);
    this.#handlersByType.set(eventType, handlers);
  }

  async publish(event) {
    const handlers = this.#handlersByType.get(event.type) ?? [];
    await Promise.all(handlers.map((h) => h.handle(event)));
  }
}
