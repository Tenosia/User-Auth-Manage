import { UsersHandler } from './UsersHandler';
import { createServer, IncomingMessage, ServerResponse } from 'http';
import { Utils } from './../Server/Utils';
import { LoginHandler } from './../Server/LoginHandler';
import { Authorizer } from '../Authorization/Authorizer';
import { HTTP_CODES } from '../Shared/Model';
import { DEFAULT_PORT } from '../Shared/Constants';

export class Server {
  private authorizer: Authorizer = new Authorizer();

  public createServer() {
    const port = process.env.PORT ? parseInt(process.env.PORT, 10) : DEFAULT_PORT;
    
    createServer(async (req: IncomingMessage, res: ServerResponse) => {
      try {
        console.log(`Request from: ${req.url}`);
        this.addCorsHeader(res);
        const basePath = Utils.getUrlBasePath(req);

        switch (basePath) {
          case 'login':
            await new LoginHandler(req, res, this.authorizer).handleRequest();
            break;
          case 'users':
            await new UsersHandler(req, res, this.authorizer).handleRequest();
            break;
          default:
            if (!res.headersSent) {
              res.statusCode = HTTP_CODES.NOT_FOUND;
              res.write('Not Found');
            }
            break;
        }
      } catch (error) {
        console.error('Server error:', error);
        if (!res.headersSent) {
          res.statusCode = 500;
          res.write('Internal Server Error');
        }
      } finally {
        res.end();
      }
    }).listen(port);

    console.log(`Server listening on port ${port}`);
  }

  private addCorsHeader(res: ServerResponse) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', '*');
    res.setHeader('Access-Control-Allow-Headers', '*');
  }
}
