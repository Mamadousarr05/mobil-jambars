import { Process } from './process';
import { User } from './user';

export interface Action {
  idAction?: number;
  statut: string;
  action?: string;
  date_creation?: Date;
  demandeur_action: User;
  porteur_action: User;
  process: Process;
}
