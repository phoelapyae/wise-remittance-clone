import { TransfersService } from './transfers.service';
import { CreateTransferDto } from './dto/create-transfer.dto';
import { CalculateQuoteDto } from './dto/calculate-quote.dto';
import { User } from '../users/entities/user.entity';
export declare class TransfersController {
    private readonly transfersService;
    constructor(transfersService: TransfersService);
    calculateQuote(dto: CalculateQuoteDto): Promise<import("./transfers.service").QuoteResult>;
    createTransfer(user: User, dto: CreateTransferDto): Promise<import("../transactions/entities/transaction.entity").Transaction>;
    getDetail(id: string, user: User): Promise<import("../transactions/entities/transaction.entity").Transaction>;
    confirm(id: string, user: User): Promise<import("../transactions/entities/transaction.entity").Transaction>;
    cancel(id: string, user: User): Promise<import("../transactions/entities/transaction.entity").Transaction>;
}
