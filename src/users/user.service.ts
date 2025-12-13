import { Injectable, NotFoundException, UnauthorizedException, Logger, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ObjectId } from 'mongodb';
import { User, UserRole } from './user.entity';
import { UserRepository } from './user.repository';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { MongoRepository } from 'typeorm';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: MongoRepository<User>
  ) { }

  // --- Basic Operations ---

  async create(createUserDto: CreateUserDto): Promise<User> {
    // 1. Add user with duplicate email check
    const exists = await this.userRepository.findOneBy({ email: createUserDto.email });
    if (exists) {
      throw new BadRequestException('Email already exists');
    }
    const user = this.userRepository.create({
      ...createUserDto,
      role: UserRole.CLIENT, // Default role
      active: false,
    });
    await this.userRepository.save(user);
    Logger.log(`User created: ${user.email}`, 'UserService');
    return user;
  }

  async findAll(): Promise<User[]> {
    return this.userRepository.find();
  }

  async findOneById(id: string): Promise<User> {
    try {
      const user = await this.userRepository.findOneBy({ _id: new ObjectId(id) });
      if (!user) throw new NotFoundException('User not found');
      return user;
    } catch (e) {
      throw new NotFoundException('Invalid ID or User not found');
    }
  }

  async findOneByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findOneBy({ email });
    if (!user)
      throw new NotFoundException('User not found');
    return user;
  }

  async findActive(): Promise<User[]> {
    return this.userRepository.findBy({ active: true });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    // 2. Update with logging (Already implemented via Subscribers ideally, but explicit logging here too)
    await this.userRepository.update(id, updateUserDto);
    const user = await this.findOneById(id);
    Logger.log(`User updated: ${user.email}`, 'UserService');
    return user;
  }

  async remove(id: string): Promise<void> {
    try {
      await this.userRepository.delete(new ObjectId(id));
      Logger.log(`User removed: ${id}`, 'UserService');
    } catch (e) {
      Logger.error(`Failed to remove user ${id}: ${e.message}`, 'UserService');
    }
  }

  async activateUser(email: string, password: string): Promise<User> {
    const user = await this.findOneByEmail(email);
    if (user.password !== password) {
      throw new UnauthorizedException('Invalid password');
    }
    user.active = true;
    await this.userRepository.save(user);
    Logger.log(`User activated: ${user.email}`, 'UserService');
    return user;
  }

  // --- Advanced Queries & Features ---

  // 1. Get users excluding sensitive fields
  async getUsersExcludingSensitive(): Promise<Partial<User>[]> {
    const users = await this.userRepository.find();
    return users.map(u => ({
      id: u.id,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt
    }));
  }

  // --- Advanced Queries & Features ---



  // 2. Users not updated > 6 months
  async getInactiveUsers(): Promise<User[]> {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    return this.userRepository.find({
      where: {
        updatedAt: { $lt: sixMonthsAgo } as any
      }
    });
  }

  // 3. Users by email domain
  async getUsersByDomain(domain: string): Promise<User[]> {
    return this.userRepository.find({
      where: {
        email: { $regex: `@${domain}$`, $options: 'i' } as any
      }
    });
  }

  // 4. Users created last 7 days
  async getRecentUsers(): Promise<User[]> {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return this.userRepository.find({
      where: {
        createdAt: { $gt: sevenDaysAgo } as any
      }
    });
  }

  // 5. Count users per role
  async countUsersByRole(): Promise<any[]> {
    return this.userRepository.aggregate([
      { $group: { _id: "$role", count: { $sum: 1 } } }
    ]).toArray();
  }

  // 6. Users between dates
  async getUsersBetweenDates(date1: Date, date2: Date): Promise<User[]> {
    return this.userRepository.find({
      where: {
        createdAt: { $gte: date1, $lte: date2 } as any
      }
    });
  }

  // 7. Most recent users (Sorted by createdAt desc)
  async getMostRecentUsers(limit: number = 10): Promise<User[]> {
    return this.userRepository.find({
      order: { createdAt: 'DESC' },
      take: limit
    });
  }

  // 8. Average days between creation and update
  async getAverageDaysBetweenCreationAndUpdate(): Promise<any> {
    return this.userRepository.aggregate([
      {
        $project: {
          diffInOut: { $subtract: ["$updatedAt", "$createdAt"] }
        }
      },
      {
        $group: {
          _id: null,
          averageDifference: { $avg: "$diffInOut" }
        }
      },
      {
        $project: {
          averageDays: { $divide: ["$averageDifference", 1000 * 60 * 60 * 24] }
        }
      }
    ]).toArray();
  }

  // --- Pagination & Sorting ---

  // 1. Pagination
  async getUsersPaginated(page: number, limit: number): Promise<{ data: User[], count: number }> {
    const [data, count] = await this.userRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, count };
  }

  // 2. Sort by createdAt desc (Already covered by getMostRecentUsers, but generic here)
  async getUsersSortedByCreation(): Promise<User[]> {
    return this.userRepository.find({
      order: { createdAt: 'DESC' }
    });
  }

  // 3. Multi-criteria sort (Role then CreatedAt)
  async getUsersSortedByRoleAndDate(): Promise<User[]> {
    return this.userRepository.find({
      order: {
        role: 'ASC',
        createdAt: 'DESC'
      }
    });
  }

  // --- Data Manipulation ---

  // 3. Deactivate users inactive > 1 year
  async deactivateOldUsers(): Promise<void> {
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    // Bulk update not directly supported in Repo simple API, use updateMany
    await this.userRepository.updateMany(
      { updatedAt: { $lt: oneYearAgo } },
      { $set: { active: false } }
    );
    Logger.log('Old users deactivated', 'UserService');
  }

  // 4. Bulk update role by domain
  async bulkUpdateRoleByDomain(domain: string, newRole: string): Promise<void> {
    await this.userRepository.updateMany(
      { email: { $regex: `@${domain}$`, $options: 'i' } },
      { $set: { role: newRole } }
    );
    Logger.log(`Bulk updated role to ${newRole} for domain ${domain}`, 'UserService');
  }
}