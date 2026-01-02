import { Injectable, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private client: Redis;

  constructor() {
    this.client = new Redis({
      host: 'redis-14079.c265.us-east-1-2.ec2.cloud.redislabs.com',
      port: 14079,
      password: 'hj5cwEBH0hhBY4fK9P1TSnnTyVCsylg1',
      username: 'default',
    });

    this.client.on('connect', () => {
      console.log('Redis connected');
    });

    this.client.on('error', (err) => {
      console.error('Redis error:', err);
    });
  }

  getClient(): Redis {
    return this.client;
  }

  // ============ XADD ============

  async xadd(stream: string, data: Record<string, string>): Promise<string> {
    const fields = Object.entries(data).flat();
    return await this.client.xadd(stream, '*', ...fields);
  }

  // ============ XREAD SIMPLE (un stream) ============

  async xread(stream: string, lastId: string = '0'): Promise<any[]> {
    const result = await this.client.xread('STREAMS', stream, lastId);
    if (!result) return [];
    return this.parseStreamResult(result);
  }

  async xreadBlock(
    stream: string,
    lastId: string = '$',
    timeout: number = 0,
  ): Promise<any[]> {
    const result = await this.client.xread(
      'BLOCK',
      timeout,
      'STREAMS',
      stream,
      lastId,
    );
    if (!result) return [];
    return this.parseStreamResult(result);
  }

  // ============ XREAD MÚLTIPLE (varios streams) ============

  async xreadMultiple(streams: string[], lastIds: string[]): Promise<any[]> {
    if (streams.length === 0) return [];

    const result = await this.client.xread('STREAMS', ...streams, ...lastIds);
    if (!result) return [];
    return this.parseStreamResult(result);
  }

  async xreadBlockMultiple(
    streams: string[],
    lastIds: string[],
    timeout: number = 0,
  ): Promise<any[]> {
    if (streams.length === 0) return [];

    const result = await this.client.xread(
      'BLOCK',
      timeout,
      'STREAMS',
      ...streams,
      ...lastIds,
    );
    if (!result) return [];
    return this.parseStreamResult(result);
  }

  // ============ DELETE ============

  async del(key: string): Promise<number> {
    return await this.client.del(key);
  }

  async xdel(stream: string, messageId: string): Promise<number> {
    return await this.client.xdel(stream, messageId);
  }

  // ============ KEYS ============

  async keys(pattern: string): Promise<string[]> {
    return await this.client.keys(pattern);
  }

  // ============ UTILS ============

  private parseStreamResult(result: any[]): any[] {
    const messages = [];
    for (const [stream, entries] of result) {
      for (const [id, fields] of entries) {
        messages.push({
          messageId: id,
          stream,
          ...this.parseFields(fields),
        });
      }
    }
    return messages;
  }

  private parseFields(fields: string[]): Record<string, string> {
    const obj: Record<string, string> = {};
    for (let i = 0; i < fields.length; i += 2) {
      obj[fields[i]] = fields[i + 1];
    }
    return obj;
  }

  async onModuleDestroy() {
    await this.client.quit();
  }
}
