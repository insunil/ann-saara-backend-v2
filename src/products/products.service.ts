import { forwardRef, HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { MongoError, MongoRepository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { CommonService } from 'src/services/common/common.service';
import { ObjectId } from 'mongodb';
@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: MongoRepository<Product>,
    private readonly commonService: CommonService,
  ) {}
  async create(createProductDto: CreateProductDto) {
    const variants = createProductDto.variants.map((variant) => ({
      ...variant,
      id: new ObjectId(),
    }));
    let tempProductCode = this.commonService.generateProductCode();
    const product = this.productRepository.create({
      ...createProductDto,
      variants: variants,
      productCode: tempProductCode,
      slug: this.commonService.generateSlug(
        createProductDto.name + tempProductCode,
      ),
      isActive: true,
    });
    const data = await this.productRepository
      .save(product)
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
    category: string,
    name: string,
    productCode: string,
    isActive: string,
    minPrice: number,
    maxPrice: number,
    page: number,
    limit: number,
  ) {
    const skip = (page - 1) * limit;

    const filter: Partial<Record<string, any>> = {};

    if (category) {
      filter['categories'] = {
        $elemMatch: {
          name: { $regex: category, $options: 'i' },
        },
      };
    }

    if (name) {
      filter['name'] = { $regex: name, $options: 'i' };
    }

    if (productCode) {
      filter['productCode'] = { $regex: productCode, $options: 'i' };
    }

     if (isActive !== "all") {
      filter.isActive = isActive === 'active';
    }

    const priceFilter: Record<string, any> = {};
    if (minPrice) priceFilter['$gte'] =minPrice;
    if (maxPrice) priceFilter['$lte'] =maxPrice;

    if (Object.keys(priceFilter).length > 0) {
      filter['variants.price'] = priceFilter;
    }
    const pipeline = [
      { $match: filter },

      {
        $lookup: {
          from: 'coupon',
          localField: '_id',
          foreignField: 'productIds',
          as: 'matchedCoupon',
        },
      },

      {
        $unwind: {
          path: '$matchedCoupon',
          preserveNullAndEmptyArrays: true,
        },
      },

      { $skip: skip },
      { $limit: limit},
    ];

    const products = await this.productRepository.aggregate(pipeline).toArray();
    return [products, page, limit];
  }

  async findOne(_id: ObjectId) {
    return await this.productRepository.findOneBy({ _id: new ObjectId(_id) });
  }

  async findByIds(productIds: ObjectId[]): Promise<Product[]> {
    return await this.productRepository.find({
      where: {
        _id: { $in: productIds },
      } ,
    });
  }

  async findProductPrice(
    productId: ObjectId,
    variantId: ObjectId,
  ): Promise<number> {
    console.log(productId, variantId);
    const pipeline = [
      { $match: { _id: productId } },
      {
        $project: {
          name: 1,
          variant: {
            $filter: {
              input: '$variants',
              as: 'v',
              cond: { $eq: ['$$v.id', variantId] },
            },
          },
        },
      },
      { $limit: 1 },
    ];

    const result = await this.productRepository.aggregate(pipeline).toArray();
    console.log(result);
    if (!result.length || !result[0].variant.length) {
      throw new HttpException(
        'Product or variant not found',
        HttpStatus.NOT_FOUND,
      );
    }
  
    return result[0].variant[0].price;
  }

  async update(id: ObjectId, updateProductDto: UpdateProductDto) {
    const productId = new ObjectId(id);
    const product = await this.productRepository.findOneBy({ _id: productId });
    if (!product) {
      throw new HttpException('Product not found', HttpStatus.NOT_FOUND);
    }
    let newSlug: string;
    newSlug = product.slug; // for saveing from else consition
    if (updateProductDto.name) {
      newSlug = this.commonService.generateSlug(
        updateProductDto.name + product.productCode,
      );
    }
    const updatedProduct = {
      ...updateProductDto,
      slug: newSlug,
      _id: productId,
    };
    return await this.productRepository.save(updatedProduct);
  }

  async remove(_id: ObjectId) {
    const updated = await this.productRepository.findOneAndUpdate(
      { _id: new ObjectId(_id) },
      { $set: { isActive: false} },
      { returnDocument: 'after' },
    );

    if (!updated) {
      throw new HttpException('Product not found', HttpStatus.NOT_FOUND);
    }
    return updated;
  }
}
