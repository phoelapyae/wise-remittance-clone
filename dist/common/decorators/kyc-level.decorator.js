"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequiredKycLevel = exports.KYC_LEVEL_KEY = void 0;
const common_1 = require("@nestjs/common");
exports.KYC_LEVEL_KEY = 'kycLevel';
const RequiredKycLevel = (level) => (0, common_1.SetMetadata)(exports.KYC_LEVEL_KEY, level);
exports.RequiredKycLevel = RequiredKycLevel;
//# sourceMappingURL=kyc-level.decorator.js.map