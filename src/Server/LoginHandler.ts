import { HTTP_CODES, HTTP_METHODS } from './../Shared/Model';
import { IncomingMessage, ServerResponse } from 'http';
import { Account, TokenGenerator } from './Model';
import { BaseRequestHandler } from './BaseRequestHandler';

export class LoginHandler extends BaseRequestHandler {
  private tokenGenerator: TokenGenerator;

  public constructor(
    req: IncomingMessage,
    res: ServerResponse,
    tokenGenerator: TokenGenerator
  ) {
    super(req, res);
    this.tokenGenerator = tokenGenerator;
  }

  public async handleRequest(): Promise<void> {
    switch (this.req.method) {
      case HTTP_METHODS.POST:
        await this.handlePost();
        break;
      case HTTP_METHODS.OPTIONS:
        this.res.writeHead(HTTP_CODES.OK);
        break;
      default:
        this.handleNotFound();
    }
  }

  private async handlePost() {
    try {
      const body: Account = await this.getRequestBody<Account>();
      
      if (!body.username || !body.password) {
        this.respondBadRequest('Username and password are required');
        return;
      }

      const sessionToken = await this.tokenGenerator.generateToken(body);
      if (sessionToken) {
        this.respondJsonObject(HTTP_CODES.CREATED, sessionToken);
      } else {
        this.respondText(HTTP_CODES.NOT_FOUND, 'Invalid username and/or password');
      }
    } catch (err) {
      const error = err as Error;
      this.respondBadRequest(`Error: ${error.message}`);
    }
  }
}
