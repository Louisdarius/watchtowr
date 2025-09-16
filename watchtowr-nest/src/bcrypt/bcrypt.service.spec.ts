import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { BcryptService } from './bcrypt.service';

describe('BcryptService', () => {
  let bcryptService: BcryptService;
  const mockPassword = 'testpassword';
  const mockHashedPassword = bcrypt.hashSync(
    mockPassword,
    bcrypt.genSaltSync(),
  );

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BcryptService],
    }).compile();

    bcryptService = module.get<BcryptService>(BcryptService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(bcryptService).toBeDefined();
  });

  describe('hashPassword', () => {
    it('should return a string', () => {
      const hashedPassword = bcryptService.hashPassword(mockPassword);
      expect(typeof hashedPassword).toBe('string');
    });
  });

  describe('comparePasswords', () => {
    it('should return true when the passwords match', () => {
      const result = bcryptService.comparePasswords(
        mockPassword,
        mockHashedPassword,
      );
      expect(result).toBe(true);
    });

    it('should return false when the passwords do not match', () => {
      const result = bcryptService.comparePasswords(
        'wrongpassword',
        mockHashedPassword,
      );
      expect(result).toBe(false);
    });
  });
  afterAll(() => {
    jest.restoreAllMocks();
  });
});
