import { TokenValidator, TokenRights, TokenState } from './../Server/Model';
import { SessionTokenDBAccess } from './SessionTokenDBAccess';
import { UserCredentialsDBAccess } from './UserCredentialsDBAccess';
import { Account, SessionToken, TokenGenerator } from '../Server/Model';
import { TOKEN_EXPIRATION_MS } from '../Shared/Constants';
import * as crypto from 'crypto';

export class Authorizer implements TokenGenerator, TokenValidator {
  private userCredDBAccess: UserCredentialsDBAccess =
    new UserCredentialsDBAccess();
  private sessionTokenDBAccess: SessionTokenDBAccess =
    new SessionTokenDBAccess();

  async generateToken(account: Account): Promise<SessionToken | undefined> {
    try {
      if (!account.username || !account.password) {
        return undefined;
      }

      const foundAccount = await this.userCredDBAccess.getUserCredentials(
        account.username,
        account.password
      );

      if (foundAccount) {
        const token: SessionToken = {
          accessRights: foundAccount.accessRights,
          expirationTime: this.generateExpirationTime(),
          username: foundAccount.username,
          valid: true,
          tokenId: this.generateRandomTokenId(),
        };

        await this.sessionTokenDBAccess.storeSessionToken(token);

        return token;
      } else {
        return undefined;
      }
    } catch (error) {
      console.error('Error generating token:', error);
      return undefined;
    }
  }

  public async validateToken(tokenId: string): Promise<TokenRights> {
    try {
      if (!tokenId || tokenId.trim().length === 0) {
        return {
          accessRights: [],
          state: TokenState.INVALID,
        };
      }

      const token = await this.sessionTokenDBAccess.getToken(tokenId);
      if (!token || !token.valid) {
        return {
          accessRights: [],
          state: TokenState.INVALID,
        };
      } else if (token.expirationTime < new Date()) {
        return {
          accessRights: [],
          state: TokenState.EXPIRED,
        };
      }
      return {
        accessRights: token.accessRights,
        state: TokenState.VALID,
      };
    } catch (error) {
      console.error('Error validating token:', error);
      return {
        accessRights: [],
        state: TokenState.INVALID,
      };
    }
  }

  private generateExpirationTime(): Date {
    return new Date(Date.now() + TOKEN_EXPIRATION_MS);
  }

  private generateRandomTokenId(): string {
    return crypto.randomBytes(32).toString('hex');
  }
}
