export interface CreateServiceInput {
  activityId: number;
  recipientId?: number;
  serviceDate: Date;
  notes?: string;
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
}