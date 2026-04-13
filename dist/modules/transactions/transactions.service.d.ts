import { Repository } from 'typeorm';
import { Transaction } from './entities/transaction.entity';
import { ListTransactionsDto } from './dto/list-transactions.dto';
export declare class TransactionsService {
    private readonly transactionsRepository;
    constructor(transactionsRepository: Repository<Transaction>);
    findAllBySender(senderId: string, dto: ListTransactionsDto): Promise<{
        data: Transaction[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOneById(id: string, senderId: string): Promise<Transaction>;
    findByReference(referenceCode: string, senderId: string): Promise<Transaction>;
    findByIdForAdmin(id: string): Promise<Transaction>;
    findAllForAdmin(dto: ListTransactionsDto): Promise<{
        data: Transaction[];
        total: number;
        page: number;
        limit: number;
    }>;
    save(transaction: Transaction): Promise<Transaction>;
    getSumFinishedUsdLast48h(senderId: string): Promise<number>;
    hasFinishedSingleOver10k(senderId: string): Promise<boolean>;
}
