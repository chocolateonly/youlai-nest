import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("oms_order")
export class Order {
  @PrimaryGeneratedColumn({ type: "bigint", name: "id" })
  id: string;

  @Column({ name: "member_id", type: "bigint", nullable: true, comment: "会员ID" })
  memberId: number;

  @Column({ name: "order_sn", type: "varchar", length: 64, nullable: true, comment: "订单编号" })
  orderSn: string;

  @Column({ name: "total_quantity", type: "int", nullable: true, comment: "商品总数" })
  totalQuantity: number;

  @Column({ name: "total_amount", type: "bigint", nullable: true, comment: "订单总金额(单位：分)" })
  totalAmount: number;

  @Column({ name: "freight_amount", type: "bigint", nullable: true, comment: "运费金额(单位：分)" })
  freightAmount: number;

  // 注释掉数据库中不存在的字段
  // @Column({ name: "promotion_amount", type: "bigint", nullable: true, comment: "促销折扣金额(单位：分)" })
  // promotionAmount: number;

  @Column({ name: "coupon_amount", type: "bigint", nullable: true, comment: "优惠券抵扣金额(单位：分)" })
  couponAmount: number;

  // 注释掉数据库中不存在的字段
  // @Column({ name: "point_amount", type: "bigint", nullable: true, comment: "积分抵扣金额(单位：分)" })
  // pointAmount: number;

  @Column({ name: "payment_amount", type: "bigint", nullable: true, comment: "实际支付金额(单位：分)" })
  paymentAmount: number;

  // 修改字段名以匹配数据库
  @Column({ name: "source", type: "tinyint", nullable: true, comment: "订单来源(1-APP 2-网页)" })
  sourceType: number;

  // 修改字段名以匹配数据库
  @Column({ name: "status", type: "int", nullable: true, comment: "订单状态(101-待付款 102-已取消 103-已付款 201-已发货 202-已签收 301-已完成)" })
  orderStatus: number;

  @Column({ name: "payment_method", type: "int", nullable: true, comment: "支付方式(1-支付宝 2-微信 3-银行卡)" })
  paymentMethod: number;

  @Column({ name: "remark", type: "varchar", length: 500, nullable: true, comment: "订单备注" })
  remark: string;

  @Column({ name: "deleted", type: "tinyint", nullable: true, default: 0, comment: "逻辑删除标识(1:已删除；0:正常)" })
  deleted: number;

  @Column({ name: "create_time", type: "datetime", nullable: true, comment: "创建时间" })
  createTime: Date;

  @Column({ name: "update_time", type: "datetime", nullable: true, comment: "修改时间" })
  updateTime: Date;
  
  // 添加数据库中存在的但实体中缺失的字段
  @Column({ name: "coupon_id", type: "bigint", nullable: true, comment: "使用的优惠券" })
  couponId: number;
  
  @Column({ name: "payment_time", type: "datetime", nullable: true, comment: "支付时间" })
  paymentTime: Date;
  
  @Column({ name: "out_trade_no", type: "varchar", length: 32, nullable: true, comment: "微信支付等第三方支付平台的商户订单号" })
  outTradeNo: string;
  
  @Column({ name: "transaction_id", type: "varchar", length: 32, nullable: true, comment: "微信支付订单号" })
  transactionId: string;
  
  @Column({ name: "out_refund_no", type: "varchar", length: 32, nullable: true, comment: "商户退款单号" })
  outRefundNo: string;
  
  @Column({ name: "refund_id", type: "varchar", length: 32, nullable: true, comment: "微信退款单号" })
  refundId: string;
  
  @Column({ name: "delivery_time", type: "datetime", nullable: true, comment: "发货时间" })
  deliveryTime: Date;
  
  @Column({ name: "receive_time", type: "datetime", nullable: true, comment: "确认收货时间" })
  receiveTime: Date;
  
  @Column({ name: "comment_time", type: "datetime", nullable: true, comment: "评价时间" })
  commentTime: Date;
}