import { LocationCarte } from "./location";

export class Carte {
   

    constructor(
        public _id ?: String,
        public codeequipement?: number,
        public typedéquipement ?: String,
        public ordertype ?: String,
        public plaque ?: String,
        public location?: LocationCarte,
    ) { }
    
}