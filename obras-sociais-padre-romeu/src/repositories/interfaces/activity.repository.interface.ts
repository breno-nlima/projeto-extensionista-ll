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
    update(id: number, data: UpdateActivityInput): Promise<Activity>; // NOVO
    delete(id: number): Promise<void>;

    existsByResponsibleAgent(agentId: number): Promise<boolean>;
}
