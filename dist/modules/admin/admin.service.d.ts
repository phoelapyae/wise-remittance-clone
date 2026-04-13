import { TransfersService } from '../transfers/transfers.service';
import { TransactionsService } from '../transactions/transactions.service';
import { CurrenciesService } from '../currencies/currencies.service';
import { UsersService } from '../users/users.service';
import { UpdateTransactionStatusDto } from './dto/update-transaction-status.dto';
import { UpdateTransferFeeDto } from './dto/update-transfer-fee.dto';
import { CreateTransferFeeDto } from '../currencies/dto/create-transfer-fee.dto';
import { ListTransactionsDto } from '../transactions/dto/list-transactions.dto';
export declare class AdminService {
    private readonly transfersService;
    private readonly transactionsService;
    private readonly currenciesService;
    private readonly usersService;
    constructor(transfersService: TransfersService, transactionsService: TransactionsService, currenciesService: CurrenciesService, usersService: UsersService);
    getAllTransactions(dto: ListTransactionsDto): Promise<{
        data: import("../transactions/entities/transaction.entity").Transaction[];
        total: number;
        page: number;
        limit: number;
    }>;
    getTransaction(id: string): Promise<import("../transactions/entities/transaction.entity").Transaction>;
    updateTransactionStatus(id: string, dto: UpdateTransactionStatusDto): Promise<import("../transactions/entities/transaction.entity").Transaction>;
    getAllFees(): Promise<import("../currencies/entities/transfer-fee.entity").TransferFee[]>;
    createFee(dto: CreateTransferFeeDto): Promise<import("../currencies/entities/transfer-fee.entity").TransferFee>;
    updateFee(id: string, dto: UpdateTransferFeeDto): Promise<import("../currencies/entities/transfer-fee.entity").TransferFee>;
    getAllUsers(page: number, limit: number): Promise<{
        data: import("../users/entities/user.entity").User[];
        total: number;
    }>;
}
