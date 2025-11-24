import { Injectable, NotFoundException, UnauthorizedException, Logger, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ObjectId } from 'mongodb';
import { User } from './user.entity';
import { UserRepository } from './user.repository';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

/*@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: UserRepository
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.userRepository.create({
      ...createUserDto,
      active: false,
    });
    await this.userRepository.save(user);
    Logger.log(`User created: ${user.email}`);
    return user;
  }

  async findAll(): Promise<User[]> {
    return this.userRepository.find();
  }

  async findOneById(id: string): Promise<User> {
    // Convert id from string to number (MySQL uses numeric IDs)
    const user = await this.userRepository.findOne({ where: { id: Number(id) } });
    if (!user)
      throw new NotFoundException('User not found');
    return user;
  }

  async findOneByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user)
      throw new NotFoundException('User not found');
    return user;
  }

  async findActive(): Promise<User[]> {
    return this.userRepository.find({ where: { active: true } });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    // Convert id from string to number
    await this.userRepository.update(Number(id), updateUserDto);
    const user = await this.findOneById(id);
    Logger.log(`User updated: ${user.email}`);
    return user;
  }

  async remove(id: string): Promise<void> {
    // Convert id from string to number
    await this.userRepository.delete(Number(id));
    Logger.log(`User removed: ${id}`);
  }

  async activateUser(email: string, password: string): Promise<User> {
    const user = await this.findOneByEmail(email);
    if (user.password !== password) {
      throw new UnauthorizedException('Invalid password');
    }
    user.active = true;
    await this.userRepository.save(user);
    Logger.log(`User activated: ${user.email}`);
    return user;
  }
}*/

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: UserRepository
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.userRepository.create({
      ...createUserDto,
      active: false,
    });
    await this.userRepository.save(user);
    Logger.log(`User created: ${user.email}`);
    return user;
  }

  async findAll(): Promise<User[]> {
    return this.userRepository.find();
  }

 async findOneById(id: string): Promise<User> {
  // Find by MongoDB's _id
  const user = await this.userRepository.findOneBy({ id: new ObjectId(id) });
 
  if (!user) throw new NotFoundException('User not found');
  return user;
}

  async findOneByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user)
      throw new NotFoundException('User not found');
    return user;
  }

  async findActive(): Promise<User[]> {
    return this.userRepository.find({ where: { active: true } });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    await this.userRepository.update(id, updateUserDto);
    const user = await this.findOneById(id);
    Logger.log(`User updated: ${user.email}`);
    return user;
  }

  async remove(id: string): Promise<void> {
    await this.userRepository.delete(id);
    Logger.log(`User removed: ${id}`);
  }

  async activateUser(email: string, password: string): Promise<User> {
    const user = await this.findOneByEmail(email);
    if (user.password !== password) {
      throw new UnauthorizedException('Invalid password');
    }
    user.active = true;
    await this.userRepository.save(user);
    Logger.log(`User activated: ${user.email}`);
    return user;
  }
}