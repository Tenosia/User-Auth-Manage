import * as Nedb from 'nedb';
import * as fs from 'fs';
import { DEFAULT_DB_PATH } from './Constants';

export abstract class DatabaseBase {
  protected nedb: Nedb;

  constructor(dbFileName: string) {
    const dbPath = process.env.DB_PATH || DEFAULT_DB_PATH;
    this.ensureDirectoryExists(dbPath);
    this.nedb = new Nedb(`${dbPath}/${dbFileName}`);
    this.nedb.loadDatabase();
  }

  private ensureDirectoryExists(dirPath: string): void {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  }

  protected async insert<T>(doc: T): Promise<T> {
    return new Promise((resolve, reject) => {
      this.nedb.insert(doc, (err: Error | null, insertedDoc: T) => {
        if (err) {
          reject(err);
        } else {
          resolve(insertedDoc);
        }
      });
    });
  }

  protected async findOne<T>(query: any): Promise<T | undefined> {
    return new Promise((resolve, reject) => {
      this.nedb.findOne(query, (err: Error | null, doc: T | null) => {
        if (err) {
          reject(err);
        } else {
          resolve(doc || undefined);
        }
      });
    });
  }

  protected async find<T>(query: any): Promise<T[]> {
    return new Promise((resolve, reject) => {
      this.nedb.find(query, (err: Error, docs: T[]) => {
        if (err) {
          reject(err);
        } else {
          resolve(docs);
        }
      });
    });
  }

  protected async remove(query: any): Promise<number> {
    return new Promise((resolve, reject) => {
      this.nedb.remove(query, {}, (err: Error | null, numRemoved: number) => {
        if (err) {
          reject(err);
        } else {
          resolve(numRemoved);
        }
      });
    });
  }
}

