import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { KYC_LEVEL_KEY } from '../decorators/kyc-level.decorator';
import { KycLevel } from '../../modules/users/enums/kyc-level.enum';

@Injectable()
export class KycGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredLevel = this.reflector.getAllAndOverride<KycLevel>(
      KYC_LEVEL_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (requiredLevel === undefined) return true;

    const { user } = context.switchToHttp().getRequest();

    if (!user?.kycApproved) {
      throw new ForbiddenException('KYC not approved. Please complete your verification.');
    }

    if (user.kycLevel < requiredLevel) {
      throw new ForbiddenException(
        `KYC Level ${requiredLevel} required. Your current level: ${user.kycLevel}`,
      );
    }

    return true;
  }
}
