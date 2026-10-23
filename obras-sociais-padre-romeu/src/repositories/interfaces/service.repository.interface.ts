export interface CreateServiceInput {
  activityId: number;
  recipientId?: number;
  serviceDate: Date;
  notes?: string;
}

export interface ServiceWithPastoral {
  pastoralId: number;
  pastoralName: string;
  serviceDate: Date;
}

export interface Service {
  id: number;
  activityId: number;
  recipientId: number | null;
  serviceDate: Date;
  notes: string | null;
}

export interface IServiceRepository {
  create(data: CreateServiceInput): Promise<Service>;
  findByRecipient(recipientId: number): Promise<Service[]>;
  findByActivity(activityId: number): Promise<Service[]>;
  delete(id: number): Promise<void>;

  // NOVO — RN06: todos os atendimentos do recipient, já com a pastoral de cada um.
  findByRecipientWithPastoral(recipientId: number): Promise<ServiceWithPastoral[]>;

  // NOVO — RN08/RN09: atendimentos de UMA pastoral num período, numa query só
  // (em vez de buscar atividade por atividade e juntar na mão).
  findByPastoralAndPeriod(pastoralId: number, start: Date, end: Date): Promise<Service[]>;
}