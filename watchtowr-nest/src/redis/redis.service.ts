import { Injectable, Inject, BadGatewayException } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import Redis from 'ioredis';
import * as util from 'util';
import { ConfigService } from '@nestjs/config';
import { MultipleCacheKeys } from './types/types';
import { RedisTTL } from './redis.ttl';

@Injectable()
export class RedisService {
  private readonly redisClient: Redis;

  constructor(
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    private readonly configService: ConfigService,
  ) {
    this.redisClient = new Redis(this.configService.get('redisUrl') as string);
  }

  async getCacheKey(key: string) {
    return this.cacheManager.get(key);
  }

  async getMultipleCacheKeys(keys: string[]) {
    return this.cacheManager.mget(keys);
  }

  async setCacheKey(
    key: string,
    value: any,
    number: number = RedisTTL.EVERY_5_MINUTES,
  ) {
    return this.cacheManager.set(key, value, number * 1000);
  }

  async setMultipleCacheKey(lists: MultipleCacheKeys[]) {
    return this.cacheManager.mset(lists);
  }

  async deleteCacheKey(key: string) {
    return this.cacheManager.del(key);
  }

  async deleteMultipleCacheKeys(keys: string[]) {
    return this.cacheManager.mdel(keys);
  }

  async clearCache() {
    return this.cacheManager.clear();
  }

  async getCacheKeysStartingWithPattern(pattern: string) {
    const keys = await this.redisClient.keys(pattern);

    return keys;
  }

  async deleteMultipleCacheKeysList(keys: string[]) {
    // Use the pipeline method to send multiple commands to Redis in a single request
    const pipeline = this.redisClient.pipeline();

    // Add a DEL command for each key to the pipeline
    keys.forEach((key) => {
      pipeline.del(key);
    });

    // Execute the pipeline
    const deletedKeysCount = await pipeline.exec();

    return deletedKeysCount?.length;
  }

  async checkConnection(): Promise<boolean> {
    try {
      // Attempt to set and get a test key
      const testKey = 'testKey';
      const testValue = 'testValue';
      const option = 1000 * 60 * 60;
      await this.setCacheKey(testKey, testValue, option);
      const retrievedValue = await this.getCacheKey(testKey);

      // Check if the retrieved value matches the set value
      return retrievedValue === testValue;
    } catch (error) {
      throw new BadGatewayException('Redis Healthcheck Failed');
    }
  }

  async deleteKeyWithPattern(key: string) {
    let cursor = '0';
    do {
      // Scan for keys matching `user:*`
      const result = await this.redisClient.scan(
        cursor,
        'MATCH',
        `${key}:*`,
        'COUNT',
        100,
      );

      cursor = result[0];
      const keys = result[1];

      if (keys.length > 0) {
        await this.redisClient.del(...keys);
      }
    } while (cursor !== '0');
  }
}
