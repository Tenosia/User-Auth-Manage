import { User } from './../Shared/Model';
import { DatabaseBase } from './../Shared/DatabaseBase';
import * as crypto from 'crypto';

export class UserDBAccess extends DatabaseBase {
  constructor() {
    super('Users.db');
  }

  public async addUser(user: User): Promise<void> {
    if (!user.id) {
      user.id = this.generateUserId();
    }
    await this.insert(user);
  }

  public async getUserById(userId: string): Promise<User | undefined> {
    return this.findOne<User>({ id: userId });
  }

  public async deleteUser(userId: string): Promise<boolean> {
    const numRemoved = await this.remove({ id: userId });
    this.nedb.loadDatabase();
    return numRemoved > 0;
  }

  public async getUsersByName(name: string): Promise<User[]> {
    if (!name || name.trim().length === 0) {
      return [];
    }
    const regEx = new RegExp(name, 'i');
    return this.find<User>({ name: regEx });
  }

  private generateUserId(): string {
    return crypto.randomBytes(16).toString('hex');
  }
}
