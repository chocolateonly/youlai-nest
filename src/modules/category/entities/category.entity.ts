import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("pms_category")
export class Category {
  @PrimaryGeneratedColumn({ type: "bigint", name: "id" })
  id: number;

  @Column({ name: "parent_id", type: "bigint", default: 0, comment: "父级ID" })
  parentId: number;

  @Column({ name: "name", type: "varchar", length: 255, comment: "分类名称" })
  name: string;

  @Column({ name: "level", type: "int", default: 1, comment: "层级(1-一级 2-二级 3-三级)" })
  level: number;

  @Column({ name: "sort", type: "int", default: 0, comment: "排序" })
  sort: number;

  @Column({ name: "icon_url", type: "varchar", length: 255, nullable: true, comment: "图标" })
  icon: string;

  // 移除image字段，因为它在数据库表中不存在
  // @Column({ name: "image", type: "varchar", length: 255, nullable: true, comment: "图片" })
  // image: string;

  @Column({ name: "visible", type: "tinyint", default: 1, comment: "显示状态:( 0:隐藏 1:显示)" })
  visible: number;

  @Column({ name: "create_time", type: "datetime", nullable: true, comment: "创建时间" })
  createTime: Date;

  @Column({ name: "update_time", type: "datetime", nullable: true, comment: "更新时间" })
  updateTime: Date;

  // 移除deleted字段，因为它在数据库表中不存在
  // @Column({
  //   name: "deleted",
  //   type: "tinyint",
  //   default: 0,
  //   comment: "逻辑删除标识(1:已删除, 0:未删除)",
  // })
  // deleted: number;
}