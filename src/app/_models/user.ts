import { Structure } from './structure';

export interface User {
  email: string;
  nom?: string;
  prenom?: string;
  structure?: Structure;
  numero?: number;
  adresse?:string;
  type?: string;
  
}
