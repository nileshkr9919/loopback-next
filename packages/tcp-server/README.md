### TcpServer

The `TcpServer` class provides a simple TCP server implementation.

#### Constructor

[`TcpServer.TcpServer()`](src/tcp-server.ts:9) Creates a new instance of
`TcpServer`.

- **parameters:**
  - `options` ([`TcpServerOptions`](src/types.ts:3)): Configuration options for
    the server.
  - `handler` ([`TcpConnectionHandler`](src/types.ts:9)): Function to handle
    incoming TCP connections.

#### Methods

- [`start()`](src/tcp-server.ts:35): Starts the TCP server. Returns a
  `Promise<void>`.
- [`stop()`](src/tcp-server.ts:51): Stops the TCP server. Returns a
  `Promise<void>`.

#### Configuration Options

The server is configured via the [`TcpServerOptions`](src/types.ts:3) interface.

---

### TcpServerOptions

Configuration options for the TCP server.

- `host?` (`string`): Optional. The hostname or IP address to listen on.
- `port` (`number`): Required. The port number to listen on.

---

### TcpConnectionHandler

A function type that handles new TCP connections.

- Signature: `(socket: unknown) => Promise<void> | void`

## Usage

```ts
import {
  TcpServer,
  TcpServerOptions,
  TcpConnectionHandler,
} from './src/tcp-server';

// Example handler function
const handler: TcpConnectionHandler = socket => {
  socket.write('Hello from TcpServer!\n');
  socket.end();
};

// Server options
const options: TcpServerOptions = {
  host: '127.0.0.1',
  port: 3000,
};

// Instantiate the server
const server = new TcpServer(options, handler);

// Start the server
await server.start();
console.log('TCP server started.');

// Stop the server
await server.stop();
console.log('TCP server stopped.');
```
