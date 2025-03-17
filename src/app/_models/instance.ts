import { Equipe } from './equipe';
import { Projet } from './projet';
import { Ticket } from './tache';

export interface Instance {
  idinstance: number;
  nominstance: string;
  animateurs: string;
  type: string | null;
  domaine: string;
  equipe: Equipe;
  responsable: {
    email: string;
    nom: string;
    prenom: string;
    login: string;
    structure: {
      nomService: string;
      emailService: string | null;
    };
  };
  projet?: Projet;
  tickets?: Ticket;
  requiredFile?: string;
}
