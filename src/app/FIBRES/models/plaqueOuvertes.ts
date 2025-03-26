export class PlaqueOuvertes {

    constructor(
        public nro_rattachement ?: String,
        public date_livraison?: String,
        public nro_plaque?: String,
        public programme?: String,
        public brin_total?: number,
        public brin_occupe?: number,
        public taux?: number,
        public status_dep?: String,
    ) { }
}
