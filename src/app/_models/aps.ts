import { User } from "./user";

export interface Aps{
    id?:number;
    latitude:number;
    longitude:number;
    altitude:number;
    type:string;
    bailleur:User;
    type_bailleur?:string;
    commentaire?:string;
   statut?:string,
   note:number,
   nomSite:string,
   type_propriete:string,
   duree_contrat:string,
   surface:string,
   titre_propriete:string,
  prix:string,
  type_contrat:string,


}