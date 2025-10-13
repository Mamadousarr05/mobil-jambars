import { FichierTraitement } from './fichier';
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
  dateDebutTraitement?: Date;
  dateFinTraitement?: Date;
  commentaire?: string;
  fichiers?: string[]; 
  date_validation?: Date;
  date_cloture?: Date;
  properties?:{
    commentaireTraitement?:string;
    fichiersTraitement?: FichierTraitement[];
  }
}
