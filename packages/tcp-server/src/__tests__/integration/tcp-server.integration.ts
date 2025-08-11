// Copyright IBM Corp. and LoopBack contributors 2025. All Rights Reserved.
// Node module: @loopback/tcp-server
// This file is licensed under the MIT License.

import {expect, sinon} from '@loopback/testlab';
import net from 'net';
import {TcpServer} from '../../tcp-server';

describe('TcpServer (integration)', function () {
  let server: TcpServer | undefined;
  const TEST_PORT = 40000;
  const TEST_HOST = '127.0.0.1';

  afterEach(async () => {
    if (server) {
      await server.stop();
      server = undefined;
    }
  });

  it('starts and accepts TCP connections', async () => {
    const handler = sinon.stub().callsFake((socket: net.Socket) => {
      socket.end('pong');
    });
    server = new TcpServer({port: TEST_PORT, host: TEST_HOST}, handler);
    await server.start();

    const data = await sendTcpRequest(TEST_PORT, TEST_HOST, 'ping');
    expect(data).to.equal('pong');
    sinon.assert.calledOnce(handler);
  });

  it('invokes handler for each connection', async () => {
    const handler = sinon.stub().callsFake((socket: net.Socket) => {
      socket.end('ok');
    });
    server = new TcpServer({port: TEST_PORT, host: TEST_HOST}, handler);
    await server.start();

    await sendTcpRequest(TEST_PORT, TEST_HOST, '1');
    await sendTcpRequest(TEST_PORT, TEST_HOST, '2');
    sinon.assert.calledTwice(handler);
  });

  it('stop() closes the server and rejects new connections', async () => {
    const handler = sinon.stub().callsFake((socket: net.Socket) => {
      socket.end('bye');
    });
    server = new TcpServer({port: TEST_PORT, host: TEST_HOST}, handler);
    await server.start();
    await server.stop();

    await expect(
      sendTcpRequest(TEST_PORT, TEST_HOST, 'test'),
    ).to.be.rejectedWith(/ECONNREFUSED/);
  });

  it('start() is idempotent', async () => {
    const handler = sinon.stub().callsFake((socket: net.Socket) => {
      socket.end('idempotent');
    });
    server = new TcpServer({port: TEST_PORT, host: TEST_HOST}, handler);
    await server.start();
    await server.start(); // Should not throw or re-bind

    const data = await sendTcpRequest(TEST_PORT, TEST_HOST, 'foo');
    expect(data).to.equal('idempotent');
    sinon.assert.calledOnce(handler);
  });

  it('stop() is idempotent', async () => {
    const handler = sinon.stub().callsFake((socket: net.Socket) => {
      socket.end('idempotent');
    });
    server = new TcpServer({port: TEST_PORT, host: TEST_HOST}, handler);
    await server.start();
    await server.stop();
    await server.stop(); // Should not throw
  });

  it('throws error if port is already in use', async () => {
    const handler1 = sinon
      .stub()
      .callsFake((socket: net.Socket) => socket.end('one'));
    const handler2 = sinon
      .stub()
      .callsFake((socket: net.Socket) => socket.end('two'));
    const server1 = new TcpServer({port: TEST_PORT, host: TEST_HOST}, handler1);
    const server2 = new TcpServer({port: TEST_PORT, host: TEST_HOST}, handler2);

    await server1.start();
    await expect(server2.start()).to.be.rejectedWith(/EADDRINUSE/);
    await server1.stop();
  });

  // Helper to send a TCP request and collect response
  function sendTcpRequest(
    port: number,
    host: string,
    message: string,
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const client = net.createConnection({port, host}, () => {
        client.write(message);
      });
      let data = '';
      client.on('data', chunk => {
        data += chunk.toString();
      });
      client.on('end', () => resolve(data));
      client.on('error', reject);
    });
  }
});
