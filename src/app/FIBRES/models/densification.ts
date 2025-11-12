import { LocationCarte } from "./location";
import { OccupationPBO } from "./OccupationPBO";

export class Densifications {
   

    constructor(
        public _id ?: String,
        public ordernr?: number,
        public datedeleveedereserve ?: String,
        public zonedrv ?: String,
        public plaque ?: String,
        public programme ?: String,
        public statutpbo ?: String,
        public validation ?: String,
        public libelleequipement ?: String,
        public statutprocess ?: String,
        public location_dens?: LocationCarte,
        public occupation_pbo? : OccupationPBO

    ) { }
    
}