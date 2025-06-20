import { ListeND } from "./liste_nd";
import { LocationCarte } from "./location";
import { OccupationPBO } from "./OccupationPBO";

export class Carte {
   

    constructor(
        public _id ?: String,
        public codeequipement?: number,
        public typedéquipement ?: String,
        public ordertype ?: String,
        public plaque ?: String,
        public programme ?: String,
        public statutpbo ?: String,
        public datederecette ?: String,
        public libelleequipement ?: String,
        public location?: LocationCarte,
        public occupation_pbo? : OccupationPBO,
        public liste_nd? : ListeND

    ) { }
    
}