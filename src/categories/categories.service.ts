import {
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Category } from './entities/category.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { MongoError, MongoRepository } from 'typeorm';
import { ObjectId } from 'mongodb';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: MongoRepository<Category>,
  ) {}
  async create(createCategoryDto: CreateCategoryDto) {
    const category = this.categoryRepository.create({
      ...createCategoryDto,
      isActive: true,
    });
    const data = await this.categoryRepository
      .save(category)
      .catch((error: MongoError) => {
        if (error.code === 11000) {
          throw new HttpException('Duplicate Key Error',HttpStatus.BAD_REQUEST);
        } else {
          throw new HttpException('Database Error',HttpStatus.BAD_REQUEST);
        }
      });

    return data;
  }

  async findAll() {
    return await this.categoryRepository.find();
  }

  async findOne(_id: ObjectId) {
    return await this.categoryRepository.findOneBy({ _id: new ObjectId(_id) });
  }

  async update(_id: ObjectId, updateCategoryDto: UpdateCategoryDto) {
    const categoryId = new ObjectId(_id);
    const product = await this.categoryRepository.findOneBy({ _id: categoryId });
    if (!product) {
      throw new HttpException('Category not found',HttpStatus.NOT_FOUND);
    }
    const updatedProduct = {
      ...updateCategoryDto,
      _id: categoryId,
    };
    return await this.categoryRepository.save(updatedProduct);
  }

  async remove(_id: ObjectId ) {
    const updated = await this.categoryRepository.findOneAndUpdate(
      { _id: new ObjectId(_id) },
      { $set: { isActive: false} },
      { returnDocument: 'after' },
    );

    if (!updated) {
      throw new HttpException('Category not found',HttpStatus.NOT_FOUND);
    }
    return updated;
  }
  
}
