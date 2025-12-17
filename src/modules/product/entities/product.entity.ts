import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("pms_spu")
export class Product {
  @PrimaryGeneratedColumn({ type: "bigint", name: "id" })
  id: number;

  @Column({ name: "name", type: "varchar", length: 64, comment: "商品名称" })
  name: string;

  @Column({ name: "category_id", type: "bigint", comment: "商品类型ID" })
  categoryId: number;

  @Column({ name: "brand_id", type: "bigint", nullable: true, comment: "商品品牌ID" })
  brandId: number;

  @Column({ name: "origin_price", type: "bigint", comment: "原价【起】" })
  originPrice: number;

  @Column({ name: "price", type: "bigint", comment: "现价【起】" })
  price: number;

  @Column({ name: "sales", type: "int", default: 0, comment: "销量" })
  sales: number;

  @Column({ name: "pic_url", type: "varchar", length: 255, nullable: true, comment: "商品主图" })
  picUrl: string;

  @Column({ name: "album", type: "json", nullable: true, comment: "商品图册" })
  album: string;

  @Column({ name: "unit", type: "varchar", length: 16, nullable: true, comment: "单位" })
  unit: string;

  @Column({ name: "description", type: "varchar", length: 255, nullable: true, comment: "商品简介" })
  description: string;

  @Column({ name: "detail", type: "text", nullable: true, comment: "商品详情" })
  detail: string;

  @Column({ name: "status", type: "tinyint", nullable: true, default: 1, comment: "商品状态(0:下架 1:上架)" })
  status: number;

  @Column({ name: "create_time", type: "datetime", nullable: true, comment: "创建时间" })
  createTime: Date;

  @Column({ name: "update_time", type: "datetime", nullable: true, comment: "更新时间" })
  updateTime: Date;
}