export interface NurRegion {
    dayRange: DayRange[];
    hourly: Hourly;
    today: Today;
}
export interface DayRange {
    date: string;
    nur: number;
}

export interface Today {
    date: string;
    nur: number;
}

export interface Hourly {
    nurByHour: NurByHour[];
    nurByHourExclus: any[];
    sites: Site[];
    seuil: number;
    regions: Region[]; // Déplacer "regions" à l'intérieur de "hourly"
}

export interface NurByHour {
    date: string;
    nur: number;
}

export interface Site {
    id: string;
    date: string;
    nur: number;
    cellHS: number;
    periode: string;
    siteId: string;
    duree: number;
    site: Site2;
}

export interface Site2 {
    id: string;
    name: string;
    oss: string;
}

// Updated Region interface to match the provided structure
export interface Region {
    date: string;
    id: string;
    nur: number;
    nur2g: number;
    nur3g: number;
    nur4g: number;
    nur5g: number;
    periode: string;
    region: RegionDetails; // Nested object with id and name
}

export interface RegionDetails {
    id: string;
    name: string;
}
