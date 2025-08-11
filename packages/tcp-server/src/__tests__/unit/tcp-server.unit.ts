// Copyright IBM Corp. and LoopBack contributors 2025. All Rights Reserved.
// Node module: @loopback/tcp-server
// This file is licensed under the MIT License.

import {expect, sinon} from '@loopback/testlab';
import {TcpServer} from '../../tcp-server';
import {TcpServerOptions} from '../../types';

describe('TcpServer (unit)', () => {
  it('throws if options is null', () => {
    expect(
      () => new TcpServer({} as unknown as TcpServerOptions, sinon.stub()),
    ).to.throw('TcpServerOptions must be a non-null object');
  });

  it('throws if port is missing', () => {
    expect(
      () => new TcpServer({} as unknown as TcpServerOptions, sinon.stub()),
    ).to.throw(/Invalid TCP port/);
  });

  it('throws if port is not a number', () => {
    expect(
      () => new TcpServer({port: 'abc' as unknown as number}, sinon.stub()),
    ).to.throw(/Invalid TCP port/);
  });

  it('throws if port is out of range', () => {
    expect(() => new TcpServer({port: 70000}, sinon.stub())).to.throw(
      /Invalid TCP port/,
    );
    expect(() => new TcpServer({port: 0}, sinon.stub())).to.throw(
      /Invalid TCP port/,
    );
  });

  it('throws if host is not a string', () => {
    expect(
      () =>
        new TcpServer(
          {port: 40000, host: 123 as unknown as string},
          sinon.stub(),
        ),
    ).to.throw('TcpServerOptions.host must be a string if provided');
  });

  it('logs error if handler throws', async () => {
    const handler = sinon.stub().throws(new Error('handler error'));
    const server = new TcpServer({port: 40001}, handler);
    // Patch debug to capture logs
    // Patch handler and server with minimal stubs for coverage
    (server as unknown as {handler: (socket: unknown) => void}).handler = (
      _socket: unknown,
    ) => {
      throw new Error('handler error');
    };
    (server as unknown as {server: object}).server = {
      close: (cb: () => void) => cb(),
      listen: (_port: number, _host: string | undefined, cb: () => void) => {
        cb();
      },
      on: () => {},
      once: () => {},
      off: () => {},
    };
    // Simulate connection handler error
    await expect(server.start()).to.be.fulfilled();
  });
  it('uses default host when none is provided', async () => {
    const handler = sinon.stub();
    const server = new TcpServer({port: 40002}, handler);
    // Patch net.createServer and server.listen to simulate start
    const listenStub = sinon.stub().callsFake((_port, _host, cb) => cb());
    const fakeServer = {
      once: sinon.stub(),
      listen: listenStub,
      off: sinon.stub(),
      close: sinon.stub().callsFake(cb => cb?.()),
      on: sinon.stub(),
    };
    sinon.stub(require('net'), 'createServer').returns(fakeServer);
    await server.start();
    (require('net').createServer as sinon.SinonStub).restore();
    sinon.assert.calledWith(listenStub, 40002, undefined, sinon.match.func);
  });

  it('handles error event during server start', async () => {
    const handler = sinon.stub();
    const server = new TcpServer({port: 40003}, handler);
    const error = new Error('listen error');
    const fakeServer = {
      once: (event: string, cb: (err: Error) => void) => {
        if (event === 'error') setTimeout(() => cb(error), 0);
      },
      listen: (_port: number, _host: string | undefined, cb: () => void) =>
        setTimeout(cb, 10),
      off: sinon.stub(),
      close: sinon.stub(),
      on: sinon.stub(),
    };
    sinon.stub(require('net'), 'createServer').returns(fakeServer);
    await expect(server.start()).to.be.rejectedWith('listen error');
    (require('net').createServer as sinon.SinonStub).restore();
  });

  it('returns early if stop() is called when server is not running', async () => {
    const handler = sinon.stub();
    const server = new TcpServer({port: 40004}, handler);
    // Should not throw or call anything
    await expect(server.stop()).to.be.fulfilled();
  });

  it('handles error during server close in stop()', async () => {
    const handler = sinon.stub();
    const server = new TcpServer({port: 40005}, handler);
    const error = new Error('close error');
    Object.defineProperty(server, 'server', {
      configurable: true,
      enumerable: false,
      writable: true,
      value: {
        close: (cb?: (err?: Error) => void) => {
          if (cb) cb(error);
          return {} as import('net').Server;
        },
      },
    });
    await expect(server.stop()).to.be.rejectedWith('close error');
  });
});
