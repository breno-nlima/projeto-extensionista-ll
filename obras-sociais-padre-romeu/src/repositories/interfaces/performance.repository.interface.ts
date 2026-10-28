export interface CreatePerformanceInput {
  agentId: number;
  pastoralId: number;
  roleInPastoral?: string;
  startDate: Date;
}

export interface Performance {
  agentId: number;
  pastoralId: number;
  roleInPastoral: string | null;
  startDate: Date;
  endDate: Date | null;
  status: string | null;
}

export interface PastoralMember {
    agentId: number;
    name: string;
    roleInPastoral: string | null;
    startDate: Date;
    endDate: Date | null;
    status: string | null;
}

export interface IPerformanceRepository {
  create(data: CreatePerformanceInput): Promise<Performance>;
  findByKey(agentId: number, pastoralId: number): Promise<Performance | null>;
  findByPastoral(pastoralId: number): Promise<Performance[]>;
  findByAgent(agentId: number): Promise<Performance[]>;
  finish(agentId: number, pastoralId: number): Promise<Performance>;

  findMembersByPastoral(pastoralId: number): Promise<PastoralMember[]>;

  reactivate(
    agentId: number,
    pastoralId: number,
    data: { startDate: Date; roleInPastoral?: string }
  ): Promise<Performance>;
}
