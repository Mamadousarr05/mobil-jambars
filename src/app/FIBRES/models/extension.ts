import { LocationCarte } from "./location";

export class Extension {
   
    constructor(
        public _id ?: String,
        public plaque?: number,
        public nombrededemande ?: String,
        public commune ?: String,
        public region ?: String,
        public fournisseur ?: String,
        public statutprocess ?: String,
        public programme ?: String,
        public pbosature ?: String,
        public location_ext?: LocationCarte,
    ) { }
    
}