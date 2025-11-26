import { URL, URLSearchParams } from 'url';
import { IncomingMessage } from 'http';

export class Utils {
  private static getBaseUrl(req: IncomingMessage): string {
    const host = req.headers.host || 'localhost';
    return `http://${host}/`;
  }

  public static getUrlBasePath(req: IncomingMessage): string {
    if (!req?.url) {
      return '';
    }

    try {
      const parsedUrl = new URL(req.url, this.getBaseUrl(req));
      const pathSegments = parsedUrl.pathname.split('/').filter(segment => segment.length > 0);
      return pathSegments[0] || '';
    } catch {
      return '';
    }
  }

  public static getUrlParameters(req: IncomingMessage): URLSearchParams | undefined {
    if (!req?.url) {
      return undefined;
    }

    try {
      const parsedUrl = new URL(req.url, this.getBaseUrl(req));
      return parsedUrl.searchParams;
    } catch {
      return undefined;
    }
  }
}
