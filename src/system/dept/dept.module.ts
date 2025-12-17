import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { DeptService } from "./dept.service";
import { DeptController } from "./dept.controller";
import { SysDept } from "./entities/sys-dept.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([SysDept]), 
  ],
  controllers: [DeptController],
  providers: [DeptService],
  exports: [DeptService, TypeOrmModule],
})
export class DeptModule {}