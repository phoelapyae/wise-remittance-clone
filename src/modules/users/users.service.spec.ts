import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { UserRole } from './enums/user-role.enum';
import { KycLevel } from './enums/kyc-level.enum';

const mockUser: Partial<User> = {
  id: 'user-001',
  email: 'alice@example.com',
  passwordHash: '$2b$12$hashed',
  role: UserRole.SENDER,
  firstName: 'Alice',
  lastName: 'Smith',
  dateOfBirth: '1992-03-20',
  nationality: 'US',
  address: '456 Main St',
  phoneNumber: '+1-555-0199',
  kycLevel: KycLevel.UNVERIFIED,
  kycApproved: false,
  isActive: true,
};

const mockRepo = {
  findOne: jest.fn(),
  findAndCount: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
};

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useValue: mockRepo },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    jest.clearAllMocks();
  });

  describe('findById', () => {
    it('returns the user when found', async () => {
      mockRepo.findOne.mockResolvedValue(mockUser);
      const result = await service.findById('user-001');
      expect(result).toEqual(mockUser);
      expect(mockRepo.findOne).toHaveBeenCalledWith({ where: { id: 'user-001' } });
    });

    it('throws NotFoundException when user does not exist', async () => {
      mockRepo.findOne.mockResolvedValue(null);
      await expect(service.findById('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('findByEmail', () => {
    it('returns the user when email matches', async () => {
      mockRepo.findOne.mockResolvedValue(mockUser);
      const result = await service.findByEmail('alice@example.com');
      expect(result).toEqual(mockUser);
    });

    it('returns null when email not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);
      const result = await service.findByEmail('nobody@example.com');
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('creates and saves new user when email is unique', async () => {
      mockRepo.findOne.mockResolvedValue(null);
      mockRepo.create.mockReturnValue(mockUser);
      mockRepo.save.mockResolvedValue(mockUser);

      const result = await service.create({ email: 'alice@example.com', passwordHash: 'hash' });

      expect(mockRepo.create).toHaveBeenCalled();
      expect(mockRepo.save).toHaveBeenCalled();
      expect(result).toEqual(mockUser);
    });

    it('throws ConflictException when email already exists', async () => {
      mockRepo.findOne.mockResolvedValue(mockUser);
      await expect(
        service.create({ email: 'alice@example.com', passwordHash: 'hash' }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('update', () => {
    it('merges dto fields and saves user', async () => {
      mockRepo.findOne.mockResolvedValue({ ...mockUser });
      mockRepo.save.mockImplementation((u) => Promise.resolve(u));

      const result = await service.update('user-001', { firstName: 'Alicia', address: 'New Addr' });

      expect(result.firstName).toBe('Alicia');
      expect(result.address).toBe('New Addr');
      expect(mockRepo.save).toHaveBeenCalled();
    });

    it('throws NotFoundException when user not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);
      await expect(service.update('missing', { firstName: 'X' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('save', () => {
    it('delegates directly to repository save', async () => {
      mockRepo.save.mockResolvedValue(mockUser);
      const result = await service.save(mockUser as User);
      expect(result).toEqual(mockUser);
      expect(mockRepo.save).toHaveBeenCalledWith(mockUser);
    });
  });

  describe('findAll', () => {
    it('returns paginated users with total count', async () => {
      mockRepo.findAndCount.mockResolvedValue([[mockUser], 1]);
      const result = await service.findAll(1, 20);
      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('applies correct skip/take for page 2', async () => {
      mockRepo.findAndCount.mockResolvedValue([[], 0]);
      await service.findAll(2, 10);
      expect(mockRepo.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 10, take: 10 }),
      );
    });
  });
});
