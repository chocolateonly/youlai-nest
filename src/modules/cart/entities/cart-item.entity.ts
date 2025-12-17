import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("oms_cart_item")
export class CartItem {
  @PrimaryGeneratedColumn({ type: "bigint", name: "id" })
  id: number;

  @Column({ name: "member_id", type: "bigint", nullable: true, comment: "会员ID" })
  memberId: number;

  @Column({ name: "sku_id", type: "bigint", nullable: true, comment: "商品SKU ID" })
  skuId: number;

  @Column({ name: "sku_name", type: "varchar", length: 255, nullable: true, comment: "商品SKU名称" })
  skuName: string;

  @Column({ name: "spu_id", type: "bigint", nullable: true, comment: "商品SPU ID" })
  spuId: number;

  @Column({ name: "spu_name", type: "varchar", length: 255, nullable: true, comment: "商品名称" })
  spuName: string;

  @Column({ name: "pic_url", type: "varchar", length: 255, nullable: true, comment: "商品图片" })
  picUrl: string;

  @Column({ name: "price", type: "bigint", nullable: true, comment: "商品单价(单位：分)" })
  price: number;

  @Column({ name: "count", type: "int", nullable: true, comment: "购买数量" })
  count: number;

  @Column({ name: "checked", type: "tinyint", default: 1, comment: "是否选中(0:未选中 1:选中)" })
  checked: number;

  @Column({ name: "create_time", type: "datetime", nullable: true, comment: "创建时间" })
  createTime: Date;

  @Column({ name: "update_time", type: "datetime", nullable: true, comment: "修改时间" })
  updateTime: Date;
}