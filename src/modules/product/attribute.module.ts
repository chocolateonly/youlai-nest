import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Attribute } from "./entities/attribute.entity";
import { AttributeService } from "./services/attribute.service";
import { AttributeController } from "./controllers/attribute.controller";
import { CategoryModule } from "../category/category.module";

@Module({
  imports: [TypeOrmModule.forFeature([Attribute]), CategoryModule],
  controllers: [AttributeController],
  providers: [AttributeService],
  exports: [AttributeService],
})
export class AttributeModule {}