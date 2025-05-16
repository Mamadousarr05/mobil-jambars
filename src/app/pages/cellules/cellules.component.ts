import { Component, OnInit } from '@angular/core';
import { CelluleService } from 'src/app/services/cellule.service';

@Component({
  selector: 'app-cellules',
  templateUrl: './cellules.component.html',
  styleUrls: ['./cellules.component.scss'],
})
export class CellulesComponent  implements OnInit {

  constructor(private celluleService:CelluleService) { }

  selectedTechnos: string[] = ['2G', '3G', '4G', '5G'];
  selectedDate: string = '';
  
  ngOnInit() {
    const today = new Date();
    this.selectedDate = today.toISOString().split('T')[0]; // Format YYYY-MM-DD
    this.loadCelluleDashboard();
  }
  
 stats:any
 getConstructeursByTech(tech: string): any[] {
  if (!this.stats || !Array.isArray(this.stats)) return [];
  return this.stats.filter((s: any) => s.technologie?.toUpperCase() === tech.toUpperCase());
}

getTechGradient(tech: string): string {
  switch (tech.toUpperCase()) {
    case '2G': return 'linear-gradient(135deg, #34d399, #059669)';       // Vert
    case '3G': return 'linear-gradient(135deg, #60a5fa, #2563eb)';       // Bleu
    case '4G': return 'linear-gradient(135deg, #fbbf24, #f59e0b)';       // Jaune/orangé
    case '5G': return 'linear-gradient(135deg, #f87171, #dc2626)';       // Rouge/rose
    default: return 'linear-gradient(135deg, #a1a1aa, #52525b)';         // Gris neutre
  }
}

getTotalByTech(tech: string): number {
  const data = this.getConstructeursByTech(tech);
  return data.reduce((sum, item) => sum + (item.count || 0), 0);
}






 loadCelluleDashboard(): void {
  const params = {};
  this.celluleService
    .getCellulesDashboard(this.selectedTechnos, this.selectedDate, params)
    .subscribe({
      next: (res: any) => {
        this.stats = res.data || [];
        console.log('data',this.stats);
        
      },
      error: err => console.error(err)
    });
}


}
