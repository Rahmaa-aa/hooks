import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UserRepository } from './user.repository';
import { UserService } from './user.service';
import { UserController } from './users.controller';
import { AdminController } from './admin.controller';
import { ClientController } from './client.controller';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserRepository])],
  controllers: [UserController, AdminController, ClientController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule { }