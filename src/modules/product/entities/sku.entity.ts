import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("pms_sku")
export class Sku {
  @PrimaryGeneratedColumn({ type: "bigint", name: "id" })
  id: number;

  @Column({ name: "sku_sn", type: "varchar", length: 64, nullable: true, comment: "SKU编号" })
  skuSn: string;

  @Column({ name: "name", type: "varchar", length: 255, comment: "SKU名称" })
  name: string;

  @Column({ name: "spu_id", type: "bigint", nullable: true, comment: "SPU ID" })
  spuId: number;

  @Column({ name: "spec_ids", type: "varchar", length: 255, comment: "规格ID串" })
  specIds: string;

  @Column({ name: "price", type: "decimal", precision: 10, scale: 2, comment: "价格" })
  price: number;

  @Column({ name: "stock", type: "int", default: 0, comment: "库存" })
  stock: number;

  @Column({ name: "locked_stock", type: "int", default: 0, comment: "锁定库存" })
  lockedStock: number;

  @Column({ name: "pic_url", type: "varchar", length: 255, nullable: true, comment: "图片地址" })
  picUrl: string;

  @Column({ name: "create_time", type: "datetime", nullable: true, comment: "创建时间" })
  createTime: Date;

  @Column({ name: "update_time", type: "datetime", nullable: true, comment: "更新时间" })
  updateTime: Date;
}
