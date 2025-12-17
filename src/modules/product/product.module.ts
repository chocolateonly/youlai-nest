import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ProductService } from "./product.service";
import { ProductController } from "./product.controller";
import { AppProductController } from "./controllers/app.controller";
import { Product } from "./entities/product.entity";
import { Sku } from "./entities/sku.entity";
import { Category } from "../category/entities/category.entity";
import { Brand } from "../brand/entities/brand.entity";
import { CategoryModule } from "../category/category.module";
import { BrandModule } from "../brand/brand.module";
import { SpuAttribute } from "./entities/spu-attribute.entity";
import { AttributeModule } from "./attribute.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, Sku, Category, Brand, SpuAttribute]),
    CategoryModule,
    BrandModule,
    AttributeModule,
  ],
  controllers: [ProductController, AppProductController],
  providers: [ProductService],
  exports: [ProductService],
})
export class ProductModule {}