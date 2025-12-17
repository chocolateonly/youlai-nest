import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("oms_order_item")
export class OrderItem {
  @PrimaryGeneratedColumn({ type: "bigint", name: "id" })
  id: string;

  @Column({ name: "order_id", type: "bigint", nullable: true, comment: "订单ID" })
  orderId: string;

  @Column({ name: "sku_id", type: "bigint", nullable: true, comment: "商品SKU ID" })
  skuId: number;

  @Column({ name: "sku_sn", type: "varchar", length: 64, nullable: true, comment: "商品SKU编号" })
  skuSn: string;

  @Column({ name: "spu_name", type: "varchar", length: 255, nullable: true, comment: "商品名称" })
  spuName: string;

  @Column({ name: "sku_name", type: "varchar", length: 255, nullable: true, comment: "商品SKU名称" })
  skuName: string;

  @Column({ name: "pic_url", type: "varchar", length: 255, nullable: true, comment: "商品图片" })
  picUrl: string;

  @Column({ name: "price", type: "bigint", nullable: true, comment: "商品单价(单位：分)" })
  price: number;

  @Column({ name: "quantity", type: "int", nullable: true, comment: "商品数量" })
  quantity: number;

  @Column({ name: "total_amount", type: "bigint", nullable: true, comment: "商品总价(单位：分)" })
  totalAmount: number;

  @Column({ name: "deleted", type: "tinyint", nullable: true, default: 0, comment: "逻辑删除标识(1:已删除；0:正常)" })
  deleted: number;

  @Column({ name: "create_time", type: "datetime", nullable: true, comment: "创建时间" })
  createTime: Date;

  @Column({ name: "update_time", type: "datetime", nullable: true, comment: "修改时间" })
  updateTime: Date;
}