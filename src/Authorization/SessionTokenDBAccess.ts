import { SessionToken } from './../Server/Model';
import { DatabaseBase } from './../Shared/DatabaseBase';

export class SessionTokenDBAccess extends DatabaseBase {
  constructor() {
    super('SessionToken.db');
  }

  public async storeSessionToken(token: SessionToken): Promise<void> {
    await this.insert(token);
  }

  public async getToken(tokenId: string): Promise<SessionToken | undefined> {
    return this.findOne<SessionToken>({ tokenId });
  }
}
