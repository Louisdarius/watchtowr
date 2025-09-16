import { Test, TestingModule } from '@nestjs/testing';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { ConfigService } from '@nestjs/config';
import { BadGatewayException } from '@nestjs/common';
import { RedisService } from './redis.service';
import { MultipleCacheKeys } from './types/types';
import { RedisTTL } from './redis.ttl';

describe('RedisService', () => {
  let redisService: RedisService;
  let cacheManager: Partial<Cache>;
  let configService: Partial<ConfigService>;

  beforeEach(async () => {
    // Create mocks for the CACHE_MANAGER and ConfigService
    cacheManager = {
      get: jest.fn(),
      mget: jest.fn(),
      set: jest.fn(),
      mset: jest.fn(),
      del: jest.fn(),
      mdel: jest.fn(),
      clear: jest.fn(),
    };

    configService = {
      get: jest.fn((key: string) => {
        if (key === 'redisUrl') return 'redis://localhost:6379';
        return null;
      }),
    };

    // Build the testing module with the mocked providers
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RedisService,
        { provide: CACHE_MANAGER, useValue: cacheManager },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    redisService = module.get<RedisService>(RedisService);

    // Override the internal redisClient with a fake version for testing using Object.defineProperty
    Object.defineProperty(redisService, 'redisClient', {
      value: {
        keys: jest.fn(),
        pipeline: jest.fn(),
      },
      writable: true,
    });
  });

  describe('getCacheKey', () => {
    it('should call cacheManager.getCacheKey with the provided key', async () => {
      const key = 'testKey';
      const value = 'testValue';
      (cacheManager.get as jest.Mock).mockResolvedValue(value);

      const result = await redisService.getCacheKey(key);

      expect(cacheManager.get).toHaveBeenCalledWith(key);
      expect(result).toEqual(value);
    });
  });

  describe('getMultipleCacheKeys', () => {
    it('should call cacheManager.mget with the provided keys and return result', async () => {
      const keys = ['key1', 'key2'];
      const values = ['value1', 'value2'];
      (cacheManager.mget as jest.Mock).mockResolvedValue(values);

      const result = await redisService.getMultipleCacheKeys(keys);

      expect(cacheManager.mget).toHaveBeenCalledWith(keys);
      expect(result).toEqual(values);
    });
  });

  describe('set', () => {
    it('should call cacheManager.set with the provided key, value, and options', async () => {
      const key = 'testKey';
      const value = 'testValue';
      (cacheManager.set as jest.Mock).mockResolvedValue(true);

      const result = await redisService.setCacheKey(
        key,
        value,
        RedisTTL.EVERY_1_HOUR,
      );

      expect(cacheManager.set).toHaveBeenCalledWith(
        key,
        value,
        RedisTTL.EVERY_1_HOUR * 1000,
      );
      expect(result).toEqual(true);
    });
  });

  describe('setMultipleCacheKey', () => {
    it('should call cacheManager.mset with the provided lists and return result', async () => {
      const lists: MultipleCacheKeys[] = [
        { key: 'key1', value: 'value1', option: 1000 * 60 * 60 },
        { key: 'key2', value: 'value2' },
      ];
      (cacheManager.mset as jest.Mock).mockResolvedValue(true);

      const result = await redisService.setMultipleCacheKey(lists);

      expect(cacheManager.mset).toHaveBeenCalledWith(lists);
      expect(result).toEqual(true);
    });
  });

  describe('delete', () => {
    it('should call cacheManager.delete with the provided key', async () => {
      const key = 'testKey';
      (cacheManager.del as jest.Mock).mockResolvedValue(true);

      const result = await redisService.deleteCacheKey(key);

      expect(cacheManager.del).toHaveBeenCalledWith(key);
      expect(result).toEqual(true);
    });
  });

  describe('deleteMultipleCacheKey', () => {
    it('should call cacheManager.mdel with the provided keys and return result', async () => {
      const keys = ['key1', 'key2'];
      (cacheManager.mdel as jest.Mock).mockResolvedValue(true);

      const result = await redisService.deleteMultipleCacheKeys(keys);

      expect(cacheManager.mdel).toHaveBeenCalledWith(keys);
      expect(result).toEqual(true);
    });
  });

  describe('clear', () => {
    it('should call cacheManager.clear', async () => {
      (cacheManager.clear as jest.Mock).mockResolvedValue(true);

      const result = await redisService.clearCache();

      expect(cacheManager.clear).toHaveBeenCalled();
      expect(result).toEqual(true);
    });
  });

  describe('getKeysStartingWithPattern', () => {
    it('should call redisClient.keys with the provided pattern', async () => {
      const pattern = 'user:*';
      const keys = ['user:1', 'user:2'];
      (redisService['redisClient'].keys as jest.Mock).mockResolvedValue(keys);

      const result =
        await redisService.getCacheKeysStartingWithPattern(pattern);

      expect(redisService['redisClient'].keys).toHaveBeenCalledWith(pattern);
      expect(result).toEqual(keys);
    });
  });

  describe('deleteMultipleKeys', () => {
    it('should delete multiple keys using pipeline and return the number of keys processed', async () => {
      const keysToDelete = ['key1', 'key2', 'key3'];

      // Create a mock pipeline object
      const pipelineDelMock = jest.fn().mockReturnThis();
      const execMock = jest
        .fn()
        .mockResolvedValue(keysToDelete.map(() => [null, 1]));
      const pipelineMock = { del: pipelineDelMock, exec: execMock };

      // Make the redisClient.pipeline method return our mock pipeline
      (redisService['redisClient'].pipeline as jest.Mock).mockReturnValue(
        pipelineMock,
      );

      const result =
        await redisService.deleteMultipleCacheKeysList(keysToDelete);

      expect(redisService['redisClient'].pipeline).toHaveBeenCalled();
      keysToDelete.forEach((key) => {
        expect(pipelineDelMock).toHaveBeenCalledWith(key);
      });
      expect(execMock).toHaveBeenCalled();
      expect(result).toEqual(keysToDelete.length);
    });
  });

  describe('checkConnection', () => {
    it('should return true when set and getCacheKey operate correctly', async () => {
      const key = 'testKey';
      const value = 'testValue';
      // Simulate a successful set and get for the test key/value pair.
      (cacheManager.set as jest.Mock).mockResolvedValue(RedisTTL.EVERY_1_HOUR); // set typically returns void
      (cacheManager.get as jest.Mock).mockResolvedValue(value);

      const result = await redisService.checkConnection();

      expect(cacheManager.set).toHaveBeenCalledWith(
        key,
        value,
        RedisTTL.EVERY_1_HOUR * 1000,
      );
      expect(cacheManager.get).toHaveBeenCalledWith(key);
      expect(result).toBe(true);
    });

    it('should throw BadGatewayException when an error occurs', async () => {
      (cacheManager.set as jest.Mock).mockRejectedValue(
        new Error('Redis error'),
      );

      await expect(redisService.checkConnection()).rejects.toThrow(
        BadGatewayException,
      );
    });
  });
});
