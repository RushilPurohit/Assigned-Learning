import { apiConfig } from './apiClient';

export type WsStreamStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface VoiceStreamPacket {
  type: 'partial_transcript' | 'final_transcript' | 'intent' | 'assistant_audio' | 'status';
  payload: unknown;
  timestamp: string;
}

/**
 * Prepared WebSocket client for future FastAPI real-time ASR + NLU streaming.
 */
export class VoiceWebSocketClient {
  private socket: WebSocket | null = null;
  private statusListener?: (status: WsStreamStatus) => void;
  private packetListener?: (packet: VoiceStreamPacket) => void;

  public onStatus(listener: (status: WsStreamStatus) => void): void {
    this.statusListener = listener;
  }

  public onPacket(listener: (packet: VoiceStreamPacket) => void): void {
    this.packetListener = listener;
  }

  public connect(sessionId: string): void {
    if (!apiConfig.isBackendConfigured) {
      this.statusListener?.('disconnected');
      return;
    }

    this.statusListener?.('connecting');
    try {
      this.socket = new WebSocket(`${apiConfig.wsBaseUrl}/voice/${sessionId}`);
      this.socket.onopen = () => this.statusListener?.('connected');
      this.socket.onclose = () => this.statusListener?.('disconnected');
      this.socket.onerror = () => this.statusListener?.('error');
      this.socket.onmessage = (event) => {
        try {
          const parsed = JSON.parse(String(event.data)) as VoiceStreamPacket;
          this.packetListener?.(parsed);
        } catch {
          // Ignore malformed packets
        }
      };
    } catch {
      this.statusListener?.('error');
    }
  }

  public sendAudioChunk(chunk: ArrayBuffer): void {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(chunk);
    }
  }

  public disconnect(): void {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    this.statusListener?.('disconnected');
  }
}
