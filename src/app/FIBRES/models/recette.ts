import { LocationCarte } from "./location";


export class Recette {
   
    constructor(
        public _id ?: String,
        public statutderecette?: String,
        public nro ?: String,
        public statutprocess ?: String,
        public plaque ?: String,
        public fournisseur ?: String,
        public nodename ?: String,
        public location?: LocationCarte,


    ) { }
    
}