// Hades II-inspired Event & Modifier Pipeline
// Allows weapons, skills, boons, enemies & narrative listeners to plug into game events without coupling!

export class EventBus {
    constructor() {
        this.listeners = new Map();
    }

    on(eventName, handler) {
        if (!this.listeners.has(eventName)) this.listeners.set(eventName, new Set());
        this.listeners.get(eventName).add(handler);
        return () => this.off(eventName, handler);
    }

    off(eventName, handler) {
        this.listeners.get(eventName)?.delete(handler);
    }

    emit(eventName, payload = {}) {
        const set = this.listeners.get(eventName);
        if (!set || set.size === 0) return payload;
        for (const fn of set) {
            try { fn(payload); } catch (err) { console.error(`[EventBus:${eventName}]`, err); }
        }
        return payload;
    }

    clear() {
        this.listeners.clear();
    }
}
