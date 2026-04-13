import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UpdateUserDto } from '../users/dto/update-user.dto';
import { User } from '../users/entities/user.entity';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<{
        user: User;
        accessToken: string;
    }>;
    login(dto: LoginDto): Promise<{
        user: User;
        accessToken: string;
    }>;
    getProfile(user: User): User;
    updateProfile(user: User, dto: UpdateUserDto): Promise<User>;
    changePassword(user: User, dto: ChangePasswordDto): Promise<void>;
}
