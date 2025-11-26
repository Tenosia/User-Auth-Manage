import { TokenValidator, TokenState } from './Model';
import { Utils } from './Utils';
import { HTTP_METHODS, HTTP_CODES, AccessRight, User, WorkingPosition } from './../Shared/Model';
import { UserDBAccess } from './../User/UsersDBAccess';
import { IncomingMessage, ServerResponse } from 'http';
import { BaseRequestHandler } from './BaseRequestHandler';
import { MAX_USER_AGE, MIN_USER_AGE } from '../Shared/Constants';

export class UsersHandler extends BaseRequestHandler {
  private usersDBAccess: UserDBAccess = new UserDBAccess();
  private tokenValidator: TokenValidator;

  public constructor(
    req: IncomingMessage,
    res: ServerResponse,
    tokenValidator: TokenValidator
  ) {
    super(req, res);
    this.tokenValidator = tokenValidator;
  }

  async handleRequest(): Promise<void> {
    switch (this.req.method) {
      case HTTP_METHODS.OPTIONS:
        this.res.writeHead(HTTP_CODES.OK);
        break;
      case HTTP_METHODS.GET:
        await this.handleGet();
        break;
      case HTTP_METHODS.PUT:
        await this.handlePut();
        break;
      case HTTP_METHODS.DELETE:
        await this.handleDelete();
        break;
      default:
        this.handleNotFound();
        break;
    }
  }

  private async handleDelete() {
    const operationAuthorized = await this.operationAuthorized(
      AccessRight.DELETE
    );

    if (operationAuthorized) {
      try {
        const parsedUrl = Utils.getUrlParameters(this.req);
        const userId = parsedUrl?.get('id');

        if (!userId || userId.trim().length === 0) {
          this.respondBadRequest('Missing or invalid id in request');
          return;
        }

        const deleteResult = await this.usersDBAccess.deleteUser(userId);
        if (deleteResult) {
          this.respondText(HTTP_CODES.OK, `user ${userId} deleted`);
        } else {
          this.respondText(HTTP_CODES.NOT_FOUND, `user ${userId} not found`);
        }
      } catch (error) {
        const err = error as Error;
        this.respondBadRequest(`Error deleting user: ${err.message}`);
      }
    } else {
      this.respondUnauthorized('Missing or invalid credentials');
    }
  }

  private async handlePut() {
    const operationAuthorized = await this.operationAuthorized(
      AccessRight.CREATE
    );

    if (operationAuthorized) {
      try {
        const user: User = await this.getRequestBody<User>();
        
        if (!this.validateUser(user)) {
          this.respondBadRequest('Invalid user data. Name, age, email, and workingPosition are required.');
          return;
        }

        await this.usersDBAccess.addUser(user);
        this.respondText(HTTP_CODES.CREATED, `User ${user.name} created`);
      } catch (err) {
        const error = err as Error;
        this.respondBadRequest(error.message);
      }
    } else {
      this.respondUnauthorized('Missing or invalid credentials');
    }
  }

  private validateUser(user: User): boolean {
    if (!user.name || typeof user.name !== 'string' || user.name.trim().length === 0) {
      return false;
    }
    
    if (typeof user.age !== 'number' || user.age < MIN_USER_AGE || user.age > MAX_USER_AGE) {
      return false;
    }
    
    if (!user.email || typeof user.email !== 'string' || !this.isValidEmail(user.email)) {
      return false;
    }
    
    if (typeof user.workingPosition !== 'number' || 
        user.workingPosition < WorkingPosition.JUNIOR || 
        user.workingPosition > WorkingPosition.MANAGER) {
      return false;
    }
    
    return true;
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private async handleGet() {
    const operationAuthorized = await this.operationAuthorized(
      AccessRight.READ
    );

    if (operationAuthorized) {
      try {
        const parsedUrl = Utils.getUrlParameters(this.req);
        if (!parsedUrl) {
          this.respondBadRequest('Invalid request parameters');
          return;
        }

        const userId = parsedUrl.get('id');
        const name = parsedUrl.get('name');
        
        if (userId) {
          if (userId.trim().length === 0) {
            this.respondBadRequest('User ID cannot be empty');
            return;
          }
          const user = await this.usersDBAccess.getUserById(userId);
          if (user) {
            this.respondJsonObject(HTTP_CODES.OK, user);
          } else {
            this.handleNotFound();
          }
        } else if (name) {
          const users = await this.usersDBAccess.getUsersByName(name);
          this.respondJsonObject(HTTP_CODES.OK, users);
        } else {
          this.respondBadRequest('User ID or name not provided in request');
        }
      } catch (error) {
        const err = error as Error;
        this.respondBadRequest(`Error retrieving user: ${err.message}`);
      }
    } else {
      this.respondUnauthorized('Missing or invalid authentication');
    }
  }

  private async operationAuthorized(operation: AccessRight): Promise<boolean> {
    const tokenId = this.req.headers.authorization;
    if (!tokenId || typeof tokenId !== 'string') {
      return false;
    }
    
    try {
      const tokenRights = await this.tokenValidator.validateToken(tokenId);
      return tokenRights.state === TokenState.VALID && 
             tokenRights.accessRights.includes(operation);
    } catch (error) {
      return false;
    }
  }
}
