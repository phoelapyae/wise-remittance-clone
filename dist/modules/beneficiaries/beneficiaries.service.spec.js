"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const typeorm_1 = require("@nestjs/typeorm");
const common_1 = require("@nestjs/common");
const beneficiaries_service_1 = require("./beneficiaries.service");
const beneficiary_entity_1 = require("./entities/beneficiary.entity");
const mockBeneficiary = {
    id: 'ben-001',
    userId: 'user-001',
    fullName: 'Bob Johnson',
    country: 'VN',
    bankName: 'Vietcombank',
    accountNumber: '0071001234567',
    swiftCode: 'BFTVVNVX',
    isActive: true,
};
const mockRepo = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
};
describe('BeneficiariesService', () => {
    let service;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                beneficiaries_service_1.BeneficiariesService,
                { provide: (0, typeorm_1.getRepositoryToken)(beneficiary_entity_1.Beneficiary), useValue: mockRepo },
            ],
        }).compile();
        service = module.get(beneficiaries_service_1.BeneficiariesService);
        jest.clearAllMocks();
    });
    describe('create', () => {
        it('creates and saves a beneficiary for the given user', async () => {
            mockRepo.create.mockReturnValue(mockBeneficiary);
            mockRepo.save.mockResolvedValue(mockBeneficiary);
            const result = await service.create('user-001', {
                fullName: 'Bob Johnson',
                country: 'VN',
                bankName: 'Vietcombank',
                accountNumber: '0071001234567',
            });
            expect(mockRepo.create).toHaveBeenCalledWith(expect.objectContaining({ userId: 'user-001', fullName: 'Bob Johnson' }));
            expect(result).toEqual(mockBeneficiary);
        });
    });
    describe('findAllByUser', () => {
        it('returns active beneficiaries for user', async () => {
            mockRepo.find.mockResolvedValue([mockBeneficiary]);
            const result = await service.findAllByUser('user-001');
            expect(result).toHaveLength(1);
            expect(mockRepo.find).toHaveBeenCalledWith(expect.objectContaining({ where: { userId: 'user-001', isActive: true } }));
        });
        it('returns empty array when user has no beneficiaries', async () => {
            mockRepo.find.mockResolvedValue([]);
            const result = await service.findAllByUser('user-999');
            expect(result).toEqual([]);
        });
    });
    describe('findOne', () => {
        it('returns beneficiary when owner matches', async () => {
            mockRepo.findOne.mockResolvedValue(mockBeneficiary);
            const result = await service.findOne('ben-001', 'user-001');
            expect(result).toEqual(mockBeneficiary);
        });
        it('throws NotFoundException when beneficiary does not exist', async () => {
            mockRepo.findOne.mockResolvedValue(null);
            await expect(service.findOne('missing', 'user-001')).rejects.toThrow(common_1.NotFoundException);
        });
        it('throws ForbiddenException when userId does not match', async () => {
            mockRepo.findOne.mockResolvedValue({ ...mockBeneficiary, userId: 'user-001' });
            await expect(service.findOne('ben-001', 'user-999')).rejects.toThrow(common_1.ForbiddenException);
        });
    });
    describe('update', () => {
        it('merges changes and saves', async () => {
            mockRepo.findOne.mockResolvedValue({ ...mockBeneficiary });
            mockRepo.save.mockImplementation((b) => Promise.resolve(b));
            const result = await service.update('ben-001', 'user-001', { fullName: 'Robert Johnson' });
            expect(result.fullName).toBe('Robert Johnson');
            expect(mockRepo.save).toHaveBeenCalled();
        });
        it('throws ForbiddenException when updating another user\'s beneficiary', async () => {
            mockRepo.findOne.mockResolvedValue({ ...mockBeneficiary, userId: 'user-001' });
            await expect(service.update('ben-001', 'user-999', { fullName: 'Hacker' })).rejects.toThrow(common_1.ForbiddenException);
        });
    });
    describe('remove', () => {
        it('soft-deletes by setting isActive=false', async () => {
            const ben = { ...mockBeneficiary };
            mockRepo.findOne.mockResolvedValue(ben);
            mockRepo.save.mockImplementation((b) => Promise.resolve(b));
            await service.remove('ben-001', 'user-001');
            expect(ben.isActive).toBe(false);
            expect(mockRepo.save).toHaveBeenCalledWith(expect.objectContaining({ isActive: false }));
        });
        it('throws NotFoundException when beneficiary not found', async () => {
            mockRepo.findOne.mockResolvedValue(null);
            await expect(service.remove('missing', 'user-001')).rejects.toThrow(common_1.NotFoundException);
        });
    });
});
//# sourceMappingURL=beneficiaries.service.spec.js.map