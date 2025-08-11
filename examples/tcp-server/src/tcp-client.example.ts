import * as net from 'net';

const PORT = 40010;
const HOST = '::1';

const client = net.createConnection({port: PORT, host: HOST}, () => {
  console.log('Connected to TCP server');
  client.write('Hello from client!');
});

client.on('data', data => {
  console.log('Received from server:', data.toString());
  // client.end(); // Commented out to keep the connection open
});

client.on('end', () => {
  console.log('Disconnected from server');
});

client.on('error', err => {
  console.error('TCP client error:', err);
});
