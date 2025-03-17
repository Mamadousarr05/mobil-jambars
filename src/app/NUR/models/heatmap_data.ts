export interface HeatmapModel {
    daysRange: DaysRange[][]
    daysRangeExclus: any[][]
  }
  
  export interface DaysRange {
    date: string
    nur: number
  }
  