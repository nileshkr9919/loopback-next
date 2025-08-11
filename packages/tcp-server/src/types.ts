export interface TcpServerOptions {
  host?: string;
  port: number;
}

export type TcpConnectionHandler = (socket: unknown) => Promise<void> | void;
