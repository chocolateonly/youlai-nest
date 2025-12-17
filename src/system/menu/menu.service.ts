import { Injectable, Inject, forwardRef } from "@nestjs/common";
import { CreateMenuDto } from "./dto/create-menu.dto";
import { UpdateMenuDto } from "./dto/update-menu.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In, Not } from "typeorm";
import { SysMenu } from "./entities/sys-menu.entity";
import { UserService } from "../user/user.service";
import { MenuItem, Route } from "./interface/menu.type";

@Injectable()
export class MenuService {
  private _userService: UserService;

  constructor(
    @InjectRepository(SysMenu)
    private menuRepository: Repository<SysMenu>,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService
  ) {
    this._userService = userService;
  }

  async findAll() {
    return await this.menuRepository.find({
      where: { type: Not(3) },
      order: { sort: "ASC" },
    });
  }

  async find(menuIds: number[]) {
    return await this.menuRepository.find({
      where: { id: In(menuIds) },
      order: { sort: "ASC" },
    });
  }

  /**
   * 获取所有按钮权限标识
   */
  async findALLButtons(): Promise<string[]> {
    const buttons = await this.menuRepository.find({
      where: { type: 4, visible: 1 },
      select: ["perm"],
    });

    return Array.from(
      new Set(buttons.map((menu) => menu.perm?.trim()).filter((perm): perm is string => !!perm))
    );
  }

  async findButtons(menuIds: string[]) {
    const permslist = await this.menuRepository.find({
      where: { id: In(menuIds.map(Number)), type: 4 },
      order: { sort: "ASC" },
    });
    return permslist.map((item) => item.perm).filter(Boolean);
  }

  /**
   * 根据菜单ID查询权限集合
   */
  async findPermsByMenuIds(menuIds: string[]): Promise<string[]> {
    if (!menuIds?.length) return [];

    const menus = await this.menuRepository.find({
      where: { id: In(menuIds.map(Number)), type: 4 },
      select: ["perm"],
    });

    return Array.from(
      new Set(menus.map((menu) => menu.perm?.trim()).filter((perm): perm is string => !!perm))
    );
  }

  /**
   * 获取用户菜单
   */
  async getRoutes(userId: string): Promise<Route[]> {
    let userRoles: string[] = [];
    
    // 获取用户角色
    try {
      const user = await this._userService.findOne(Number(userId));
      if (user) {
        const userInfo = await this._userService.getAuthCredentialsByUsername(user.username);
        userRoles = userInfo?.roles || [];
      }
    } catch (error) {
      console.error("获取用户角色失败:", error);
    }

    // 超级管理员返回所有菜单
    if (userId === "1") {
      const menuList = await this.menuRepository.find({
        where: { type: In([1, 2]), visible: 1 },
        order: { sort: "ASC" },
      });
      return this.buildRoutes(menuList, userRoles && userRoles.length > 0 ? userRoles : ["ROOT"]);
    }

    // 其他用户返回其角色对应的菜单
    const menuIds = await this._userService.getUserMenuIds(Number(userId));
    if (!menuIds || menuIds.length === 0) {
      // 如果用户没有任何特定菜单权限，则返回所有可见菜单
      const menuList = await this.menuRepository.find({
        where: { type: In([1, 2]), visible: 1 },
        order: { sort: "ASC" },
      });
      
      return this.buildRoutes(menuList, userRoles);
    }

    const menuList = await this.menuRepository.find({
      where: { id: In(menuIds), type: In([1, 2]), visible: 1 },
      order: { sort: "ASC" },
    });
    
    return this.buildRoutes(menuList, userRoles);
  }

  /**
   * 获取菜单树形表格列表
   */
  async getMenus(keyword: string) {
    const queryBuilder = this.menuRepository.createQueryBuilder("menu");

    if (keyword) {
      queryBuilder.where("menu.name LIKE :keyword", { keyword: `%${keyword}%` });
    }

    queryBuilder.orderBy("menu.sort", "ASC");
    const menus = await queryBuilder.getMany();

    return this.buildMenuTree(menus);
  }

  /**
   * 获取菜单下拉树形列表
   */
  async findOptions() {
    const menus = await this.menuRepository.find({
      select: ["id", "name", "parentId"],
      order: { sort: "ASC" },
    });
    return this.buildOptionsTree(menus);
  }

  /**
   * 创建菜单
   */
  async create(createMenuDto: CreateMenuDto) {
    // 将前端传来的字段映射回数据库字段
    const menuData = {
      ...createMenuDto,
      // 前端的 path 字段对应数据库的 routePath 字段
      routePath: createMenuDto.path,
      // 将前端的字符串类型转换为数据库的数字类型
      type: this.convertMenuTypeToNumber(createMenuDto.type),
      parentId: createMenuDto.parentId ? Number(createMenuDto.parentId) : 0,
      createTime: new Date(),
    };

    // 删除前端字段，避免保存时出现问题
    delete menuData.path;

    const menu = this.menuRepository.create(menuData);
    await this.menuRepository.save(menu);
    return true;
  }

  /**
   * 获取菜单表单
   */
  async getMenuForm(id: number) {
    const menu = await this.menuRepository.findOne({
      where: { id },
    });
    
    // 如果找到菜单，转换字段以匹配前端期望的格式
    if (menu) {
      // 创建一个新的对象，包含所有菜单属性并转换字段名
      return {
        id: menu.id,
        parentId: menu.parentId,
        name: menu.name,
        // 数据库中的字段名与前端字段名映射
        path: menu.routePath,           // routePath -> path
        component: menu.component,
        perm: menu.perm,
        redirect: menu.redirect,
        sort: menu.sort,
        type: this.convertMenuTypeToString(menu.type),  // 数字类型转换为字符串枚举
        visible: menu.visible,
        icon: menu.icon,
        alwaysShow: menu.alwaysShow,
        keepAlive: menu.keepAlive,
        // 注意：treePath 和 createTime、updateTime 字段不包含在前端 MenuForm 中，所以不返回
      };
    }
    
    return menu;
  }

  /**
   * 将后端菜单类型数字转换为前端枚举字符串
   * @param type 后端菜单类型 (1-菜单 2-目录 3-外链 4-按钮)
   * @returns 前端枚举字符串
   */
  private convertMenuTypeToString(type: number | string): string {
    // 如果已经是字符串类型且有效，直接返回
    if (typeof type === 'string' && ["MENU", "CATALOG", "EXTLINK", "BUTTON"].includes(type)) {
      return type;
    }
    
    // 如果是数字类型，进行转换
    if (typeof type === 'number') {
      switch (type) {
        case 1:
          return "MENU";      // 菜单
        case 2:
          return "CATALOG";   // 目录
        case 3:
          return "EXTLINK";   // 外链
        case 4:
          return "BUTTON";    // 按钮
        default:
          return "MENU";      // 默认为菜单
      }
    }
    
    // 其他情况返回默认值
    return "MENU";
  }

  /**
   * 更新菜单
   */
  async update(id: number, updateMenuDto: UpdateMenuDto) {
    const menu = await this.menuRepository.findOne({ where: { id } });
    if (!menu) {
      return null;
    }

    // 将前端传来的字段映射回数据库字段
    const updatedMenu = {
      ...updateMenuDto,
      // 前端的 path 字段对应数据库的 routePath 字段
      routePath: updateMenuDto.path,
      // 将前端的字符串类型转换为数据库的数字类型
      type: updateMenuDto.type !== undefined ? this.convertMenuTypeToNumber(updateMenuDto.type) : menu.type,
      parentId: updateMenuDto.parentId ? Number(updateMenuDto.parentId) : 0,
      updateTime: new Date(),
    };

    // 删除前端字段，避免更新时出现问题
    delete updatedMenu.path;

    return await this.menuRepository.update(id, updatedMenu);
  }

  /**
   * 删除菜单
   */
  async deleteMenu(id: number) {
    return await this.menuRepository.delete(id);
  }

  /**
   * 菜单树形数据处理
   */
  private buildMenuTree(menuList: SysMenu[]): any[] {
    const map: { [key: number]: any } = {};
    const roots: any[] = [];

    menuList.forEach((menu) => {
      map[menu.id] = {
        ...menu,
        children: [],
      };
    });

    menuList.forEach((menu) => {
      if (!menu.parentId || menu.parentId === 0) {
        roots.push(map[menu.id]);
      } else {
        if (map[menu.parentId]) {
          map[menu.parentId].children.push(map[menu.id]);
        }
      }
    });

    return roots;
  }

  /**
   * 构建菜单选项树
   */
  private buildOptionsTree(menus: SysMenu[]): any[] {
    const map: { [key: number]: any } = {};
    const roots: any[] = [];

    menus.forEach((menu) => {
      map[menu.id] = {
        value: menu.id.toString(),
        label: menu.name,
        children: [],
      };
    });

    menus.forEach((menu) => {
      if (!menu.parentId || menu.parentId === 0) {
        roots.push(map[menu.id]);
      } else {
        if (map[menu.parentId]) {
          map[menu.parentId].children.push(map[menu.id]);
        }
      }
    });

    return roots;
  }

  /**
   * 构建前端路由
   */
  private buildRoutes(menus: SysMenu[], userRoles: string[] = [], parentId: number = 0): Route[] {
    const routes: Route[] = [];

    menus.forEach((menu) => {
      if (menu.parentId === parentId) {
        const route: Route = {
          path: menu.routePath || "",
          component: menu.component || "",
          name: menu.name || "",
          meta: {
            title: menu.name,
            icon: menu.icon || "",
            hidden: menu.visible === 0,
            keepAlive: menu.keepAlive === 1,
            alwaysShow: menu.alwaysShow === 1,
            roles: userRoles && userRoles.length > 0 ? userRoles : []
          },
          children: this.buildRoutes(menus, userRoles, menu.id),
        };

        // 如果没有子路由，删除 children 属性
        if (route.children && route.children.length === 0) {
          delete route.children;
        }

        routes.push(route);
      }
    });

    return routes;
  }

  /**
   * 将前端菜单类型字符串转换为后端数字
   * @param type 前端菜单类型字符串 (MENU, CATALOG, EXTLINK, BUTTON)
   * @returns 后端菜单类型数字 (1-菜单 2-目录 3-外链 4-按钮)
   */
  private convertMenuTypeToNumber(type: number | string): number {
    // 如果已经是数字类型，直接返回
    if (typeof type === 'number') {
      return type;
    }
    
    // 如果是字符串类型，进行转换
    switch (type) {
      case "MENU":
        return 1;      // 菜单
      case "CATALOG":
        return 2;      // 目录
      case "EXTLINK":
        return 3;      // 外链
      case "BUTTON":
        return 4;      // 按钮
      default:
        return 1;      // 默认为菜单
    }
  }

  private parseMenuParams(raw: any): Record<string, any> {
    if (!raw) return {};

    if (typeof raw === "object") {
      return raw as Record<string, any>;
    }

    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        return typeof parsed === "object" && parsed !== null ? parsed : {};
      } catch {
        return {};
      }
    }

    return {};
  }
}