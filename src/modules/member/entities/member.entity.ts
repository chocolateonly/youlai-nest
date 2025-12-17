import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("ums_member")
export class Member {
  @PrimaryGeneratedColumn({ type: "bigint", name: "id" })
  id: number;

  @Column({ name: "gender", type: "int", nullable: true, comment: "性别" })
  gender: number;

  @Column({ name: "nick_name", type: "varchar", length: 255, nullable: true, comment: "昵称" })
  nickName: string;

  @Column({ name: "mobile", type: "varchar", length: 20, nullable: true, comment: "手机号" })
  mobile: string;

  @Column({ name: "birthday", type: "date", nullable: true, comment: "生日" })
  birthday: Date;

  @Column({ name: "avatar_url", type: "varchar", length: 255, nullable: true, comment: "头像" })
  avatarUrl: string;

  @Column({ name: "openid", type: "varchar", length: 64, nullable: true, comment: "微信openid" })
  openid: string;

  @Column({ name: "session_key", type: "varchar", length: 64, nullable: true, comment: "微信session_key" })
  sessionKey: string;

  @Column({ name: "city", type: "varchar", length: 64, nullable: true, comment: "城市" })
  city: string;

  @Column({ name: "country", type: "varchar", length: 64, nullable: true, comment: "国家" })
  country: string;

  @Column({ name: "language", type: "varchar", length: 20, nullable: true, comment: "语言" })
  language: string;

  @Column({ name: "province", type: "varchar", length: 64, nullable: true, comment: "省份" })
  province: string;

  @Column({ name: "status", type: "int", default: 1, comment: "状态(0-禁用 1-启用)" })
  status: number;

  @Column({ name: "balance", type: "bigint", default: 0, comment: "余额(单位：分)" })
  balance: number;

  @Column({ name: "deleted", type: "int", default: 0, comment: "逻辑删除标识(1-已删除 0-未删除)" })
  deleted: number;

  @Column({ name: "point", type: "int", default: 0, comment: "积分" })
  point: number;

  @Column({ name: "create_time", type: "datetime", nullable: true, comment: "创建时间" })
  createTime: Date;

  @Column({ name: "update_time", type: "datetime", nullable: true, comment: "更新时间" })
  updateTime: Date;
}