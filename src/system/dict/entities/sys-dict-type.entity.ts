import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("sys_dict_type")
export class SysDictType {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50, nullable: true, comment: "类型名称" })
  name: string;

  @Column({ length: 50, nullable: true, comment: "类型编码" })
  code: string;

  @Column({ type: "tinyint", default: 0, comment: "状态(0:正常;1:禁用)" })
  status: number;

  @Column({ length: 255, nullable: true, comment: "备注" })
  remark: string;

  @Column({ name: "create_time", type: "datetime", nullable: true, comment: "创建时间" })
  createTime: Date;

  @Column({ name: "update_time", type: "datetime", nullable: true, comment: "更新时间" })
  updateTime: Date;
}