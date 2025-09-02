import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Aps } from 'src/app/_models/aps';
import * as XLSX from 'xlsx';
import { FileInfo } from 'src/app/_modals/modal-inspection/modal-inspection.component';
import { PhotoService } from 'src/app/services/services/photo.service';
import { ToastController } from '@ionic/angular';
import { FileService } from 'src/app/services/services/file.service';
import { SiteService } from 'src/app/services/site.service';

@Component({
  selector: 'app-details-candidats',
  templateUrl: './details-candidats.component.html',
  styleUrls: ['./details-candidats.component.scss'],
})
export class DetailsCandidatsComponent implements OnInit {
  apsForm: FormGroup;
  @ViewChild('fileInput') fileInput!: ElementRef;
  selectedViewType: string = '';
  aps: any | null = null;
  siteId: string | null = null;
  ListFileInfo: FileInfo[] = [];
  fileError: boolean = false;
  showFileOptions: boolean = false;
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private photoService: PhotoService,
    private toastController: ToastController,
    private siteService:SiteService,
    private fileService: FileService
  ) {
    this.apsForm = this.createCandidateForm();
  }

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      let id = params.get('id');
      this.siteId = params.get('siteId');
    });
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras.state as { aps: Aps };
    this.aps = state?.aps;
    // console.log(this.aps);

    if (!this.aps) {
      const apsId = this.route.snapshot.paramMap.get('id');
      // Fallback in case of a direct access without state
      this.fetchApsDetail(apsId);
    }
  }


onCaptureTypeChange(event: any) {
  this.selectedViewType = event.detail.value;
}

async addPhotoToGallery() {
  if (!this.selectedViewType) {
    this.showToast('Veuillez sélectionner un type de vue avant de capturer une image.', 'top');
    return;
  }

  try {
    const photo = await this.photoService.addNewToGallery();
    const fileName = this.generateFileName(this.selectedViewType);

    const fileControl: FileInfo = {
      name: fileName,
      type: 'image/jpeg',
      data: photo.data,
    };

    this.ListFileInfo.push(fileControl);
  } catch (error) {
    console.error('Erreur de capture :', error);
    this.showToast('Erreur lors de la capture d\'image.', 'top');
  }
}





 
  //generer le nom du fichier
 
 


  fetchApsDetail(apsId: string | null) {
    // Your existing logic to fetch APS detail if aps is not available from state
  }
  downloadFichier(nomFichier: string, apsData: Aps[]) {
    const flattenedData = this.flattenApsData(apsData);
    const worksheet = XLSX.utils.json_to_sheet(flattenedData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, nomFichier);
    XLSX.writeFile(workbook, nomFichier + '.xlsx');
  }

  flattenApsData(apsData: Aps[]): any[] {
    return apsData.map((aps) => ({
      id: aps.id,
      latitude: aps.latitude,
      longitude: aps.longitude,
      altitude: aps.altitude,
      type: aps.type,
      bailleurNom: aps.bailleur.nom,
      bailleurPrenom: aps.bailleur.prenom,
      bailleurEmail: aps.bailleur.email,
      type_bailleur: aps.type_bailleur,
      commentaire: aps.commentaire,
      statut: aps.statut,
      note: aps.note,
      nomSite: aps.nomSite,
      type_propriete: aps.type_propriete,
      duree_contrat: aps.duree_contrat,
      surface: aps.surface,
      titre_propriete: aps.titre_propriete,
      prix: aps.prix,
      type_contrat: aps.type_contrat,
    }));
  }
  createCandidateForm(): FormGroup {
    return this.fb.group({
      files: this.fb.array([]),
    });
  }

  presentFileOptions() {
    this.showFileOptions = !this.showFileOptions; // Afficher/masquer les options
  }

 

  uploadFilesToAps() {
  if (!this.aps?.id || this.ListFileInfo.length === 0) {
    this.showToast('Aucune image à envoyer.', 'bottom');
    return;
  }

  this.siteService.uploadApsFiles(this.aps.id, this.ListFileInfo).subscribe(
    (res:any) => {
      // console.log('response',res);
      
      this.showToast('Images envoyées avec succès.', 'bottom');
      this.ListFileInfo = [];
    },
   (err:any) => {
      console.error(err);
      this.showToast("Erreur lors de l'envoi des images", 'bottom');
    },
  );
}


  private generateFileName(viewType: string): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    return `${viewType}_${year}${month}${day}_${hours}${minutes}${seconds}.jpeg`;
  }

  async showToast(message: string, position: string) {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
    });
    toast.present();
  }
  // downloadFichier(nomFichier: string, data: any) {
  //   const worksheet = XLSX.utils.json_to_sheet([data]);
  //   const workbook = XLSX.utils.book_new();
  //   XLSX.utils.book_append_sheet(workbook, worksheet, nomFichier);

  //   // Customizing the Excel File
  //   XLSX.utils.sheet_add_aoa(worksheet, [
  //     ['Clé', 'Valeur']
  //   ], { origin: 'A1' });

  //   const dataArray = Object.entries(data).map(([key, value]) => [key, value]);
  //   XLSX.utils.sheet_add_aoa(worksheet, dataArray, { origin: 'A2' });

  //   // Adjust column width
  //   const wscols = [
  //     { wch: 20 },
  //     { wch: 30 }
  //   ];
  //   worksheet['!cols'] = wscols;

  //   XLSX.writeFile(workbook, nomFichier + '.xlsx');
  // }

  downloadApsDetails() {
    if (this.aps) {
      const apsData: any[] = [this.aps];
      this.downloadFichier('aps-details', apsData);
    }
  }
  triggerFileInput() {
    this.fileInput.nativeElement.click();
  }
  onFileSelectedTest(files: FileList, formGroup: FormGroup) {
    const filesArray = formGroup.get('files') as FormArray;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        const fileControl: FileInfo = {
          name: file.name,
          type: file.type,
          data: base64String,
        };
        this.ListFileInfo.push(fileControl);
        filesArray.push(this.fb.control(fileControl, Validators.required));
      };
      reader.onerror = (error) => {
        console.error('Erreur lors de la lecture du fichier:', error);
      };
    });
    this.fileError = false;
  }

  removeFile(index: number) {
    this.ListFileInfo.splice(index, 1);
    this.files.removeAt(index);
    if (this.ListFileInfo.length === 0) {
      this.fileError = true;
    }
  }

  get files(): FormArray {
    return this.apsForm.get('files') as FormArray;
  }
  saveData(){
    // Save the form data to your backend here.
    // console.log(this.apsForm.value);
    if (this.aps) {
      this.fileService.addFile(this.apsForm.value,this.aps.id).subscribe((response:any)=>{
        // console.log(response);
      })
    }
   
  }
}
