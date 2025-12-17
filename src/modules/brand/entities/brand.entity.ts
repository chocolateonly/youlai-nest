import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("pms_brand")
export class Brand {
  @PrimaryGeneratedColumn({ type: "bigint", name: "id" })
  id: number;

  @Column({ name: "name", type: "varchar", length: 100, comment: "品牌名称" })
  name: string;

  @Column({ name: "logo_url", type: "varchar", length: 255, nullable: true, comment: "品牌Logo" })
  logoUrl: string;

  @Column({ name: "sort", type: "int", default: 0, comment: "排序" })
  sort: number;

  @Column({ name: "create_time", type: "datetime", nullable: true, comment: "创建时间" })
  createTime: Date;

  @Column({ name: "update_time", type: "datetime", nullable: true, comment: "更新时间" })
  updateTime: Date;
}
