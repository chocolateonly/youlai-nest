import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("sys_dict")
export class SysDict {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "type_code", length: 64, nullable: true, comment: "字典类型编码" })
  typeCode: string;

  @Column({ length: 50, nullable: true, comment: "字典项名称" })
  name: string;

  @Column({ length: 50, nullable: true, comment: "字典项值" })
  value: string;

  @Column({ type: "int", default: 0, comment: "排序" })
  sort: number;

  @Column({ type: "tinyint", default: 0, comment: "状态(1:正常;0:禁用)" })
  status: number;

  @Column({ type: "tinyint", default: 0, comment: "是否默认(1:是;0:否)" })
  defaulted: number;

  @Column({ length: 255, nullable: true, comment: "备注" })
  remark: string;

  @Column({ name: "create_time", type: "datetime", nullable: true, comment: "创建时间" })
  createTime: Date;

  @Column({ name: "update_time", type: "datetime", nullable: true, comment: "更新时间" })
  updateTime: Date;
}