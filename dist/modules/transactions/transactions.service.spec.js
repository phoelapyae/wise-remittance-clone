"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const typeorm_1 = require("@nestjs/typeorm");
const common_1 = require("@nestjs/common");
const transactions_service_1 = require("./transactions.service");
const transaction_entity_1 = require("./entities/transaction.entity");
const transaction_status_enum_1 = require("./enums/transaction-status.enum");
const mockTransaction = {
    id: 'tx-001',
    referenceCode: 'WR-ABC123-XYZ',
    senderId: 'user-001',
    beneficiaryId: 'ben-001',
    sendAmount: 500,
    sendAmountUsd: 500,
    receiveAmount: 12228975,
    feeAmount: 7.5,
    exchangeRate: 24837,
    status: transaction_status_enum_1.TransactionStatus.PENDING,
    purposeOfTransfer: 'Family support',
};
const mockQb = {
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn(),
    getRawOne: jest.fn(),
    getCount: jest.fn(),
};
const mockRepo = {
    findOne: jest.fn(),
    save: jest.fn(),
    createQueryBuilder: jest.fn(() => mockQb),
};
describe('TransactionsService', () => {
    let service;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                transactions_service_1.TransactionsService,
                { provide: (0, typeorm_1.getRepositoryToken)(transaction_entity_1.Transaction), useValue: mockRepo },
            ],
        }).compile();
        service = module.get(transactions_service_1.TransactionsService);
        jest.clearAllMocks();
        mockRepo.createQueryBuilder.mockReturnValue(mockQb);
        Object.values(mockQb).forEach((fn) => {
            if (typeof fn === 'function')
                fn.mockReturnThis?.();
        });
        mockQb.leftJoinAndSelect.mockReturnThis();
        mockQb.where.mockReturnThis();
        mockQb.andWhere.mockReturnThis();
        mockQb.orderBy.mockReturnThis();
        mockQb.skip.mockReturnThis();
        mockQb.take.mockReturnThis();
        mockQb.select.mockReturnThis();
    });
    describe('findAllBySender', () => {
        it('returns paginated transactions for sender', async () => {
            mockQb.getManyAndCount.mockResolvedValue([[mockTransaction], 1]);
            const result = await service.findAllBySender('user-001', { page: 1, limit: 20 });
            expect(result.data).toHaveLength(1);
            expect(result.total).toBe(1);
            expect(result.page).toBe(1);
            expect(result.limit).toBe(20);
        });
        it('filters by status when provided', async () => {
            mockQb.getManyAndCount.mockResolvedValue([[mockTransaction], 1]);
            await service.findAllBySender('user-001', {
                page: 1,
                limit: 20,
                status: transaction_status_enum_1.TransactionStatus.PENDING,
            });
            expect(mockQb.andWhere).toHaveBeenCalledWith('t.status = :status', {
                status: transaction_status_enum_1.TransactionStatus.PENDING,
            });
        });
        it('returns empty when sender has no transactions', async () => {
            mockQb.getManyAndCount.mockResolvedValue([[], 0]);
            const result = await service.findAllBySender('user-999', { page: 1, limit: 20 });
            expect(result.data).toEqual([]);
            expect(result.total).toBe(0);
        });
    });
    describe('findOneById', () => {
        it('returns transaction when id and senderId match', async () => {
            mockRepo.findOne.mockResolvedValue(mockTransaction);
            const result = await service.findOneById('tx-001', 'user-001');
            expect(result).toEqual(mockTransaction);
            expect(mockRepo.findOne).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'tx-001', senderId: 'user-001' } }));
        });
        it('throws NotFoundException when transaction not found', async () => {
            mockRepo.findOne.mockResolvedValue(null);
            await expect(service.findOneById('missing', 'user-001')).rejects.toThrow(common_1.NotFoundException);
        });
        it('throws NotFoundException when senderId does not match', async () => {
            mockRepo.findOne.mockResolvedValue(null);
            await expect(service.findOneById('tx-001', 'other-user')).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('findByReference', () => {
        it('returns transaction matching reference code and sender', async () => {
            mockRepo.findOne.mockResolvedValue(mockTransaction);
            const result = await service.findByReference('WR-ABC123-XYZ', 'user-001');
            expect(result.referenceCode).toBe('WR-ABC123-XYZ');
        });
        it('throws NotFoundException for unknown reference', async () => {
            mockRepo.findOne.mockResolvedValue(null);
            await expect(service.findByReference('WR-FAKE', 'user-001')).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('findByIdForAdmin', () => {
        it('returns transaction with sender relation for admin', async () => {
            mockRepo.findOne.mockResolvedValue({ ...mockTransaction, sender: { id: 'user-001' } });
            const result = await service.findByIdForAdmin('tx-001');
            expect(result.sender).toBeDefined();
        });
        it('throws NotFoundException when transaction not found', async () => {
            mockRepo.findOne.mockResolvedValue(null);
            await expect(service.findByIdForAdmin('missing')).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('getSumFinishedUsdLast48h', () => {
        it('returns parsed float of the raw sum', async () => {
            mockQb.getRawOne.mockResolvedValue({ total: '5500.00' });
            const result = await service.getSumFinishedUsdLast48h('user-001');
            expect(result).toBe(5500);
        });
        it('returns 0 when no finished transactions', async () => {
            mockQb.getRawOne.mockResolvedValue({ total: '0' });
            const result = await service.getSumFinishedUsdLast48h('user-001');
            expect(result).toBe(0);
        });
    });
    describe('hasFinishedSingleOver10k', () => {
        it('returns true when a single transaction > $10,000 exists', async () => {
            mockQb.getCount.mockResolvedValue(1);
            const result = await service.hasFinishedSingleOver10k('user-001');
            expect(result).toBe(true);
        });
        it('returns false when no such transaction exists', async () => {
            mockQb.getCount.mockResolvedValue(0);
            const result = await service.hasFinishedSingleOver10k('user-001');
            expect(result).toBe(false);
        });
    });
});
//# sourceMappingURL=transactions.service.spec.js.map