import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { KycService } from './kyc.service';
import { SubmitKycDto } from './dto/submit-kyc.dto';
import { RejectKycDto } from './dto/reject-kyc.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../users/enums/user-role.enum';

@Controller('kyc')
@UseGuards(JwtAuthGuard)
export class KycController {
  constructor(private readonly kycService: KycService) {}

  @Get('status')
  getStatus(@CurrentUser() user: User) {
    return this.kycService.getStatus(user.id);
  }

  @Post('submit')
  @HttpCode(HttpStatus.OK)
  submitKyc(@CurrentUser() user: User, @Body() dto: SubmitKycDto) {
    return this.kycService.submitKyc(user.id, dto);
  }

  @Get('users')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  getPendingUsers() {
    return this.kycService.findPendingKycUsers();
  }

  @Put('users/:id/approve')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  approveKyc(@Param('id') id: string) {
    return this.kycService.approveKyc(id);
  }

  @Put('users/:id/reject')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  rejectKyc(@Param('id') id: string, @Body() dto: RejectKycDto) {
    return this.kycService.rejectKyc(id, dto);
  }
}
