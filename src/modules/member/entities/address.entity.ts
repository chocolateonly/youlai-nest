import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("ums_address")
export class Address {
  @PrimaryGeneratedColumn({ type: "bigint", name: "id" })
  id: number;

  @Column({ name: "member_id", type: "bigint", nullable: true, comment: "会员ID" })
  memberId: number;

  @Column({ name: "consignee_name", type: "varchar", length: 64, nullable: true, comment: "收货人姓名" })
  consigneeName: string;

  @Column({ name: "consignee_mobile", type: "varchar", length: 20, nullable: true, comment: "收货人联系方式" })
  consigneeMobile: string;

  @Column({ name: "province", type: "varchar", length: 64, nullable: true, comment: "省" })
  province: string;

  @Column({ name: "city", type: "varchar", length: 64, nullable: true, comment: "市" })
  city: string;

  @Column({ name: "area", type: "varchar", length: 64, nullable: true, comment: "区" })
  area: string;

  @Column({ name: "detail_address", type: "varchar", length: 255, nullable: true, comment: "详细地址" })
  detailAddress: string;

  @Column({ name: "zip_code", type: "char", length: 6, nullable: true, comment: "邮编" })
  zipCode: string;

  @Column({ name: "defaulted", type: "tinyint", nullable: true, comment: "是否默认地址" })
  defaulted: number;

  @Column({ name: "create_time", type: "datetime", nullable: true, comment: "创建时间" })
  createTime: Date;

  @Column({ name: "update_time", type: "datetime", nullable: true, comment: "更新时间" })
  updateTime: Date;
}