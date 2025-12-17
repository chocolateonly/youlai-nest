import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("pms_category_attribute")
export class Attribute {
  @PrimaryGeneratedColumn({ type: "bigint", name: "id" })
  id: number;

  @Column({ name: "category_id", type: "bigint", comment: "分类ID" })
  categoryId: number;

  @Column({ name: "name", type: "varchar", length: 64, comment: "属性名称" })
  name: string;

  @Column({ name: "type", type: "tinyint", comment: "类型(1:规格;2:属性;)" })
  type: number;

  @Column({ name: "create_time", type: "datetime", nullable: true, comment: "创建时间" })
  createTime: Date;

  @Column({ name: "update_time", type: "datetime", nullable: true, comment: "更新时间" })
  updateTime: Date;
}