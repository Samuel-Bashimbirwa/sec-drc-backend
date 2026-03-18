import { WebSocketGateway, WebSocketServer, OnGatewayInit } from '@nestjs/websockets';
import { Server } from 'socket.io';
import Redis from 'ioredis';

@WebSocketGateway({ namespace: '/ws', cors: true })
export class RealtimeGateway implements OnGatewayInit {
  @WebSocketServer()
  server: Server;

  private subscriber: Redis;

  constructor() {
    this.subscriber = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
    });
  }

  afterInit() {
    this.subscriber.subscribe('alerts_channel', (err, count) => {
      if (err) {
        console.error('Failed to subscribe: %s', err.message);
      } else {
        console.log(`Subscribed to ${count} channel(s).`);
      }
    });

    this.subscriber.on('message', (channel, message) => {
      if (channel === 'alerts_channel') {
        const data = JSON.parse(message);
        this.server.emit(data.eventType, data.payload);
      }
    });
  }
}
