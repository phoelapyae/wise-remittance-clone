export declare class CreateTransferDto {
    sendCurrencyCode: string;
    receiveCurrencyCode: string;
    sendAmount: number;
    beneficiaryId: string;
    purposeOfTransfer: string;
    senderNote?: string;
}
