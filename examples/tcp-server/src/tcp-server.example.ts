import {TcpServer} from '../../../packages/tcp-server/src/tcp-server';
import {
  TcpServerOptions,
  TcpConnectionHandler,
} from '../../../packages/tcp-server/src/types';
import * as net from 'net';

const options: TcpServerOptions = {
  port: 40010,
  host: '::1',
};

const handler: TcpConnectionHandler = socket => {
  const s = socket as net.Socket;
  console.log('New connection from', s.remoteAddress, s.remotePort);
  s.on('data', data => {
    console.log('Received:', data.toString());
    s.write('Echo: ' + data);
  });
  s.on('end', () => {
    console.log('Connection closed');
  });
};

async function main() {
  const server = new TcpServer(options, handler);
  await server.start();
  console.log(`TCP server listening on ${options.host}:${options.port}`);
}

main().catch(err => {
  console.error('Failed to start TcpServer:', err);
});
