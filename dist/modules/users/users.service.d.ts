import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersService {
    private readonly usersRepository;
    constructor(usersRepository: Repository<User>);
    findById(id: string): Promise<User>;
    findByEmail(email: string): Promise<User | null>;
    create(data: Partial<User>): Promise<User>;
    update(id: string, dto: UpdateUserDto): Promise<User>;
    save(user: User): Promise<User>;
    findAll(page?: number, limit?: number): Promise<{
        data: User[];
        total: number;
    }>;
}
