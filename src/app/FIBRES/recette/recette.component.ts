import { Component, OnInit } from '@angular/core';
import { RecetteService } from '../services/recette.service';

@Component({
  selector: 'app-recette',
  templateUrl: './recette.component.html',
  styleUrls: ['./recette.component.scss'],
})
export class RecetteComponent implements OnInit {

  isMapReady = false;
  recetteKPI: { total_pbo_recetter: number } = { total_pbo_recetter: 0 };
  loading = false;
  validatedCount: number = 0;
  remainingCount: number = 0;
  lateCount: number = 0;
  todayCount: number = 0;

  constructor(private recetteService: RecetteService) { }

  ngOnInit() {
    setTimeout(() => {
      this.isMapReady = true;
    }, 500);
    this.getKpiRecette();
    this.loadProgressFromStorage();
  }

  getKpiRecette(): void {
    this.recetteService.getRecetteKPI().subscribe(
      (res: any) => {
        this.recetteKPI = res;
        this.initializeProgress();
      },
      (error: any) => {
        console.error('Erreur lors de la récupération du nombre de pbo recetter', error);
        this.loading = false;
      }
    );
  }

  private loadProgressFromStorage(): void {
    const saved = localStorage.getItem('pboValidationProgress');
    if (saved) {
      const progress = JSON.parse(saved);
      this.validatedCount = progress.validatedCount || 0;
      this.lateCount = progress.lateCount || 0;
      this.todayCount = progress.todayCount || 0;
    }
  }

  private initializeProgress(): void {
    if (this.recetteKPI.total_pbo_recetter > 0) {
      this.remainingCount = this.recetteKPI.total_pbo_recetter - this.validatedCount;
      this.saveProgressToStorage();
    }
  }

  private saveProgressToStorage(): void {
    const progress = {
      validatedCount: this.validatedCount,
      lateCount: this.lateCount,
      todayCount: this.todayCount,
      lastUpdated: new Date().toISOString()
    };
    localStorage.setItem('pboValidationProgress', JSON.stringify(progress));
  }

  validatePBO(): void {
    if (this.remainingCount > 0) {
      this.validatedCount++;
      this.remainingCount--;

      if (this.lateCount > 0) {
        this.lateCount--;
      }
      
      if (this.todayCount > 0) {
        this.todayCount--;
      }
      
      this.saveProgressToStorage();
    }
  }

  addLatePBO(): void {
    if (this.remainingCount > 0) {
      this.lateCount++;
      this.saveProgressToStorage();
    }
  }

  addTodayPBO(): void {
    if (this.remainingCount > 0) {
      this.todayCount++;
      this.saveProgressToStorage();
    }
  }

  resetProgress(): void {
    this.validatedCount = 0;
    this.lateCount = 0;
    this.todayCount = 0;
    if (this.recetteKPI.total_pbo_recetter > 0) {
      this.remainingCount = this.recetteKPI.total_pbo_recetter;
    }
    localStorage.removeItem('pboValidationProgress');
  }

  calculateProgress(): number {
    if (!this.recetteKPI.total_pbo_recetter || this.recetteKPI.total_pbo_recetter === 0) {
      return 100;
    }
    const remainingPercentage = (this.remainingCount / this.recetteKPI.total_pbo_recetter) * 100;
    
    return Math.min(Math.round(remainingPercentage), 100);
  }


  getValidatedPercentage(): number {
    if (!this.recetteKPI.total_pbo_recetter || this.recetteKPI.total_pbo_recetter === 0) {
      return 0;
    }
    
    return Math.round((this.validatedCount / this.recetteKPI.total_pbo_recetter) * 100);
  }

  getLateCount(): number {
    return this.lateCount;
  }

  getTodayCount(): number {
    return this.todayCount;
  }

  getRemainingCount(): number {
    return this.remainingCount;
  }
}