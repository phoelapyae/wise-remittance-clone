"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ALLOWED_STATUS_TRANSITIONS = exports.TRANSACTION_STATUS_LABEL = exports.TransactionStatus = void 0;
var TransactionStatus;
(function (TransactionStatus) {
    TransactionStatus[TransactionStatus["DRAFT"] = 0] = "DRAFT";
    TransactionStatus[TransactionStatus["PENDING"] = 1] = "PENDING";
    TransactionStatus[TransactionStatus["PROCESSING"] = 2] = "PROCESSING";
    TransactionStatus[TransactionStatus["RECEIVED"] = 3] = "RECEIVED";
    TransactionStatus[TransactionStatus["FINISHED"] = 4] = "FINISHED";
    TransactionStatus[TransactionStatus["FAILED"] = 5] = "FAILED";
})(TransactionStatus || (exports.TransactionStatus = TransactionStatus = {}));
exports.TRANSACTION_STATUS_LABEL = {
    [TransactionStatus.DRAFT]: 'Draft',
    [TransactionStatus.PENDING]: 'Pending',
    [TransactionStatus.PROCESSING]: 'Processing',
    [TransactionStatus.RECEIVED]: 'Received',
    [TransactionStatus.FINISHED]: 'Finished',
    [TransactionStatus.FAILED]: 'Failed',
};
exports.ALLOWED_STATUS_TRANSITIONS = {
    [TransactionStatus.DRAFT]: [TransactionStatus.PENDING, TransactionStatus.FAILED],
    [TransactionStatus.PENDING]: [TransactionStatus.PROCESSING, TransactionStatus.FAILED],
    [TransactionStatus.PROCESSING]: [TransactionStatus.RECEIVED, TransactionStatus.FAILED],
    [TransactionStatus.RECEIVED]: [TransactionStatus.FINISHED],
    [TransactionStatus.FINISHED]: [],
    [TransactionStatus.FAILED]: [],
};
//# sourceMappingURL=transaction-status.enum.js.map