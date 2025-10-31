import { PboProche } from "./pboProche";

export class DemandeFibre {

    constructor(
        public NUMERO_DU_CLIENT?: string,
        public Nometprenonduclient?: string,
        public K_IRFIBRE?: string,
        public NUMERO_DE_DEMANDE?: string,
        public MARCHE?: string,
        public pbo_proche?: PboProche[]
    ) { }
}
