import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProcessService } from '../../services/process.service';
import { FileInfo, ModalInspectionComponent } from '../../_modals/modal-inspection/modal-inspection.component';
import { Process } from 'src/app/_models/process';
import { SiteService } from 'src/app/services/site.service';
import { Site } from 'src/app/_models/site';
import { TypeProcessService } from 'src/app/services/typeprocess.service';
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { ModalController, AlertController, LoadingController } from '@ionic/angular';
import { IonModal } from '@ionic/angular';
import { OverlayEventDetail } from '@ionic/core/components';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PhotoService } from 'src/app/services/services/photo.service';
import { Message } from 'src/app/_models/tache';
import { ProjetService } from 'src/app/services/projet.service';

@Component({
  selector: 'app-inspection',
  templateUrl: './inspections.component.html',
  styleUrls: ['./inspections.component.scss'],
})
export class InspectionComponent implements OnInit {
  @ViewChild(IonModal) modal!: IonModal;
  @ViewChild('fileInput') fileInput!: ElementRef;
  imageUrl: string = '';
  imageBlobUrl: string | null = null;
  siteId: string | null = null;
  process: Process[] = [];
  inspectionProcesses: Process[] = [];
  selectedTypeProcess: Process[] = [];
  addProcess!: Process;
  loading: boolean = true;
  site: Site | null = null;
  currentUser: any;
  processForm: FormGroup;
  ListFileInfo: FileInfo[] = [];
  fileError: boolean = false;
  isModalOpen: boolean = false;
  isLoading: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private processService: ProcessService,
    private modalCtrl: ModalController,
    private siteService: SiteService,
    private authService: AuthenticationService,
    private typeProcessService: TypeProcessService,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private projetService:ProjetService,
    private fb: FormBuilder,
    public photoService: PhotoService,
  ) {
    this.processForm = this.CreateProcessForm();
  }

  ngOnInit() {
    this.siteId = this.route.snapshot.paramMap.get('siteId');
    if (this.siteId) {
      this.fetchProcess();
      this.fetchSite(this.siteId);
      this.getSelectedTypeProcess();
      this.getCurrentUser();
    }
    // const navigation = this.router.getCurrentNavigation();
    // if (navigation?.extras.state && navigation.extras.state['refresh']) {
    //   this.fetchProcess();
    // }
  }

  CreateProcessForm(): FormGroup {
    return this.fb.group({
      description: [''],
      files: this.fb.array([]),
    });
  }

  fetchSite(id: string) {
    this.siteService.getOne(id).subscribe({
      next: (response: any) => {
        this.site = response.data;

      },
      error: (error) => {
        console.log(error);
      },
    });
  }

  fetchProcess(): void {
    this.processService.getAllByTypeId('type', '9').subscribe({
      next: (apiResponse: any) => {
        this.process = apiResponse.data;
        this.filterInspectionProcesses();
        // this.loading = false;
        // console.log('le process',this.process);
        
      },
      error: (err) => {
        console.log(err);
        this.loading = false;
      },
    });
  }

  filterInspectionProcesses(): void {
    this.inspectionProcesses = this.process.filter(
      (p: any) => p.site?.idSite === this.siteId && p.type?.nom === 'INSPECTION'
    );
    this.loading=false
    
  }

  getSelectedTypeProcess() {
    this.typeProcessService.getOne('9').subscribe({
      next: (apiResponse: any) => {
        this.selectedTypeProcess = apiResponse.data;
      },
      error: (err) => {
        console.log(err);
      },
    });
  }
  loadAllProcess(siteId:string | null){
    console.log('teste method',siteId);
    this.processService.getAllBySite((siteId)).subscribe({
      next: (apiResponse: any) => {
        console.log('api response',apiResponse.data);
        
        // this.selectedTypeProcess = apiResponse.data;
      },
      error: (err) => {
        console.log(err);
      },
    });
  }
  getCurrentUser(): void {
    this.currentUser = this.authService.getUser();
  }

  openModal() {
    this.isModalOpen = true;
  }

  async addInspection(data: any) {
    if (this.site) {
      const loading = await this.loadingController.create({
        message: 'Veuillez patienter...',
      });
      await loading.present();
     

      data.files = this.ListFileInfo;
      this.photoService.photos.forEach(photo => {
        const fileControl: FileInfo = {
          name: photo.name,
          type: 'image/jpeg',
          data: photo.data,
        };
        this.ListFileInfo.push(fileControl);
      });
      const inspectionData = {
        description: data.description,
        sites: [this.site],
        priorite: 5,
        date: new Date().toISOString(),
        files:data.files,
        type: this.selectedTypeProcess,
        demandeur: this.currentUser,
        projet: {idProjet: 1267},
       
      };
console.log('les donnes send',inspectionData);
//data.reset()

      this.processService.create(inspectionData).subscribe({
        next: (response: any) => {
          data.description = '';
          this.ListFileInfo = [];
          this.photoService.photos = [];
          if (response.data && response.data.length > 0) {
            this.addProcess = response.data[0];

            // console.log('Response add inspection:', response.data);
            // this.commenterInspection(this.addProcess.idprocess);
            this.goToInspectionDetail(this.addProcess.idprocess);
          } else {
            console.error('Données de réponse invalides');
          }
          loading.dismiss();
        },
        error: (error) => {
          console.error(error);
          loading.dismiss();
        },
      });
    } else {
      console.error('Informations sur le site manquantes');
    }
  }

  goToInspectionDetail(id: number | undefined) {
    if (id !== undefined) {
      this.router.navigate([`/details-inspection/${id}`], { queryParams: { siteId: this.siteId } });
    } else {
      console.error('ID de l\'inspection non défini');
    }
  }

  commenterInspection(idProcess: number | undefined) {
    if (idProcess !== undefined) {
      let data = this.processForm.value;

      data.files = this.ListFileInfo;
      this.photoService.photos.forEach(photo => {
        const fileControl: FileInfo = {
          name: photo.name,
          type: 'image/jpeg',
          data: photo.data,
        };
        this.ListFileInfo.push(fileControl);
      });

      const newComment: Message = {
        ...data,
        date: new Date().toISOString(),
        emetteur: {
          prenom: this.currentUser.prenom,
          nom: this.currentUser.nom,
          email: this.currentUser.email,
        },
      };

      this.processForm.reset();

      this.processService.commenter(idProcess, newComment).subscribe({
        next: (response: any) => {
          this.ListFileInfo = [];
        },
        error: (error: any) => {
          console.error('Erreur lors de la soumission du commentaire:', error);
        },
      });
    }
  }

  cancel() {
    this.isModalOpen = false;
    this.modal.dismiss(null, 'cancel');
  }

  confirm() {
    if (this.processForm.valid) {
     
      this.modal.dismiss(this.processForm.value, 'confirm');
      this.processForm.reset()
    
    } else {
      console.log('Formulaire invalide');
    }
  }
// async addProcess() {
    //   const alert = await this.alertController.create({
    //     header: 'Confirmation',
    //     message: 'Êtes-vous sûr de vouloir ajouter une nouvelle inspection ?',
    //     buttons: [
    //       {
    //         text: 'Annuler',
    //         role: 'cancel',
    //         cssClass: 'secondary',
    //         handler: () => {
    //           // console.log('Ajout annulé');
    //         }
    //       }, {
    //         text: 'Confirmer',
    //         handler: () => {
    //           if (this.site) {
    //             const inspectionData = {
    //               description: this.site.nomSite,
    //               sites: [this.site],
    //               date: new Date().toISOString(),
    //               type: this.selectedTypeProcess,
    //               demandeur: this.currentUser,
    //               priorite: 5,
    //               projet: {
    //                 idProjet: 1267
    //               }
    //             };
    //             // console.log('Données envoyées au backend:', inspectionData);
    //             this.processService.create(inspectionData).subscribe((response: any) => {
    //               // console.log('response create process', response.data);

    //               this.goToInspectionDetail(response.data[0].idprocess)
    //               this.filterInspectionProcesses();
    //             });
    //           }
    //         }
    //       }
    //     ]
    //   });
  
    //   await alert.present();
    // }
  // goToInspectionDetail(inspectionId: number | undefined) {
  //   if (inspectionId !== undefined) {
  //     this.router.navigate(['/inspection-detail', inspectionId], { queryParams: { siteId: this.siteId } });
  //   } else {
  //     console.error('Inspection ID is undefined');
  //   }
  // }confi
  onWillDismiss(event: Event) {
    const ev = event as CustomEvent<OverlayEventDetail<string>>;
    if (ev.detail.role === 'confirm') {
      // console.log('donnes test');
      this.isModalOpen=false
      this.addInspection(ev.detail.data);
    }
  }

  get files(): FormArray {
    return this.processForm.get('files') as FormArray;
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

  addPhotoToGallery() {
    this.photoService.addNewToGallery();
  }

  triggerFileInput() {
    this.fileInput.nativeElement.click();
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'En cours':
        return 'pause-circle-outline';
      case 'Terminé':
        return 'checkmark-circle-outline';
      case 'Annulé':
        return 'close-circle-outline';
      default:
        return 'alert-circle-outline';
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'En cours':
        return 'warning';
      case 'Terminé':
        return 'success';
      case 'Annulé':
        return 'danger';
      default:
        return 'medium';
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'en attente':
        return 'text-warning';
      case 'cloture':
        return 'text-success';
      case 'rejete':
        return 'text-danger';
      default:
        return '';
    }
  }

  goBack() {
    // this.location.back();
    // // Ici, vous pouvez ajouter du code pour mettre à jour la page de retour
    // this.updateReturnPage();
    this.router.navigate(['/site-detail', this.siteId])
  }
  

  projets: any[] = []; // chargés depuis un service
filteredProjets: any[] = [];
selectedProjet: any = null;

domaines: any[] = [];
filteredDomaines: any[] = [];
selectedDomaine: any = null;

// filtre dynamique projet
filterProjet(term: string) {
  this.filteredProjets = this.projets.filter(p =>
    p.nom.toLowerCase().includes(term.toLowerCase())
  );
}
selectProjet(projet: any) {
  this.selectedProjet = projet;
  this.processForm.patchValue({ projetId: projet.id });
}

// filtre dynamique domaine
filterDomaine(term: string) {
  this.filteredDomaines = this.domaines.filter(d =>
    d.nom.toLowerCase().includes(term.toLowerCase())
  );
}
selectDomaine(domaine: any) {
  this.selectedDomaine = domaine;
  this.processForm.patchValue({ domaineId: domaine.id });
}
}
