import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("sms_coupon")
export class Coupon {
  @PrimaryGeneratedColumn({ type: "bigint", name: "id" })
  id: number;

  @Column({ name: "name", type: "varchar", length: 64, comment: "优惠券名称" })
  name: string;

  @Column({ name: "type", type: "tinyint", comment: "优惠券类型(1-满减券;2-直减券;3-折扣券)" })
  type: number;

  @Column({ name: "code", type: "varchar", length: 32, nullable: true, comment: "优惠券码" })
  code: string;

  @Column({ name: "platform", type: "int", nullable: true, comment: "使用平台(0-全平台;1-APP;2-PC)" })
  platform: number;

  @Column({ name: "face_value_type", type: "tinyint", nullable: true, comment: "优惠券面值类型" })
  faceValueType: number;

  @Column({ name: "face_value", type: "bigint", nullable: true, comment: "优惠券面值(分)" })
  faceValue: number;

  @Column({ name: "discount", type: "decimal", precision: 10, scale: 2, nullable: true, comment: "折扣" })
  discount: number;

  @Column({ name: "min_point", type: "bigint", nullable: true, comment: "使用门槛(0:无门槛)" })
  minPoint: number;

  @Column({ name: "per_limit", type: "int", nullable: true, default: 1, comment: "每人限领张数(-1-无限制)" })
  perLimit: number;

  @Column({ name: "validity_period_type", type: "tinyint", nullable: true, comment: "有效期类型(1:自领取时起有效天数;2:有效起止时间)" })
  validityPeriodType: number;

  @Column({ name: "validity_days", type: "int", nullable: true, default: 1, comment: "有效期天数" })
  validityDays: number;

  @Column({ name: "validity_begin_time", type: "datetime", nullable: true, comment: "有效期起始时间" })
  validityBeginTime: Date;

  @Column({ name: "validity_end_time", type: "datetime", nullable: true, comment: "有效期截止时间" })
  validityEndTime: Date;

  @Column({ name: "application_scope", type: "tinyint", nullable: true, comment: "应用范围(0-全场通用;1-指定商品分类;2-指定商品)" })
  applicationScope: number;

  @Column({ name: "circulation", type: "int", nullable: true, default: 1, comment: "发行量(-1-无限制)" })
  circulation: number;

  @Column({ name: "received_count", type: "int", nullable: true, default: 0, comment: "已领取的优惠券数量(统计)" })
  receivedCount: number;

  @Column({ name: "used_count", type: "int", nullable: true, default: 0, comment: "已使用的优惠券数量(统计)" })
  usedCount: number;

  @Column({ name: "remark", type: "varchar", length: 255, nullable: true, comment: "备注" })
  remark: string;

  @Column({ name: "update_time", type: "datetime", nullable: true, comment: "创建时间" })
  updateTime: Date;

  @Column({ name: "create_time", type: "datetime", nullable: true, comment: "修改时间" })
  createTime: Date;

  @Column({ name: "deleted", type: "tinyint", nullable: true, default: 1, comment: "逻辑删除标识(0-正常;1-删除)" })
  deleted: number;
}