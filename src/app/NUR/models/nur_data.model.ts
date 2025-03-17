export class NurData {
    public dayRange?: DayRange[]
    public hourly?: Hourly
    public today?:Today
  }
  
  export class DayRange {
    public date?: string
    public nur?: number
  }
  
  export class Today{
    public date?: string
    public nur?: number


  }
  export class Hourly {
    public nurByHour?: NurByHour[]
    public nurByHourExclus?: any[]
    public sites?: Site[]
    public seuil?: number
  }
  
  export interface NurByHour {
    date: string
    nur: number
  }
  
  export class Site {
    public id?: string
    public date?: string
    public nur?: number
    public cellHS?: number
    public periode?: string
    public siteId?: string
    public duree?: number
    public site?: Site2
  }
  
  export class Site2 {
    public id?: string
    public name?: string
    public oss?: string
    archiActivation?: string; // Corrigé
  archiCible?: string;      // Corrigé
  }
  
