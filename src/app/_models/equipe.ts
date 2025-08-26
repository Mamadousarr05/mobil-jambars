import { User } from "./user";

export interface Equipe{
   id:number;
   nom:string;
   description:string;
   responsable:User;
   membres:User[]


}