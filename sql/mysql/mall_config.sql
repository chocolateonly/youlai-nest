-- ----------------------------
-- 系统配置表
-- ----------------------------
DROP TABLE IF EXISTS `sys_config`;
CREATE TABLE `sys_config` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `config_name` varchar(50) NOT NULL COMMENT '配置名称',
  `config_key` varchar(50) NOT NULL COMMENT '配置key',
  `config_value` varchar(500) NOT NULL COMMENT '配置值',
  `remark` varchar(255) COMMENT '备注',
  `create_time` datetime COMMENT '创建时间',
  `create_by` bigint COMMENT '创建人ID',
  `update_time` datetime COMMENT '更新时间',
  `update_by` bigint COMMENT '更新人ID',
  `deleted` tinyint(4) DEFAULT '0' NOT NULL COMMENT '逻辑删除标识(0-未删除 1-已删除)',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB COMMENT='系统配置表';

INSERT INTO `sys_config` VALUES (1, '系统限流QPS', 'IP_QPS_THRESHOLD_LIMIT', '10', '单个IP请求的最大每秒查询数（QPS）阈值Key', NOW(), 1, NULL, NULL, 0);
INSERT INTO `sys_config` VALUES (2, '微信小程序AppID', 'wechat_appid', 'YOUR_APP_ID', '微信小程序的AppID', NOW(), 1, NULL, NULL, 0);
INSERT INTO `sys_config` VALUES (3, '微信小程序Secret', 'wechat_secret', 'YOUR_APP_SECRET', '微信小程序的Secret', NOW(), 1, NULL, NULL, 0);

-- ----------------------------
-- 配置管理菜单项 (需要插入到 sys_menu 表中)
-- ----------------------------
-- 菜单项添加语句 (假设 sys_menu 表已经存在)
INSERT INTO `sys_menu` VALUES (89, 1, 1, '配置管理', 'config', 'system/config/index', NULL, 'config', 6, 1, NULL, NULL, NULL, 1, NOW(), NOW());
INSERT INTO `sys_menu` VALUES (90, 89, 4, '配置新增', '', NULL, 'sys:config:add', '', 1, 1, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `sys_menu` VALUES (91, 89, 4, '配置编辑', '', NULL, 'sys:config:edit', '', 2, 1, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `sys_menu` VALUES (92, 89, 4, '配置删除', '', NULL, 'sys:config:delete', '', 3, 1, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `sys_menu` VALUES (93, 89, 4, '刷新缓存', '', NULL, 'sys:config:refresh', '', 4, 1, NULL, NULL, NULL, NULL, NULL, NULL);

-- ----------------------------
-- 角色菜单关联 (需要插入到 sys_role_menu 表中)
-- ----------------------------
-- 为系统管理员角色分配配置管理权限
INSERT INTO `sys_role_menu` VALUES (2, 89);
INSERT INTO `sys_role_menu` VALUES (2, 90);
INSERT INTO `sys_role_menu` VALUES (2, 91);
INSERT INTO `sys_role_menu` VALUES (2, 92);
INSERT INTO `sys_role_menu` VALUES (2, 93);