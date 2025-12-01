import { Files } from './file';
import { Instance } from './instance';
import { Porteur } from './porteur';
import { Process } from './process';
import { Projet } from './projet';
import { Site } from './site';
import { User } from './user';

export interface Ticket {
  idticket: number;
  reference: string;
  objet: string;
  description: string;
  projet: Projet;
  site: Site;
  process: Process;
  porteur: Porteur;
  //initiateur: Utilisateur;
  instance: Instance;
  debut: Date;
  priseEnCharge: Date;
  finprevue: Date;
  finRevue: Date;
  realisee: Date;
  statut: string;
  domaine: string;
  ticketPrecedant?: number;
  ticket_suivant?: Ticket[];
  messages: Message[];
}

export interface Message {
  idmessage:number
  commentaire: string;
  date: Date;
  emetteur: Porteur;
  files: Files[];
  statut: string;
  messageResponses: Message[]
}
