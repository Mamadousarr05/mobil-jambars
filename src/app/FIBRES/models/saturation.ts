import { LocationCarte } from "./location";


export class Saturation {
   

    constructor(
        public _id ?: String,
        public current_date?: String,
        public nro ?: String,
        public numero_DU_CLIENT ?: String,
        public plaque ?: String,
        public coordonnee_DUCLIENT ?: String,
        public nometprenonduclient ?: String,
        public numero_DE_DEMANDE ?: String,
        public agence ?: String,
        public statut ?: String,
        public date_ENR ?: String,
        public k_IRFIBRE ?: String,
        public saturation ?: String,
        public location_client?: LocationCarte,


    ) { }
    
}