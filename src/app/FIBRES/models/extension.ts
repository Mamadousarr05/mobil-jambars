import { LocationCarte } from "./location";
import { OccupationPBO } from "./OccupationPBO";

export class Extension {
   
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
           public location_ext?: LocationCarte,
           public occupation_pbo? : OccupationPBO
   
       ) { }
       
    
}