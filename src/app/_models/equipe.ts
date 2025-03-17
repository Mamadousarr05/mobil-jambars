import { User } from "./user";

export interface Equipe{
   nom:string;
   description:string;
   responsable:User;
   membres:User[]


}