"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SeedDefaultTransferFees1700000006000 = void 0;
class SeedDefaultTransferFees1700000006000 {
    constructor() {
        this.name = 'SeedDefaultTransferFees1700000006000';
    }
    async up(queryRunner) {
        await queryRunner.query(`
      INSERT INTO "transfer_fees" ("id", "fromCurrencyId", "toCurrencyId", "feePercent", "fixedFeeUsd", "isActive")
      SELECT
        uuid_generate_v4(),
        f.id,
        t.id,
        CASE
          WHEN t.code IN ('VND', 'IDR', 'KRW') THEN 1.00
          WHEN t.code IN ('EUR', 'GBP', 'CHF') THEN 0.50
          ELSE 1.50
        END,
        CASE
          WHEN t.code IN ('EUR', 'GBP') THEN 0.50
          ELSE 0.00
        END,
        true
      FROM currencies f, currencies t
      WHERE f.code = 'USD'
        AND t.code != 'USD'
    `);
        await queryRunner.query(`
      INSERT INTO "transfer_fees" ("id", "fromCurrencyId", "toCurrencyId", "feePercent", "fixedFeeUsd", "isActive")
      SELECT
        uuid_generate_v4(),
        f.id,
        t.id,
        0.75,
        0.00,
        true
      FROM currencies f, currencies t
      WHERE f.code = 'EUR'
        AND t.code IN ('USD', 'GBP', 'CHF', 'SEK', 'NOK')
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`DELETE FROM "transfer_fees"`);
    }
}
exports.SeedDefaultTransferFees1700000006000 = SeedDefaultTransferFees1700000006000;
//# sourceMappingURL=1700000006000-SeedDefaultTransferFees.js.map