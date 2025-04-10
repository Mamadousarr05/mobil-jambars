import { Zone } from '../_models/zone';


export const STATUTS: any = [
  {
    label: 'Suspendu',
    valeur: 'Suspendu',
  },
  {
    valeur: 'Plannifié',
    label: 'Plannifié',
  },
  {
    label: 'Mise à jour en cours',
    valeur: 'Mise à jour en cours',
  },
  {
    label: 'En service',
    valeur: 'En service',
  },
  {
    label: 'En négociation',
    valeur: 'En négociation',
  },
  {
    label: 'En construction',
    valeur: 'En construction',
  },

  {
    label: 'Démonté',
    valeur: 'Démonté',
  },

  {
    label: 'Bloque Nego',
    valeur: 'Bloque Nego',
  },
  {
    label: 'Arrêté',
    valeur: 'Arrêté',
  },
  {
    label: 'Annulé',
    valeur: 'Annulé',
  },

  {
    label: 'En test',
    valeur: 'En test',
  },
];

export const ZONE: Zone[] = [
  {
    idzone: 1011,
    nom: 'Dakar Zone 1',
  },
  {
    idzone: 1012,
    nom: 'Dakar Zone 2',
  },
  {
    idzone: 1013,
    nom: 'Dakar Zone 3',
  },
  {
    idzone: 1021,
    nom: 'Thies',
  },
  {
    idzone: 1031,
    nom: 'Diourbel',
  },
  {
    idzone: 1041,
    nom: 'Louga',
  },
  {
    idzone: 1051,
    nom: 'SAINT Louis',
  },
  {
    idzone: 1061,
    nom: 'Tamba',
  },
  {
    idzone: 1071,
    nom: 'Kaolack',
  },
  {
    idzone: 1081,
    nom: 'Ziguinchor',
  },
  {
    idzone: 1091,
    nom: 'Matam',
  },
];

export const NAV_MENU_FIBRE = [
  {
    title: 'Accueil',
    icon: 'home-outline',
    route: '/home'
  },{
  title: 'Dashboard',
  icon: 'stats-chart-outline',
  route: '/fibres/home'
},
{
  title: 'Plaques',
  icon: 'grid-outline',
  route: '/fibres/data'
}/*,
{
  title: 'Carte',
  icon: 'map-outline',
  route: '/fibre/carte'
}*/


];
export const NAV_MENU_NUR = [
  {
    title: 'Accueil',
    icon: 'home-outline',
    route: '/home'
  },
  {
    title: 'Dashboard',
    icon: 'stats-chart-outline',
    route: '/nur/dashboard'
  },
  {
    title: 'Sites',
    icon: 'grid-outline',
    route: '/nur/sites'
  }
]; 