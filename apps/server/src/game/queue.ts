/**
 * Serielle Ausführung pro Raum. Aufgaben verschiedener Räume laufen unabhängig;
 * ein Fehler einer Aufgabe blockiert nachfolgende nicht.
 */
export class RoomQueue {
  readonly #tails = new Map<string, Promise<unknown>>();

  run<T>(roomId: string, fn: () => Promise<T>): Promise<T> {
    const prev = this.#tails.get(roomId) ?? Promise.resolve();
    const next = prev.then(fn, fn);
    const tail = next.then(
      () => undefined,
      () => undefined,
    );
    this.#tails.set(roomId, tail);
    void tail.then(() => {
      if (this.#tails.get(roomId) === tail) this.#tails.delete(roomId);
    });
    return next;
  }

  get size(): number {
    return this.#tails.size;
  }
}
