export class OccupationPBO {
   

    constructor(
        public fichier ?: String,
        public commune?: number,
        public semaine ?: String,
        public alias ?: String,
        public plaque ?: String,
        public type_EQPT ?: String,
        public nro ?: String,
        public nb_BRIN_OCC ?: number,
        public libelle_EQPT ?: String,
        public total_BRIN ?: number,
        public taux_OCCUP__ ?: number,
        public ss_RESEAU ?: String,
        public quartier ?: String,
        public nom_EQPT ?: String,
    ) { }
    
}