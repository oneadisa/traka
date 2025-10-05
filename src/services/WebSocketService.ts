import { Platform } from 'react-native';

// WebSocket URL configuration
// For development, use the machine's IP address instead of localhost
// Current IP: 192.168.1.97 (update this if your IP changes)
const getWebSocketURL = () => {
  console.log('🔍 Platform detected:', Platform.OS);
  
  if (Platform.OS === 'ios') {
    return 'ws://192.168.1.97:3002'; // iOS device/simulator
  } else if (Platform.OS === 'android') {
    return 'ws://10.0.2.2:3002'; // Android emulator
  } else {
    // Web or other platforms - use localhost
    return 'ws://localhost:3002';
  }
};

const WS_URL = getWebSocketURL();

export interface WebSocketMessage {
  type: 'connection' | 'transaction_created' | 'error';
  data?: any;
  message?: string;
  timestamp: string;
}

export interface TransactionCreatedData {
  event: 'transaction.created';
  id: string;
  account_id: string;
  posted_at: string;
  amount: number;
  currency: string;
  account_number: string;
  bank_code: string;
  account_name: string;
  category?: string;
  description?: string;
  pending: boolean;
}

class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000; // Start with 1 second
  private isConnecting = false;
  private listeners: Map<string, Set<(data: any) => void>> = new Map();

  constructor() {
    // Initialize listeners map
    this.listeners = new Map();
    // Connect with a small delay to ensure proper initialization
    setTimeout(() => {
      this.connect();
    }, 100);
  }

  private connect() {
    if (this.isConnecting || (this.ws && this.ws.readyState === WebSocket.OPEN)) {
      return;
    }

    this.isConnecting = true;
    console.log('🔌 Connecting to WebSocket:', WS_URL);

    try {
      this.ws = new WebSocket(WS_URL);

      this.ws.onopen = () => {
        console.log('✅ WebSocket connected');
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        this.reconnectDelay = 1000;
      };

      this.ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          this.handleMessage(message);
        } catch (error) {
          console.error('❌ Error parsing WebSocket message:', error);
        }
      };

      this.ws.onclose = (event) => {
        console.log('🔌 WebSocket disconnected:', event.code, event.reason);
        this.isConnecting = false;
        this.ws = null;
        
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          this.scheduleReconnect();
        } else {
          console.log('❌ Max reconnection attempts reached');
        }
      };

      this.ws.onerror = (error) => {
        console.warn('⚠️ WebSocket connection failed - server may not be running');
        console.warn('💡 To start the server: npm run server:dev');
        this.isConnecting = false;
        
        // Notify listeners about the error
        this.notifyListeners('error', {
          type: 'connection_error',
          message: 'WebSocket server not available',
          url: WS_URL,
          platform: Platform.OS,
          suggestion: 'Start server with: npm run server:dev'
        });
      };

    } catch (error) {
      console.error('❌ Error creating WebSocket connection:', error);
      this.isConnecting = false;
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    
    console.log(`🔄 Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
    
    setTimeout(() => {
      this.connect();
    }, delay);
  }

  private handleMessage(message: WebSocketMessage) {
    console.log('📨 WebSocket message received:', message.type);

    switch (message.type) {
      case 'connection':
        console.log('✅ WebSocket connection confirmed:', message.message);
        break;
        
      case 'transaction_created':
        console.log('💰 New transaction received:', message.data);
        this.notifyListeners('transaction_created', message.data);
        break;
        
      case 'error':
        console.error('❌ WebSocket error message:', message.message);
        this.notifyListeners('error', message);
        break;
        
      default:
        console.log('📨 Unknown message type:', message.type);
    }
  }

  private notifyListeners(eventType: string, data: any) {
    const listeners = this.listeners.get(eventType);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('❌ Error in WebSocket listener:', error);
        }
      });
    }
  }

  // Public methods
  public addEventListener(eventType: string, callback: (data: any) => void) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType)!.add(callback);
  }

  public removeEventListener(eventType: string, callback: (data: any) => void) {
    const listeners = this.listeners.get(eventType);
    if (listeners) {
      listeners.delete(callback);
    }
  }

  public send(data: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
      console.warn('⚠️ WebSocket not connected, cannot send message');
    }
  }

  public disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.listeners.clear();
  }

  public isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  public reconnect() {
    this.reconnectAttempts = 0;
    this.connect();
  }

  public getWebSocketURL(): string {
    return WS_URL;
  }

  public getConnectionStatus(): { connected: boolean; url: string; platform: string } {
    return {
      connected: this.isConnected(),
      url: WS_URL,
      platform: Platform.OS
    };
  }
}

// Export singleton instance
export const webSocketService = new WebSocketService();
export default webSocketService;
