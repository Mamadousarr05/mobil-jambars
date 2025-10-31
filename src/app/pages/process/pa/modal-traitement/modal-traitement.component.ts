import { Component } from '@angular/core';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-modal-traitement',
  template: `
  
    <div class="popup-container">
      
      <!-- Header simple -->
      <div class="popup-header">
        <h3 class="popup-title">Traiter l'action</h3>
        <button class="close-btn" (click)="dismiss()">×</button>
      </div>

      <!-- Contenu -->
      <div class="popup-content">
        
        <!-- Commentaire -->
        <div class="form-group">
          <label class="form-label">Commentaire</label>
          <textarea 
            [(ngModel)]="commentaire" 
            placeholder="Décrivez le traitement..." 
            rows="2"
            maxlength="200"
            class="form-textarea">
          </textarea>
          <div class="char-counter">{{commentaire?.length || 0}}/200</div>
        </div>

        <!-- Fichiers -->
        <div class="form-group">
          <div class="files-header">
            <label class="form-label">Fichiers joints</label>
            <button class="add-btn" (click)="fileInput.click()">
              + Ajouter
            </button>
          </div>

          <input 
            #fileInput
            type="file" 
            multiple 
            (change)="onFileSelected($event)"
            style="display: none" 
            accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.zip" />

          <!-- Liste des fichiers -->
          <div *ngIf="fichiers.length > 0" class="files-list">
            <div class="file-chips">
              <div *ngFor="let fichier of fichiers; let i = index" 
                   class="file-chip"
                   [style.background]="getFileColor(fichier) + '20'"
                   [style.border-color]="getFileColor(fichier)">
                <span class="file-icon">{{getFileEmoji(fichier)}}</span>
                <span class="file-name">{{getShortFileName(fichier.name)}}</span>
                <button class="chip-remove" (click)="removeFile(i)">×</button>
              </div>
            </div>

            <!-- Bouton tout supprimer -->
            <button *ngIf="fichiers.length > 1" 
                    class="clear-all-btn"
                    (click)="clearAllFiles()">
              Tout supprimer
            </button>

            <!-- Aperçu images -->
            <div *ngIf="hasImages()" class="images-preview">
              <div *ngFor="let fichier of getImageFiles(); let i = index" 
                   class="image-item">
                <img [src]="getImagePreview(fichier)" [alt]="fichier.name">
                <button class="image-remove" (click)="removeFile(i)">×</button>
              </div>
            </div>
          </div>

          <!-- Message vide -->
          <div *ngIf="fichiers.length === 0" class="empty-state">
            <span class="empty-icon">📎</span>
            <span class="empty-text">Aucun fichier sélectionné</span>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="popup-footer">
        <button class="cancel-btn" (click)="dismiss()">Annuler</button>
        <button class="submit-btn" 
                (click)="traiter()" 
                [disabled]="!commentaire && fichiers.length === 0"
                [class.disabled]="!commentaire && fichiers.length === 0">
          Traiter
        </button>
      </div>

    </div>
  `,
  styleUrls: ['./modal-traitement.component.scss'],
})
export class ModalTraitementComponent {

  commentaire: string = '';
  fichiers: File[] = [];

  constructor(private modalCtrl: ModalController) {}

  onFileSelected(event: any) {
    const files: FileList = event.target.files;
    if (files && files.length > 0) {
      const newFiles = Array.from(files).slice(0, 3 - this.fichiers.length);
      this.fichiers = [...this.fichiers, ...newFiles];
    }
  }

  removeFile(index: number) {
    this.fichiers.splice(index, 1);
  }

  clearAllFiles() {
    this.fichiers = [];
  }

  // Méthodes d'affichage
  getFileEmoji(file: File): string {
    const type = file.type;
    if (type.startsWith('image/')) return '🖼️';
    if (type.includes('pdf')) return '📄';
    if (type.includes('word') || type.includes('document')) return '📝';
    if (type.includes('excel') || type.includes('spreadsheet')) return '📊';
    return '📎';
  }

  getFileColor(file: File): string {
    const type = file.type;
    if (type.startsWith('image/')) return '#10dc60';
    if (type.includes('pdf')) return '#f04141';
    if (type.includes('word') || type.includes('document')) return '#3880ff';
    return '#92949c';
  }

  getShortFileName(filename: string): string {
    if (filename.length > 12) {
      return filename.substring(0, 10) + '...';
    }
    return filename;
  }

  hasImages(): boolean {
    return this.fichiers.some(file => file.type.startsWith('image/'));
  }

  getImageFiles(): File[] {
    return this.fichiers.filter(file => file.type.startsWith('image/'));
  }

  getImagePreview(file: File): string {
    return URL.createObjectURL(file);
  }

  traiter() {
    this.modalCtrl.dismiss({
      commentaire: this.commentaire,
      fichiers: this.fichiers
    });
  }

  dismiss() {
    this.modalCtrl.dismiss();
  }
}