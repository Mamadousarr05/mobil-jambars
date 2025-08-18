import { Files } from './file';
import { Priorite } from './priorite';
import { Projet } from './projet';
import { Site } from './site';
import { Message, Ticket } from './tache';
import { TypeProcess } from './type-process';
import { User } from './user';

export interface Process {
  id?: number;
  idprocess?: number;
  type: TypeProcess;
  nom?: string;
  statut: string;
  description?: string;
  debut?: Date;
  fin?: Date;
  projet?: Projet;
  site: Site;
  taches: Ticket[];
  demandeur: User;
  messages:Message[];
  porteur: User;
  imageUrls?: string[];
  priorite: Priorite;
  files:Files[],
}
