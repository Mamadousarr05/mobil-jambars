export class Porteur {
    email: string;
    nom: string;
    prenom: string;
    login: string;
    structure: {
      nomService: string;
      emailService: string;
    };
  
    constructor(
      email: string,
      nom: string,
      login: string,
      prenom: string,
      structure: { nomService: string; emailService: string }
    ) {
      this.email = email;
      this.nom = nom;
      this.login = login;
      this.prenom = prenom;
      this.structure = structure;
    }
  }