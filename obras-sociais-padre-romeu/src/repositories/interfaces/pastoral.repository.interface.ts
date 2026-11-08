import type { EnrollmentMode } from "@/business-rules/services-status.rules";

export interface CreatePastoralInput {
  name: string;
  description?: string;
  areaOfWork?: string;
  coordinatorId: number;
  enrollmentMode?: EnrollmentMode;
  capacity?: number | null;
  absenceLimitMonths?: number;
  justificationPreventsLoss?: boolean;
  serviceLimitPerActivity?: number | null;
}

export interface UpdatePastoralInput {
  name?: string;
  description?: string;
  areaOfWork?: string;
  coordinatorId?: number;
  enrollmentMode?: EnrollmentMode;
  capacity?: number | null; // null remove o limite
  absenceLimitMonths?: number;
  justificationPreventsLoss?: boolean;
  serviceLimitPerActivity?: number | null; // null remove o limite
}

export interface Pastoral {
  id: number;
  name: string;
  description: string | null;
  areaOfWork: string | null;
  coordinatorId: number;
  coordinator: { user: { name: string } };
  enrollmentMode: EnrollmentMode;
  capacity: number | null;
  absenceLimitMonths: number;
  justificationPreventsLoss: boolean;
  serviceLimitPerActivity: number | null;
}

export interface IPastoralRepository {
  create(data: CreatePastoralInput): Promise<Pastoral>;
  findById(id: number): Promise<Pastoral | null>;
  findAll(): Promise<Pastoral[]>;
  update(id: number, data: UpdatePastoralInput): Promise<Pastoral>;
  delete(id: number): Promise<void>;
}
