import {TcpServerOptions, TcpConnectionHandler} from './types';
import * as net from 'net';
import debugFactory from 'debug';

const debug = debugFactory('loopback:tcp-server');

export class TcpServer {
  private options: TcpServerOptions;
  private handler: TcpConnectionHandler;
  private server?: net.Server;

  constructor(options: TcpServerOptions, handler: TcpConnectionHandler) {
    this.validateOptions(options);
    this.options = options;
    this.handler = handler;
    debug('TcpServer created with options: %O', options);
  }

  private validateOptions(options: TcpServerOptions): void {
    if (options == null || typeof options !== 'object') {
      throw new Error('TcpServerOptions must be a non-null object');
    }
    if (
      options.port == null ||
      typeof options.port !== 'number' ||
      !Number.isInteger(options.port) ||
      options.port < 1 ||
      options.port > 65535
    ) {
      throw new Error(
        `Invalid TCP port: ${options.port}. Port must be an integer between 1 and 65535.`,
      );
    }
    if (options.host != null && typeof options.host !== 'string') {
      throw new Error('TcpServerOptions.host must be a string if provided');
    }
  }

  async start(): Promise<void> {
    if (this.server) {
      debug('TcpServer already started.');
      return;
    }
    debug(
      'Starting TcpServer on %s:%d',
      this.options.host ?? '0.0.0.0',
      this.options.port,
    );
    this.server = net.createServer(socket => {
      debug('New TCP connection established');
      Promise.resolve(this.handler(socket)).catch(err => {
        debug('Error in connection handler: %O', err);
      });
    });
    await new Promise<void>((resolve, reject) => {
      this.server!.once('error', err => {
        debug('Error starting TcpServer: %O', err);
        reject(err);
      });
      this.server!.listen(this.options.port, this.options.host, () => {
        debug('TcpServer is now listening');
        this.server!.off('error', reject);
        resolve();
      });
    });
  }

  async stop(): Promise<void> {
    if (!this.server) {
      debug('TcpServer is not running.');
      return;
    }
    debug('Stopping TcpServer...');
    await new Promise<void>((resolve, reject) => {
      this.server!.close(err => {
        if (err) {
          debug('Error stopping TcpServer: %O', err);
          reject(err);
        } else {
          debug('TcpServer stopped.');
          resolve();
        }
      });
    });
    this.server = undefined;
  }
}
