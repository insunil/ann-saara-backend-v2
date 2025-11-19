import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateWishItemDto } from './dto/create-wishlist.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { MongoRepository } from 'typeorm';
import { Wishlist } from './entities/wishlist.entity';
import { ObjectId } from 'mongodb';
import { ProductsService } from 'src/products/products.service';
@Injectable()
export class WishlistsService {
  constructor(
    @InjectRepository(Wishlist)
    private wishlistRepository: MongoRepository<Wishlist>,
    private readonly productService:ProductsService
  ) {}

  async create(userId: ObjectId, createWishlistDto: CreateWishItemDto) {
    const userObjId = new ObjectId(userId);
   // to check that product id and varaint id exist or not
     await this.productService.findProductPrice(createWishlistDto.productId,createWishlistDto.variantId)
     
    let wishlist = await this.wishlistRepository.findOneBy({
      userId: userObjId,
    });
  
    //If not exist,then create new wishlist
    if (!wishlist) {
      wishlist = this.wishlistRepository.create({
        userId: userObjId,
        wishItems: [
          { id:new ObjectId(),
            productId: createWishlistDto.productId,
            variantId: createWishlistDto.variantId,
          },
        ],
      });

      return await this.wishlistRepository.save(wishlist);
    }

    // Check duplicate item exists or not
    const exists = wishlist.wishItems.some(
      (item) =>
        item.productId.toString() === createWishlistDto.productId.toString() &&
        item.variantId.toString() === createWishlistDto.variantId.toString(),
    );

    if (exists) {
      throw new HttpException(
        'Product with this variant already exists in wishlist',
        HttpStatus.BAD_REQUEST,
      );
    }

    // or else add
    wishlist.wishItems.push({
      id:new ObjectId(),
      productId: createWishlistDto.productId,
      variantId: createWishlistDto.variantId,
    });

    return await this.wishlistRepository.save(wishlist);
  }

  async findUserById(userId: ObjectId) {
    return await this.wishlistRepository.findOneBy({
      userId: new ObjectId(userId),
    });
  }

  async remove(userId: ObjectId, createWishlistDto: CreateWishItemDto) {
    const wishlist = await this.wishlistRepository.findOneBy({
      userId: new ObjectId(userId),
    });
    if (!wishlist) {
      throw new HttpException('Wishlist not found', HttpStatus.NOT_FOUND);
    }
    
    if(wishlist.wishItems.length<=0)
    {
       throw new HttpException('Wishlist have zero item', HttpStatus.BAD_REQUEST)
    }
    
    const beforeCount = wishlist.wishItems.length;
    wishlist.wishItems = wishlist.wishItems.filter(
      (item) =>
        item.productId.toString() !== createWishlistDto.productId.toString() &&
        item.variantId.toString() !== createWishlistDto.variantId.toString(),
    );

    if (beforeCount === wishlist.wishItems.length) {
      throw new HttpException('Wishlist item not found', HttpStatus.NOT_FOUND);
    }
    return await this.wishlistRepository.save(wishlist);
  }
}
