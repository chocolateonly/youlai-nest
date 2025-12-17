import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("pms_spu_attribute")
export class SpuAttribute {
  @PrimaryGeneratedColumn({ type: "bigint", name: "id" })
  id: number;

  @Column({ name: "spu_id", type: "bigint", comment: "产品ID" })
  spuId: number;

  @Column({ name: "attribute_id", type: "bigint", nullable: true, comment: "属性ID" })
  attributeId: number;

  @Column({ name: "name", type: "varchar", length: 64, comment: "属性名称" })
  name: string;

  @Column({ name: "value", type: "varchar", length: 128, comment: "属性值" })
  value: string;

  @Column({ name: "type", type: "tinyint", comment: "类型(1:规格;2:属性;)" })
  type: number;

  @Column({ name: "pic_url", type: "varchar", length: 255, nullable: true, comment: "规格图片" })
  picUrl: string;

  @Column({ name: "create_time", type: "datetime", nullable: true, comment: "创建时间" })
  createTime: Date;

  @Column({ name: "update_time", type: "datetime", nullable: true, comment: "更新时间" })
  updateTime: Date;
}