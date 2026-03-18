import { OnGatewayInit } from '@nestjs/websockets';
import { Server } from 'socket.io';
export declare class RealtimeGateway implements OnGatewayInit {
    server: Server;
    private subscriber;
    constructor();
    afterInit(): void;
}
