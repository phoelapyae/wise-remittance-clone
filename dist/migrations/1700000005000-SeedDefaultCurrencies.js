"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SeedDefaultCurrencies1700000005000 = void 0;
class SeedDefaultCurrencies1700000005000 {
    constructor() {
        this.name = 'SeedDefaultCurrencies1700000005000';
    }
    async up(queryRunner) {
        await queryRunner.query(`
      INSERT INTO "currencies" ("id", "code", "name", "symbol", "rateToUsd", "isActive")
      VALUES
        (uuid_generate_v4(), 'USD', 'US Dollar',          '$',  1.000000, true),
        (uuid_generate_v4(), 'EUR', 'Euro',                '€',  0.921000, true),
        (uuid_generate_v4(), 'GBP', 'British Pound',       '£',  0.787000, true),
        (uuid_generate_v4(), 'JPY', 'Japanese Yen',        '¥',  149.500000, true),
        (uuid_generate_v4(), 'AUD', 'Australian Dollar',   'A$', 1.530000, true),
        (uuid_generate_v4(), 'CAD', 'Canadian Dollar',     'C$', 1.360000, true),
        (uuid_generate_v4(), 'CHF', 'Swiss Franc',         'Fr', 0.898000, true),
        (uuid_generate_v4(), 'CNY', 'Chinese Yuan',        '¥',  7.240000, true),
        (uuid_generate_v4(), 'HKD', 'Hong Kong Dollar',    'HK$',7.820000, true),
        (uuid_generate_v4(), 'SGD', 'Singapore Dollar',    'S$', 1.340000, true),
        (uuid_generate_v4(), 'THB', 'Thai Baht',           '฿',  35.500000, true),
        (uuid_generate_v4(), 'VND', 'Vietnamese Dong',     '₫',  24837.000000, true),
        (uuid_generate_v4(), 'KRW', 'South Korean Won',    '₩',  1325.000000, true),
        (uuid_generate_v4(), 'INR', 'Indian Rupee',        '₹',  83.200000, true),
        (uuid_generate_v4(), 'MYR', 'Malaysian Ringgit',   'RM', 4.720000, true),
        (uuid_generate_v4(), 'PHP', 'Philippine Peso',     '₱',  56.200000, true),
        (uuid_generate_v4(), 'IDR', 'Indonesian Rupiah',   'Rp', 15600.000000, true),
        (uuid_generate_v4(), 'NZD', 'New Zealand Dollar',  'NZ$',1.640000, true),
        (uuid_generate_v4(), 'SEK', 'Swedish Krona',       'kr', 10.520000, true),
        (uuid_generate_v4(), 'NOK', 'Norwegian Krone',     'kr', 10.710000, true)
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`DELETE FROM "currencies"`);
    }
}
exports.SeedDefaultCurrencies1700000005000 = SeedDefaultCurrencies1700000005000;
//# sourceMappingURL=1700000005000-SeedDefaultCurrencies.js.map