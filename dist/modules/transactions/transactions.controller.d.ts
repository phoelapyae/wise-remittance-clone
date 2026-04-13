import { TransactionsService } from './transactions.service';
import { ListTransactionsDto } from './dto/list-transactions.dto';
import { User } from '../users/entities/user.entity';
export declare class TransactionsController {
    private readonly transactionsService;
    constructor(transactionsService: TransactionsService);
    findAll(user: User, dto: ListTransactionsDto): Promise<{
        data: import("./entities/transaction.entity").Transaction[];
        total: number;
        page: number;
        limit: number;
    }>;
    findByReference(ref: string, user: User): Promise<import("./entities/transaction.entity").Transaction>;
    findOne(id: string, user: User): Promise<import("./entities/transaction.entity").Transaction>;
}
