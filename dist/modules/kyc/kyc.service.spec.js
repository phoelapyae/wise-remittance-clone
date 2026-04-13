"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const typeorm_1 = require("@nestjs/typeorm");
const common_1 = require("@nestjs/common");
const kyc_service_1 = require("./kyc.service");
const user_entity_1 = require("../users/entities/user.entity");
const kyc_level_enum_1 = require("../users/enums/kyc-level.enum");
const user_role_enum_1 = require("../users/enums/user-role.enum");
const mockUser = {
    id: 'user-001',
    email: 'test@example.com',
    role: user_role_enum_1.UserRole.SENDER,
    kycLevel: kyc_level_enum_1.KycLevel.UNVERIFIED,
    kycApproved: false,
    kycRejectionReason: null,
    idDocumentType: null,
    idDocumentNumber: null,
};
const mockUsersRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
    createQueryBuilder: jest.fn(),
};
describe('KycService', () => {
    let service;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                kyc_service_1.KycService,
                { provide: (0, typeorm_1.getRepositoryToken)(user_entity_1.User), useValue: mockUsersRepository },
            ],
        }).compile();
        service = module.get(kyc_service_1.KycService);
        jest.clearAllMocks();
    });
    describe('submitKyc', () => {
        it('saves document info for unverified user', async () => {
            mockUsersRepository.findOne.mockResolvedValue({ ...mockUser });
            mockUsersRepository.save.mockImplementation((u) => Promise.resolve(u));
            const result = await service.submitKyc('user-001', {
                idDocumentType: 'PASSPORT',
                idDocumentNumber: 'A12345678',
            });
            expect(result.idDocumentType).toBe('PASSPORT');
            expect(result.idDocumentNumber).toBe('A12345678');
            expect(result.kycRejectionReason).toBeNull();
        });
        it('throws BadRequestException when KYC already approved', async () => {
            mockUsersRepository.findOne.mockResolvedValue({ ...mockUser, kycApproved: true });
            await expect(service.submitKyc('user-001', { idDocumentType: 'PASSPORT', idDocumentNumber: 'X' })).rejects.toThrow(common_1.BadRequestException);
        });
    });
    describe('approveKyc', () => {
        it('sets kycApproved=true and kycLevel=LEVEL_1', async () => {
            mockUsersRepository.findOne.mockResolvedValue({ ...mockUser });
            mockUsersRepository.save.mockImplementation((u) => Promise.resolve(u));
            const result = await service.approveKyc('user-001');
            expect(result.kycApproved).toBe(true);
            expect(result.kycLevel).toBe(kyc_level_enum_1.KycLevel.LEVEL_1);
        });
        it('throws BadRequestException when already approved', async () => {
            mockUsersRepository.findOne.mockResolvedValue({ ...mockUser, kycApproved: true });
            await expect(service.approveKyc('user-001')).rejects.toThrow(common_1.BadRequestException);
        });
        it('throws NotFoundException for unknown user', async () => {
            mockUsersRepository.findOne.mockResolvedValue(null);
            await expect(service.approveKyc('unknown')).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('rejectKyc', () => {
        it('sets rejection reason and keeps kycApproved=false', async () => {
            mockUsersRepository.findOne.mockResolvedValue({ ...mockUser });
            mockUsersRepository.save.mockImplementation((u) => Promise.resolve(u));
            const result = await service.rejectKyc('user-001', { reason: 'Document unclear' });
            expect(result.kycApproved).toBe(false);
            expect(result.kycRejectionReason).toBe('Document unclear');
        });
    });
});
//# sourceMappingURL=kyc.service.spec.js.map