import { Controller, Get, UseInterceptors } from '@nestjs/common';
import { UserService } from './user.service';
import { UserRoleInterceptor } from '../common/interceptors/user-role.interceptor';
import { UserRole } from './user.entity';

@Controller('admin/users')
@UseInterceptors(UserRoleInterceptor)
export class AdminController {
    constructor(private readonly userService: UserService) { }

    @Get()
    async findAll() {

        return this.userService.findAll();
    }
}
