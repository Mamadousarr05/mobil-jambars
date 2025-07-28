import { CarteIncident } from "./carteIncident";
import { Ring } from "./ring";

export class Incident {
   

    constructor(
        public _id ?: String,
        public nd_occTime?: String,
        public etat_ligne ?: String,
        public type_incident ?: String,
        public occ_incident_plaque ?: String,
        public cause_incident ?: String,
        public date_heure_alarme ?: String,
        public plaque_occ ?: String,
        public plaque_occ_coupleur ?: String,
        public nd_ ?: String,
        public etat_incident ?: String,
        public date_alarme ?: String,
        public fo_LIBELLE_EQPT_1_AV ?: String,
        public num_BRIN_AM_2 ?: String,
        public fournisseur ?: String,
        public pbo ?: String,
        public plaque ?: String,
        public libelle_RSP_FO ?: String,
        public occurrenceTime_ ?: String,
        public olt ?: String,
        public num_BRIN_AM_3 ?: String,
        public carte?: CarteIncident,
        public ring?: Ring
        
    ) { }
    
}