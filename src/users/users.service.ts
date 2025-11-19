import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Role, User } from './entities/user.entity';
import { MongoError, MongoRepository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { ObjectId } from 'mongodb';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: MongoRepository<User>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const user = this.userRepository.create({
      ...createUserDto,
      password: hashedPassword,
      isActive: true,
      role: Role.CUSTOMER,
    });
    const data = await this.userRepository
      .save(user)
      .catch((error: MongoError) => {
        if (error.code === 11000) {
          throw new HttpException(
            'Duplicate Key Error',
            HttpStatus.BAD_REQUEST,
          );
        } else {
          throw new HttpException('Database Error', HttpStatus.BAD_REQUEST);
        }
      });
    return data;
  }

  async findAll(
    isActive: 'active' | 'inactive' | 'all',
    page: number,
    limit: number,
  ) {
    const filter: Partial<Record<string, any>> = {};
    if (isActive !== "all") {
      filter.isActive = isActive === 'active';
    }

    const users = await this.userRepository.find({
      where: filter,
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      data: users,
      page,
      limit,
    };
  }

  async findOne(_id: ObjectId) {
    return await this.userRepository.findOneBy({ _id: new ObjectId(_id) });
  }

  async findByEmail(email: string) {
    return await this.userRepository.findOneBy({ email });
  }

  async findByMobile(mobile: string) {
    return await this.userRepository.findOneBy({ mobile });
  }

  async updatePassword(_id: ObjectId, hashedPassword: string) {
    return await this.userRepository.findOneAndUpdate(
      { _id: new ObjectId(_id) },
      { $set: { password: hashedPassword } },
    );
  }

  async update(_id: ObjectId, updateUserDto: UpdateUserDto) {
    const userId=new ObjectId(_id)
    const user = await this.userRepository.findOneBy({ _id:userId});
    if (!user)
      throw new HttpException(
        `User with ID ${_id} not found`,
        HttpStatus.NOT_FOUND,
      );
    if (updateUserDto.password) {
      const salt = await bcrypt.genSalt(10);
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, salt);
    }

    return await this.userRepository.save({
      ...updateUserDto,
      _id: userId,
    });
  }

  async remove(id: ObjectId) {
    const updated = await this.userRepository.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { isActive: false, updatedAt: new Date() } },
      { returnDocument: 'after' },
    );

    if (!updated) {
      throw new HttpException(`User with ID ${id} not found`, 404);
    }

    return updated;
  }
}
