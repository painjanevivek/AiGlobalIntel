// ============================================
// AGIP — WebSocket Client
// ============================================

import type { IntelEvent } from '@/types';

type WSEventHandler = (event: IntelEvent) => void;

class IntelWebSocket {
    private ws: WebSocket | null = null;
    private url: string;
    private handlers: Set<WSEventHandler> = new Set();
    private reconnectTimeout: NodeJS.Timeout | null = null;
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 10;

    constructor(url: string) {
        this.url = url;
    }

    connect() {
        if (this.ws?.readyState === WebSocket.OPEN) return;

        try {
            this.ws = new WebSocket(this.url);

            this.ws.onopen = () => {
                console.log('[AGIP WS] Connected to intelligence stream');
                this.reconnectAttempts = 0;
            };

            this.ws.onmessage = (event) => {
                try {
                    const msg = JSON.parse(event.data);
                    if (msg.type === 'event_new' && msg.payload) {
                        this.handlers.forEach((handler) => handler(msg.payload as IntelEvent));
                    }
                } catch (e) {
                    // Ignore parse errors for heartbeats
                }
            };

            this.ws.onclose = () => {
                console.log('[AGIP WS] Disconnected');
                this.scheduleReconnect();
            };

            this.ws.onerror = () => {
                this.ws?.close();
            };
        } catch (err) {
            this.scheduleReconnect();
        }
    }

    private scheduleReconnect() {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) return;
        if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);

        const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
        this.reconnectTimeout = setTimeout(() => {
            this.reconnectAttempts++;
            this.connect();
        }, delay);
    }

    subscribe(handler: WSEventHandler) {
        this.handlers.add(handler);
        return () => this.handlers.delete(handler);
    }

    disconnect() {
        if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
        this.ws?.close();
        this.ws = null;
    }
}

const WS_URL = typeof window !== 'undefined'
    ? `ws://localhost:4000/ws/events`
    : '';

export const intelSocket = new IntelWebSocket(WS_URL);
