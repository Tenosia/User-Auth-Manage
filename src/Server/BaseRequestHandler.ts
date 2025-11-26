import { HTTP_CODES } from './../Shared/Model';
import { IncomingMessage, ServerResponse } from 'http';
import { MAX_REQUEST_BODY_SIZE } from '../Shared/Constants';

export abstract class BaseRequestHandler {
  protected req: IncomingMessage;
  protected res: ServerResponse;

  public constructor(req: IncomingMessage, res: ServerResponse) {
    this.req = req;
    this.res = res;
  }

  abstract handleRequest(): Promise<void>;

  protected handleNotFound(): void {
    if (!this.res.headersSent) {
      this.res.statusCode = HTTP_CODES.NOT_FOUND;
      this.res.write('Not Found');
    }
  }

  protected respondJsonObject<T>(code: HTTP_CODES, object: T): void {
    if (!this.res.headersSent) {
      this.res.writeHead(code, { 'Content-Type': 'application/json' });
      this.res.write(JSON.stringify(object));
    }
  }

  protected respondBadRequest(message: string): void {
    if (!this.res.headersSent) {
      this.res.statusCode = HTTP_CODES.BAD_REQUEST;
      this.res.write(message);
    }
  }

  protected respondUnauthorized(message: string): void {
    if (!this.res.headersSent) {
      this.res.statusCode = HTTP_CODES.UNAUTHORIZED;
      this.res.write(message);
    }
  }

  protected respondText(httpCode: HTTP_CODES, message: string): void {
    if (!this.res.headersSent) {
      this.res.statusCode = httpCode;
      this.res.write(message);
    }
  }

  protected async getRequestBody<T>(): Promise<T> {
    return new Promise((resolve, reject) => {
      let body = '';
      let bodySize = 0;

      this.req.on('data', (chunk: Buffer) => {
        bodySize += chunk.length;
        if (bodySize > MAX_REQUEST_BODY_SIZE) {
          this.req.destroy();
          reject(new Error('Request body too large'));
          return;
        }
        body += chunk.toString('utf8');
      });

      this.req.on('end', () => {
        try {
          if (!body) {
            reject(new Error('Request body is empty'));
            return;
          }
          resolve(JSON.parse(body) as T);
        } catch (err) {
          const error = err as Error;
          reject(new Error(`Invalid JSON: ${error.message}`));
        }
      });

      this.req.on('error', (error: Error) => {
        reject(error);
      });
    });
  }
}
