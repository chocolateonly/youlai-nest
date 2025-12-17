import { Injectable } from "@nestjs/common";
import { CreateDeptDto } from "./dto/create-dept.dto";
import { UpdateDeptDto } from "./dto/update-dept.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { SysDept } from "./entities/sys-dept.entity";

/**
 * 部门服务
 */
@Injectable()
export class DeptService {
  constructor(
    @InjectRepository(SysDept)
    private readonly deptRepository: Repository<SysDept>
  ) {}

  /**
   * 查询部门列表
   */
  async findAll(keyword?: string, status?: string | number) {
    const queryBuilder = this.deptRepository.createQueryBuilder("dept");
    // 只查询数据库中存在的字段
    queryBuilder.select([
      "dept.id",
      "dept.name",
      "dept.parentId",
      "dept.treePath",
      "dept.sort",
      "dept.status",
      "dept.createTime",
      "dept.updateTime",
      "dept.deleted"
    ]);
    queryBuilder.where("dept.deleted = :deleted", { deleted: 0 });

    if (keyword) {
      queryBuilder.andWhere("dept.name LIKE :keyword", { keyword: `%${keyword}%` });
    }

    if (status !== undefined && status !== null) {
      queryBuilder.andWhere("dept.status = :status", { status: Number(status) });
    }

    queryBuilder.orderBy("dept.sort", "ASC");
    const deptList = await queryBuilder.getMany();
    return this.buildDeptTree(deptList);
  }

  /**
   * 查询部门下拉树形列表
   */
  async findAllOptions() {
    // 只查询需要的字段，避免查询不存在的字段
    const depts = await this.deptRepository.find({
      select: ["id", "name", "parentId", "sort"],
      where: { deleted: 0 },
      order: { sort: "ASC" },
    });
    return this.buildOptionsTree(depts);
  }

  /**
   * 创建部门
   */
  async create(createDeptDto: CreateDeptDto) {
    const treePath = await this.buildTreePath(createDeptDto.parentId);
    // 创建实体时不包含数据库中不存在的字段
    const dept = this.deptRepository.create({
      name: createDeptDto.name,
      parentId: createDeptDto.parentId,
      treePath,
      sort: createDeptDto.sort,
      status: createDeptDto.status,
      createTime: new Date(),
      deleted: 0
    });
    return await this.deptRepository.save(dept);
  }

  /**
   * 获取部门表单
   */
  async getDeptForm(id: number) {
    // 只查询数据库中存在的字段
    return await this.deptRepository.findOne({
      select: [
        "id",
        "name",
        "parentId",
        "treePath",
        "sort",
        "status",
        "createTime",
        "updateTime"
      ],
      where: { id, deleted: 0 },
    });
  }

  /**
   * 编辑部门
   */
  async updateDept(id: number, updateDeptDto: UpdateDeptDto) {
    const dept = await this.deptRepository.findOne({
      where: { id, deleted: 0 },
    });

    if (!dept) {
      return null;
    }

    // 构建更新数据对象，只包含数据库中存在的字段
    const updateData: Partial<SysDept> = {
      name: updateDeptDto.name,
      parentId: updateDeptDto.parentId,
      sort: updateDeptDto.sort,
      status: updateDeptDto.status,
      updateTime: new Date(),
    };

    // 如果更新了父部门ID，重新构建treePath
    if (updateDeptDto.parentId !== undefined) {
      updateData.treePath = await this.buildTreePath(updateDeptDto.parentId);
    }

    // 过滤掉undefined的字段
    Object.keys(updateData).forEach(
      (key) => updateData[key] === undefined && delete updateData[key]
    );

    await this.deptRepository.update(id, updateData);
    // 查询时也只查询存在的字段
    return await this.deptRepository.findOne({ 
      select: [
        "id",
        "name",
        "parentId",
        "treePath",
        "sort",
        "status",
        "createTime",
        "updateTime"
      ],
      where: { id } 
    });
  }

  /**
   * 删除部门
   */
  async deleteDept(id: number) {
    const result = await this.deptRepository.update({ id }, { deleted: 1 });
    return result.affected > 0;
  }

  /**
   * 构建部门树结构
   */
  private buildDeptTree(deptList: SysDept[]): any[] {
    const map: { [key: number]: any } = {};
    const roots: any[] = [];

    deptList.forEach((dept) => {
      map[dept.id] = {
        ...dept,
        children: [],
      };
    });

    deptList.forEach((dept) => {
      if (!dept.parentId || dept.parentId === 0) {
        roots.push(map[dept.id]);
      } else {
        if (map[dept.parentId]) {
          map[dept.parentId].children.push(map[dept.id]);
        }
      }
    });

    return roots;
  }

  /**
   * 构建部门选项树
   */
  private buildOptionsTree(depts: Partial<SysDept>[]): any[] {
    const map: { [key: number]: any } = {};
    const roots: any[] = [];

    depts.forEach((dept) => {
      map[dept.id] = {
        label: dept.name,
        value: dept.id.toString(),
        children: [],
      };
    });

    depts.forEach((dept) => {
      if (!dept.parentId || dept.parentId === 0) {
        roots.push(map[dept.id]);
      } else {
        if (map[dept.parentId]) {
          map[dept.parentId].children.push(map[dept.id]);
        }
      }
    });

    return roots;
  }

  /**
   * 构建部门 treePath
   */
  private async buildTreePath(parentId: number): Promise<string> {
    if (parentId === 0) {
      return "0";
    }
    const parentDept = await this.deptRepository.findOne({
      where: { id: parentId, deleted: 0 },
    });
    return parentDept ? `${parentDept.treePath}/${parentDept.id}` : "0";
  }
}
