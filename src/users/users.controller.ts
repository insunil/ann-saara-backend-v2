import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Roles } from 'src/decorators/role.decorator';
import { Role } from './entities/user.entity';
import { ObjectId } from 'typeorm';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createUserDto: CreateUserDto) {
    const data = await this.usersService.create(createUserDto);
    return {
      message: 'User created successfully',
      data: data,
    };
  }

  @Get()
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  async findAll(
    @Query('isActive') isActive: 'active' | 'inactive' | 'all' = 'all',
    @Query('limit') limit = '25',
    @Query('page') page = '1',
  ) {
    const result = await this.usersService.findAll(isActive, +page, +limit);
    return {
      message: 'Users fetched successfully',
      ...result,
    };
  }

  @Roles(Role.ADMIN, Role.CUSTOMER)
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: ObjectId) {
    const data = await this.usersService.findOne(id);
    return {
      message: 'User fetched successfully',
      data: data,
    };
  }

  @Roles(Role.CUSTOMER)
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: ObjectId,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    const data = await this.usersService.update(id, updateUserDto);
    return {
      message: 'User updated successfully',
      data,
    };
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id') id: ObjectId) {
    const data = await this.usersService.remove(id);
    return {
      message: 'User deleted successfully',
      data,
    };
  }
}
