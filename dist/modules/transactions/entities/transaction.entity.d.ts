import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { Beneficiary } from '../../beneficiaries/entities/beneficiary.entity';
import { Currency } from '../../currencies/entities/currency.entity';
import { TransactionStatus } from '../enums/transaction-status.enum';
export declare class Transaction extends BaseEntity {
    referenceCode: string;
    sender: User;
    senderId: string;
    beneficiary: Beneficiary;
    beneficiaryId: string;
    sendCurrency: Currency;
    sendCurrencyId: string;
    receiveCurrency: Currency;
    receiveCurrencyId: string;
    sendAmount: number;
    sendAmountUsd: number;
    receiveAmount: number;
    feeAmount: number;
    exchangeRate: number;
    status: TransactionStatus;
    purposeOfTransfer: string;
    senderNote: string;
    failureReason: string;
}
