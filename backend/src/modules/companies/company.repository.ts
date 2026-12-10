import { PrismaClient } from "@prisma/client";
import { prisma } from "../../db/prisma";
import {
  CompanyDto,
  CompanyStage,
  CompanyState,
  EmployeeRole,
  GameEventDto,
} from "@sim/shared";
import { Company } from "./company.model";

export interface ICompanyRepository {
  findAll(): Promise<Company[]>;
  findById(id: string): Promise<Company | undefined>;
  save(company: Company): Promise<Company>;
  delete(id: string): Promise<boolean>;
}

export class InMemoryCompanyRepository implements ICompanyRepository {
  private readonly storage = new Map<string, CompanyDto>();

  async findAll(): Promise<Company[]> {
    return Array.from(this.storage.values()).map((dto) =>
      Company.rehydrate(dto),
    );
  }

  async findById(id: string): Promise<Company | undefined> {
    const dto = this.storage.get(id);
    return dto ? Company.rehydrate(dto) : undefined;
  }

  async save(company: Company): Promise<Company> {
    this.storage.set(company.id, company.toDto());
    return company;
  }

  async delete(id: string): Promise<boolean> {
    return this.storage.delete(id);
  }
}

export class PrismaCompanyRepository implements ICompanyRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(): Promise<Company[]> {
    const records = await this.prisma.companyRecord.findMany({
      include: {
        employees: true,
        snapshots: { orderBy: { weekNumber: "asc" } },
        dismissals: { orderBy: { createdAt: "desc" } },
      },
      orderBy: { createdAt: "desc" },
    });

    return records.map((record) => this.toDomain(record));
  }

  async findById(id: string): Promise<Company | undefined> {
    const record = await this.prisma.companyRecord.findUnique({
      where: { id },
      include: {
        employees: true,
        snapshots: { orderBy: { weekNumber: "asc" } },
        dismissals: { orderBy: { createdAt: "desc" } },
      },
    });

    return record ? this.toDomain(record) : undefined;
  }

  async save(company: Company): Promise<Company> {
    const dto = company.toDto();
    const warningsJson =
      dto.warnings.length > 0 ? JSON.stringify(dto.warnings) : null;

    await this.prisma.$transaction(async (tx) => {
      await tx.companyRecord.upsert({
        where: { id: dto.id },
        create: {
          id: dto.id,
          name: dto.name,
          stage: dto.stage,
          state: dto.state,
          balance: dto.balance,
          reputation: dto.reputation,
          productQuality: dto.productQuality,
          currentWeek: dto.currentWeek,
          actionsRemaining: dto.actionsRemaining,
          activeEventJson: dto.activeEvent
            ? JSON.stringify(dto.activeEvent)
            : null,
          warningsJson,
        },
        update: {
          name: dto.name,
          stage: dto.stage,
          state: dto.state,
          balance: dto.balance,
          reputation: dto.reputation,
          productQuality: dto.productQuality,
          currentWeek: dto.currentWeek,
          actionsRemaining: dto.actionsRemaining,
          activeEventJson: dto.activeEvent
            ? JSON.stringify(dto.activeEvent)
            : null,
          warningsJson,
        },
      });

      await tx.employeeRecord.deleteMany({ where: { companyId: dto.id } });
      if (dto.employees.length > 0) {
        await tx.employeeRecord.createMany({
          data: dto.employees.map((emp) => ({
            id: emp.id,
            companyId: dto.id,
            name: emp.name,
            role: emp.role,
            salary: emp.salary,
            productivity: emp.productivity,
            satisfaction: emp.satisfaction,
          })),
        });
      }

      await tx.weeklySnapshotRecord.deleteMany({
        where: { companyId: dto.id },
      });
      if (dto.snapshots.length > 0) {
        await tx.weeklySnapshotRecord.createMany({
          data: dto.snapshots.map((snap) => ({
            companyId: dto.id,
            weekNumber: snap.weekNumber,
            revenue: snap.revenue,
            expenses: snap.expenses,
            endingBalance: snap.endingBalance,
            reputation: snap.reputation,
            productQuality: snap.productQuality,
            teamSize: snap.teamSize,
          })),
        });
      }

      await tx.dismissalRecord.deleteMany({
        where: { companyId: dto.id },
      });
      if (dto.dismissals.length > 0) {
        await tx.dismissalRecord.createMany({
          data: dto.dismissals.map((item) => ({
            id: item.id,
            companyId: dto.id,
            weekNumber: item.weekNumber,
            employeeName: item.employeeName,
            role: item.role,
            reason: item.reason,
            createdAt: new Date(item.createdAt),
          })),
        });
      }
    });

    return company;
  }

  async delete(id: string): Promise<boolean> {
    const existing = await this.prisma.companyRecord.findUnique({
      where: { id },
    });
    if (!existing) {
      return false;
    }

    await this.prisma.companyRecord.delete({ where: { id } });
    return true;
  }

  private toDomain(record: {
    id: string;
    name: string;
    stage: string;
    state: string;
    balance: number;
    reputation: number;
    productQuality: number;
    currentWeek: number;
    actionsRemaining: number;
    activeEventJson: string | null;
    warningsJson: string | null;
    employees: Array<{
      id: string;
      name: string;
      role: string;
      salary: number;
      productivity: number;
      satisfaction: number;
    }>;
    snapshots: Array<{
      weekNumber: number;
      revenue: number;
      expenses: number;
      endingBalance: number;
      reputation: number;
      productQuality: number;
      teamSize: number;
    }>;
    dismissals: Array<{
      id: string;
      weekNumber: number;
      employeeName: string;
      role: string;
      reason: string;
      createdAt: Date;
    }>;
  }): Company {
    const dto: CompanyDto = {
      id: record.id,
      name: record.name,
      stage: record.stage as CompanyStage,
      state: record.state as CompanyState,
      balance: record.balance,
      reputation: record.reputation,
      productQuality: record.productQuality,
      currentWeek: record.currentWeek,
      actionsRemaining: record.actionsRemaining,
      employees: record.employees.map((e) => ({
        id: e.id,
        name: e.name,
        role: e.role as EmployeeRole,
        salary: e.salary,
        productivity: e.productivity,
        satisfaction: e.satisfaction,
      })),
      snapshots: record.snapshots.map((s) => ({
        weekNumber: s.weekNumber,
        revenue: s.revenue,
        expenses: s.expenses,
        endingBalance: s.endingBalance,
        reputation: s.reputation,
        productQuality: s.productQuality,
        teamSize: s.teamSize,
      })),
      dismissals: record.dismissals.map((d) => ({
        id: d.id,
        weekNumber: d.weekNumber,
        employeeName: d.employeeName,
        role: d.role as EmployeeRole,
        reason: d.reason,
        createdAt: d.createdAt.toISOString(),
      })),
      warnings: record.warningsJson
        ? (JSON.parse(record.warningsJson) as string[])
        : [],
      activeEvent: record.activeEventJson
        ? (JSON.parse(record.activeEventJson) as GameEventDto)
        : null,
    };

    return Company.rehydrate(dto);
  }
}

export const companyRepository: ICompanyRepository =
  process.env.STORAGE_MODE === "memory"
    ? new InMemoryCompanyRepository()
    : new PrismaCompanyRepository(prisma);
