export interface CreateActivityInput {
  pastoralId: number;
  responsibleAgentId: number;
  activityType?: string;
  title: string;
  dateTime: Date;
  location?: string;
}

export interface Activity {
  id: number;
  pastoralId: number;
  responsibleAgentId: number;
  activityType: string | null;
  title: string;
  dateTime: Date;
  location: string | null;
  dateConfirmedAt: Date | null; // RN18: só atividades com data confirmada geram aviso
}

export interface UpdateActivityInput {
  responsibleAgentId?: number;
  activityType?: string;
  title?: string;
  dateTime?: Date;
  location?: string;
}

export interface IActivityRepository {
  create(data: CreateActivityInput): Promise<Activity>;
  findById(id: number): Promise<Activity | null>;
  findByPastoral(pastoralId: number): Promise<Activity[]>;
  // resetDateConfirmation: zera a confirmação e apaga os avisos já registrados (data mudou).
  update(
    id: number,
    data: UpdateActivityInput,
    options?: { resetDateConfirmation?: boolean }
  ): Promise<Activity>;
  // false se a data já estava confirmada.
  confirmDate(id: number, at: Date): Promise<boolean>;
  delete(id: number): Promise<void>;

  existsByResponsibleAgent(agentId: number): Promise<boolean>;
}