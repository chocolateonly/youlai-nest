import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Order } from "./entities/order.entity";
import { OrderItem } from "./entities/order-item.entity";
import { OrderService } from "./services/order.service";
import { OrderController } from "./controllers/order.controller";
import { AdminOrderController } from "./controllers/admin-order.controller";
import { ProductModule } from "../product/product.module";
import { MemberModule } from "../member/member.module";

@Module({
  imports: [TypeOrmModule.forFeature([Order, OrderItem]), ProductModule, MemberModule],
  controllers: [OrderController, AdminOrderController],
  providers: [OrderService],
  exports: [OrderService],
})
export class OrderModule {}