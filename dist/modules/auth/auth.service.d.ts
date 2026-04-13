import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UpdateUserDto } from '../users/dto/update-user.dto';
import { User } from '../users/entities/user.entity';
export declare class AuthService {
    private readonly usersService;
    private readonly jwtService;
    constructor(usersService: UsersService, jwtService: JwtService);
    register(dto: RegisterDto): Promise<{
        user: User;
        accessToken: string;
    }>;
    login(dto: LoginDto): Promise<{
        user: User;
        accessToken: string;
    }>;
    changePassword(user: User, dto: ChangePasswordDto): Promise<void>;
    updateProfile(user: User, dto: UpdateUserDto): Promise<User>;
    private signToken;
}
