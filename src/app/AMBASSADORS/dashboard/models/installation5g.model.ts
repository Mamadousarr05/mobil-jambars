export interface Installation5G {
  id: string;
  numDemande: string;
  nomClient: string;
  prenomClient: string;
  telClient: string;
  adresseClient: string;
  eligibilite: string;
  ND: string;
  upload: number;
  latitude: number;
  longitude: number;
  distance: number;
  download: number;
  techno: string;
  PCI: number;
  RSRP: number;
  RSRQ: number;
  Band: number;
  ARFCN: number;
  NCI: number;
  DBM: number;
  ping: number;
  RSSI: number;
  TAC: number;
  SNR: number;
  CID: number;
  typeModem: string;
  IMSI: string;
  cellule: string;
  marche: string;
  numSerie: string;
  dateInstallation: string | Date;
  commentaire?: string;
  ambassadorId: string;
}

export interface Installation5GCreateRequest {
  numDemande: string;
  nomClient: string;
  prenomClient: string;
  telClient: string;
  adresseClient: string;
  eligibilite: string;
  ND: string;
  upload: number;
  latitude: number;
  longitude: number;
  distance: number;
  download: number;
  techno: string;
  PCI: number;
  RSRP: number;
  RSRQ: number;
  Band: number;
  ARFCN: number;
  NCI: number;
  DBM: number;
  ping: number;
  RSSI: number;
  TAC: number;
  SNR: number;
  CID: number;
  typeModem: string;
  IMSI: string;
  cellule: string;
  marche: string;
  numSerie: string;
  dateInstallation: string | Date;
  commentaire?: string;
  ambassadorId: string;
}

export interface TechnicianRanking {
  rank: number;
  ambassadorId: string;
  ambassadorName: string;
  department: string;
  installationsCount: number;
  lastInstallationDate?: Date;
}

export interface Cell5G {
  id: string;
  techno: string;
  nameSite: string;
  cellName: string;
  properties: {
    physicalCellId5G: number;
    localCellId: number;
    tac5G: number;
    band: number;
    enodeBId: number;
    earfcn: number;
  };
  latitude: number;
  longitude: number;
}