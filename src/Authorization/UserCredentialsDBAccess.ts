import { UserCredentials } from './../Shared/Model';
import { DatabaseBase } from './../Shared/DatabaseBase';

export class UserCredentialsDBAccess extends DatabaseBase {
  constructor() {
    super('UserCredentials.db');
  }

  public async putUserCredentials(
    userCredentials: UserCredentials
  ): Promise<UserCredentials> {
    return this.insert(userCredentials);
  }

  public async getUserCredentials(
    username: string,
    password: string
  ): Promise<UserCredentials | undefined> {
    return this.findOne<UserCredentials>({ username, password });
  }
}
