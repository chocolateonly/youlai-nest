import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Category } from "./entities/category.entity";
import { CategoryService } from "./services/category.service";
import { CategoryController } from "./controllers/category.controller";
import { AppCategoryController } from "./controllers/app-category.controller";

@Module({
  imports: [TypeOrmModule.forFeature([Category])],
  controllers: [CategoryController, AppCategoryController],
  providers: [CategoryService],
  exports: [CategoryService],
})
export class CategoryModule {}