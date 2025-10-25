import { Aps } from 'src/app/_models/aps';
import { SiteService } from './../../../services/site.service';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Site } from 'src/app/_models/site';
import { TacheService } from 'src/app/services/tache.service';
import { Ticket } from 'src/app/_models/tache';
import { FileInfo } from 'src/app/_modals/modal-inspection/modal-inspection.component';
import { IonModal, LoadingController, IonContent, Platform } from '@ionic/angular';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { OverlayEventDetail } from '@ionic/core/components';
import { PhotoService } from 'src/app/services/services/photo.service';
import { ToastController } from '@ionic/angular';
import { Geolocation } from '@capacitor/geolocation';
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { ProcessService } from 'src/app/services/process.service';
import { Process } from 'src/app/_models/process';
import { Storage } from '@ionic/storage-angular';


@Component({
  selector: 'app-canditats',
  templateUrl: './candidats.component.html',
  styleUrls: ['./candidats.component.scss'],
})
export class CandidatsComponent implements OnInit {
  // swiperModules = [IonicSlides];
  @ViewChild(IonModal) modal!: IonModal;
  @ViewChild('fileInput') fileInput!: ElementRef;
  candidatForm: FormGroup;
  @ViewChild(IonContent, { static: true }) ionContent!: IonContent;
  isButtonDisabled: boolean = false;
  siteProcesses:Process[]=[]
  selectedViewType: string = '';
  slideOpts = {
    initialSlide: 0,
    speed: 400,
    allowTouchMove: false,
  };
  etages: string[] = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8', 'R9', 'R10'];

  slides: string[] = ['Information du Site', 'Information du Bailleur', 'Information de la Négociation', 'Résumé'];
  currentSlide: string = this.slides[0];
  isBeginning = true;
  isEnd = false;
  aps: any[] = [];
  site!: Site;
  taches!: Ticket;
  siteId: string | null = null;
  isRooftopSelected: boolean = false;
  loading: boolean = true;
  name: string = '';
  fileError: boolean = false;
  ListFileInfo: FileInfo[] = [];
  typeSite: string[] = ['GREENFIELD', 'ROOFTOP'];
  typeBailleur: string[] = ['MAIRIE', 'PRIVE', 'COLOC'];
  typeContrat: string[] = ['bail', 'convention'];
  typePropriete: string[] = [
    'permis d\'occuper',
    'acte administratif',
    'bail',
    'titre foncier',
    'autres',
  ];
  showNego: boolean = false;

  constructor(
    private siteService: SiteService,
    private route: ActivatedRoute,
    private tacheService: TacheService,
    private fb: FormBuilder,
    private loadingCtrl: LoadingController,
    private router:Router,
    public photoService:PhotoService,
    private toastCtrl: ToastController,
    private toastController: ToastController,
    private authentificationservice:AuthenticationService,
    private processService:ProcessService,
    private platform: Platform,
    private storage: Storage
  ) {
    this.candidatForm = this.createCandidateForm();
  }

  ngOnInit() {
    this. getCurrentUser()
    this.siteId = this.route.snapshot.paramMap.get('siteId');
    this.fetchProcesseBySite(this.siteId)
    
     this.fetchApsSite(this.siteId);
    
   
  }
 
  createCandidateForm(): FormGroup {
    return this.fb.group({
      commentaire: [''],
      date: [''],
      properties: this.fb.group({
        aps: this.fb.group({
          latitude: ['', [Validators.required,]],
          longitude: ['', [Validators.required,]],
          altitude: [''],
          commentaire:[''],
          hba: [''],
          etage: [''],
          distance: [''],
          prospecteur: [null],
          redacteur: [this.currentUser],
          type: ['', [Validators.required]],

          bailleur: this.fb.group({
            prix: [''],
            type_contrat: [''],
            duree_contrat: [''],
            surface: [''],
            titre_propriete: [''],
            nomMaire: [''],
            prenomMaire: [''],
            nomChefVillage: [''],
            prenomChefVillage: [''],
            numeroMaire: [''],

            adresseMaire: [''],
            nomAdjointMaire: [''],
            nomPrive: [''],
            occupant: [''],
            numeroOccupant: [''],
            numeroChefVillage: [''],
            prenomPrive: [''],
            emailPrive: [''],
            adressePrive: [''],
            nomColoc: [''],
            adresseColoc: [''],
            numeroColoc: [''],
            emailColoc: [''],
            nom: [''],
            prenom: [''],
            numero: [''],
            adresse: [''],
            email: [''],
            type: ['', [Validators.required]], // Sélection du type de bailleur
          }),
        }),
      }),
      files: this.fb.array([]),
    });
  }

 
  
  currentUser:any
  getCurrentUser(): void {
    this.currentUser = this.authentificationservice.getUser();
    // console.log(this.currentUser);
  }
currentPage:number = 0;
size:number=0
cleanFilters(filters: any): any {
  const cleanedFilters: any = {};
  for (const key in filters) {
    if (filters[key]?.value) { // Garde seulement les filtres avec des valeurs non nulles
      cleanedFilters[key] = filters[key];
    }
  }
  return cleanedFilters;
}
fetchProcesseBySite(siteId: string | null) {
  this.loading = true; // Activer le spinner avant de charger les données
  
  this.processService.getAllBySite(siteId).subscribe({
    next: (apiResponse: any) => {
      this.siteProcesses = apiResponse.data;
      // console.log('process', this.siteProcesses);

      // Trouver le premier processus de type "RECHERCHE SITE"
      const firstRadioProcess = this.siteProcesses.find(
        (process: any) => process.type.nom === 'RECHERCHE SITE'
      );
      if (firstRadioProcess) {
        // Trouver la tâche ayant pour objet "chargement APS"
        const targetTask = firstRadioProcess.taches.find(
          (task: any) => 
            task.objet.toLowerCase() === 'chargement aps' &&
            ['en cours', 'en attente', 'cloture'].includes(task.statut.toLowerCase())
        );
        // console.log('la tache',firstRadioProcess);
        

        if (targetTask) {
          console.log('Tâche cible trouvée:', targetTask);
          this.taches = targetTask; // Stocker la tâche cible pour un usage ultérieur
        } else {
          console.log(
            'Aucune tâche valide (statut "en cours", "en attente", "cloture") avec l\'objet "chargement APS" trouvée dans le processus.'
          );
        }
      } else {
        console.log('Aucun processus de type "RECHERCHE SITE" trouvé.');
      }

      this.loading = false; // Désactiver le spinner après le chargement des données
    },
    error: (error) => {
      console.error('Erreur lors du chargement des processus :', error);
      this.loading = false; // Désactiver le spinner en cas d'erreur
    },
  });
}


// loadTickets(site: Site): void {
//   // Préparer les paramètres pour l'API
//   const prepareParams = (description: string): any => {
//     let filters: any = {
//       'site.nomSite': { value: site?.nomSite, matchMode: 'startsWith' },
//       description: { value: description, matchMode: 'startsWith' },
//     };
//     return { filters: JSON.stringify(filters) };
//   };

//   // Étape 1 : Rechercher avec "chargement aps"
//   const primaryDescription = 'chargement aps';
//   const secondaryDescription = 'charger une APS'; // Remplacez par la seconde description

//   const performSearch = (description: string, fallback: boolean = false) => {
//     const params = prepareParams(description);

//     console.info(`Recherche ${fallback ? 'alternative' : 'primaire'} avec description :`, description);

//     this.tacheService
//       .getTicketByUserEquipes(
//         0, // Page actuelle
//         1, // Taille des résultats par page
//         this.currentUser.email, // Email de l'utilisateur actuel
//         params // Paramètres avec les filtres
//       )
//       .subscribe({
//         next: (response: any) => {
//           if (response && response.data && response.data.content.length > 0) {
//             this.taches = response.data.content[0];
//             console.log(`Tickets trouvés (${fallback ? 'recherche alternative' : 'recherche primaire'}) :`, this.taches);
//           } else if (!fallback) {
//             // Si aucun résultat dans la recherche primaire, effectuer la recherche alternative
//             performSearch(secondaryDescription, true);
//           } else {
//             console.warn('Aucun ticket trouvé après les deux recherches.');
//           }
//         },
//         error: (error) => {
//           console.error(`Erreur lors de la recherche ${fallback ? 'alternative' : 'primaire'} :`, error);
//         },
//       });
//   };

//   // Lancer la recherche primaire
//   performSearch(primaryDescription);
// }

fetchApsSite(siteId: string | null) {
  this.loading = true;

  // Récupérer les APS depuis le backend
  this.siteService.getOne(siteId).subscribe({
    next: async (response: any) => {
      this.site = response.data;

      // Récupérer les APS locaux non envoyés
      const apsNonEnvoyes = await this.getApsNonEnvoyes();

      // Ajouter l'état `envoye: true` aux APS récupérés du backend
      const apsFromBackend = response.data.aps.map((aps: any) => ({
        ...aps,
        envoye: true,
      }));

      // Fusionner les APS locaux non envoyés avec ceux du backend
      this.aps = [...apsNonEnvoyes, ...apsFromBackend];

      // Trier les APS par ID décroissant
      this.aps.sort((a: any, b: any) => (b.id || 0) - (a.id || 0));

      this.loading = false;
      console.log('Données du site', this.site, this.aps);
    },
    error: (error) => {
      console.error('Erreur lors de la récupération des APS :', error);
      this.loading = false;
    },
  });
}
async clearAllApsNonEnvoyes() {
  await this.storage.remove('apsNonEnvoyes');
  // console.log('Tous les APS non envoyés ont été supprimés du localStorage.');
}






 
  async showToast(message: string, position: 'top' | 'middle' | 'bottom') {
    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      position,
      color: 'success',
    });
    toast.present();
  }


  async chargerAps(formValue: any) {
    if (this.taches) {
      const ticketId = this.taches.idticket;

      formValue.properties.aps.prospecteur = this.currentUser;
      formValue.files = this.ListFileInfo;
      formValue.properties.aps.commentaire=formValue.commentaire
  
      // Affichage du loader
      const loading = await this.loadingCtrl.create({
        message: 'Ajout en cours...',
        spinner: 'crescent',
        duration: 10000, // Timeout au cas où l'opération prend trop de temps
      });
      await loading.present();
  
      try {
        // Envoi de l'APS
        const response: any = await this.tacheService.cloturer(ticketId, formValue).toPromise();
        const newAps = response?.data?.site?.aps;

  
        if (newAps && newAps.length > 0) {
          this.aps.push({ ...newAps[newAps.length - 1], envoye: true });
  
            this.showToast('Nouveau candidat APS ajouté avec succès', 'middle');

          // Redirection vers le dernier APS ajouté
          const dernierAps = this.aps[this.aps.length - 1];
          if (dernierAps) {
            this.goToApsDetail(dernierAps);
          }
        } else {
          throw new Error("Réponse invalide du serveur, APS non récupéré.");
        }
      } catch (error) {
        console.error('Erreur lors de la clôture :', error);
        // await this.storage.set('selectedTaskId', ticketId);
        // // Sauvegarde locale complète du formValue en cas d'échec
        // const apsNonEnvoye = { ...formValue, envoye: false };
        // await this.saveApsLocally(apsNonEnvoye);
        // this.aps.push(apsNonEnvoye);
  
        // Trier par ID décroissant pour garder un affichage cohérent
        this.aps.sort((a: any, b: any) => (b.id || 0) - (a.id || 0));
  
        this.showToast("Échec de l'envoi.", 'middle');
      } finally {
        // Fermeture du loader après l'opération
        await loading.dismiss();
      }
    }
  }
  
   async InitieAps(formValue: any) {
  if (this.taches && this.taches.site && this.taches.site.idSite) {

    // Injecte l'id du site dans le formValue
    formValue.idSite = this.taches.site.idSite;

    const loading = await this.loadingCtrl.create({
      message: 'Ajout en cours...',
      spinner: 'crescent',
      duration: 10000,
    });
    await loading.present();

    try {
      // Envoi de l'APS avec l'idSite ajouté
      const response: any = await this.siteService.initieAps(formValue).toPromise();
      const newAps = response;

      if (newAps && newAps.length > 0) {
        this.aps.push({ ...newAps[newAps.length - 1], envoye: true });

        this.showToast('Nouveau candidat APS ajouté avec succès', 'middle');

        const dernierAps = this.aps[this.aps.length - 1];
        if (dernierAps) {
          this.goToApsDetail(dernierAps);
        }
      } else {
        throw new Error("Réponse invalide du serveur, APS non récupéré.");
      }

    } catch (error) {
      console.error('Erreur lors de la clôture :', error);
      this.aps.sort((a: any, b: any) => (b.id || 0) - (a.id || 0));
      this.showToast("Échec de l'envoi. APS sauvegardé localement.", 'middle');
    } finally {
      await loading.dismiss();
    }

  } else {
    this.showToast("Impossible d’initier l’APS : site introuvable.", 'middle');
  }
}

  async retryAps(aps: any) {
    const loading = await this.loadingCtrl.create({
      message: 'Ajout en cours...',
      spinner: 'crescent',
      duration: 10000, // Timeout au cas où l'opération prend trop de temps
    });    await loading.present();
  
    try {
      // 🔍 Vérifier si l'ID de la tâche est défini, sinon récupérer depuis le stockage
     
     let   ticketId = await this.storage.get('selectedTaskId');
      
  
    
      // Réutiliser les données de l'APS sauvegardé localement
      const response: any = await this.tacheService.cloturer(ticketId, aps).toPromise();
      const newAps = response?.data?.site?.aps;
  
      if (newAps && newAps.length > 0) {
        this.aps.push({ ...newAps[newAps.length - 1], envoye: true });
  
        // 🗑️ Supprimer l'APS non envoyé de la liste locale
        await this.clearAllApsNonEnvoyes();
        this.aps = this.aps.filter((a: any) => a !== aps);
  
        // 🗑️ Supprimer l'ID de la tâche après envoi réussi
        await this.storage.remove('selectedTaskId');
  
        this.showToast('APS envoyé avec succès', 'middle');
      } else {
        throw new Error("Réponse invalide du serveur, APS non récupéré.");
      }
    } catch (error) {
      console.error('Erreur lors de l\'envoi de l\'APS :', error);
      this.showToast('Échec du réenvoi de l\'APS.', 'middle');
    } finally {
      await loading.dismiss();
    }
  }
  
  

async saveApsLocally(aps: any) {
  const apsNonEnvoyes = await this.getApsNonEnvoyes();
  apsNonEnvoyes.push(aps);
  await this.storage.set('apsNonEnvoyes', apsNonEnvoyes);
}


// getApsNonEnvoyesSync(): any[] {
//   const apsNonEnvoyes = this.storage.getSync('apsNonEnvoyes'); // Hypothèse : méthode getSync() existe
//   return apsNonEnvoyes || [];
// }

async getApsNonEnvoyes(): Promise<any[]> {
  const apsNonEnvoyes = await this.storage.get('apsNonEnvoyes');
  return apsNonEnvoyes || [];
}


async clearApsNonEnvoyes() {
  await this.storage.remove('apsNonEnvoyes');
}
async retryApsNonEnvoye(aps: any) {
  try {
    const response = await this.tacheService.cloturer(this.taches.idticket, aps).toPromise();
    aps.envoye = true; // Mettre à jour l'état comme envoyé
    this.showToast('APS envoyé avec succès', 'middle');

    // Supprimer des APS non envoyés
    const apsNonEnvoyes = await this.getApsNonEnvoyes();
    const updatedAps = apsNonEnvoyes.filter((a) => a !== aps);
    await this.storage.set('apsNonEnvoyes', updatedAps);
  } catch (error) {
    console.error('Erreur lors du réenvoi :', error);
    this.showToast('Échec de l\'envoi. Réessayez plus tard.', 'middle');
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
    return this.candidatForm.get('files') as FormArray;
  }

  showMairi:boolean = false;
  showColoc:boolean = false;
  getNego(event: any): void {
    const selectedType = event.detail.value;
    if (selectedType === 'PRIVE') {
      this.showNego = true;
    } 
   else if (selectedType === 'MAIRIE') {
      this.showMairi = true;
    } 
    else if (selectedType === 'COLOC') {
      this.showColoc = true;
    } 
  }
 
  cancel() {
    this.isModalOpen=false
    this.modal.dismiss(null, 'cancel');
  }

  confirm() {
   
    
   
      if (this.taches) {
        this.isModalOpen=false
      this.modal.dismiss(this.candidatForm.value, 'confirm');
    this.chargerAps(this.candidatForm.value)
    this.InitieAps(this.candidatForm.value)
      // this.showToast('APS remopnter avec succes','top');

      }
      else{
        this.showToast('Veuillez n\'avez pas de tache Remonter APS sur ce site','middle');
        this.isModalOpen=false
        this.modal.dismiss(null, 'cancel');
      }
     
      
   
  }
 

  onWillDismiss(event: Event) {
    const ev = event as CustomEvent<OverlayEventDetail<string>>;
    if (ev.detail.role === 'confirm') {
     console.log('données envoyées', ev.detail.data);
       this.chargerAps(ev.detail.data);
    }
  }
  isModalOpen:boolean = false;
  openModal() {
    this.isModalOpen = true;
  }
  goToApsDetail(item: Aps) {
    const siteId = this.siteId; 
    this.router.navigate([`/details-candidat/${item.id};siteId=${siteId}`], { state: { aps: item } });
  }
  currentModalIndex = 0;
  async presentModal(index: number) {
    this.currentModalIndex = index;
    this.isModalOpen = true;
  }

  async dismissModal() {
    this.isModalOpen = false;
  }
  // nextModal() {
  //   if (this.currentModalIndex === 1 && this.candidatForm.get('properties.aps.bailleur.type')?.value !== 'PRIVE') {
  //     this.currentModalIndex += 2;
  //   } else {
  //     this.currentModalIndex += 1;
  //   }
  // }

  // previousModal() {
  //   if (this.currentModalIndex === 3 && this.candidatForm.get('properties.aps.bailleur.type')?.value !== 'PRIVE') {
  //     this.currentModalIndex -= 2;
  //   } else {
  //     this.currentModalIndex -= 1;
  //   }
  // }
  onCaptureTypeChange(event: any) {
    this.selectedViewType = event.detail.value;
    // console.log('Type de vue sélectionné:', this.selectedViewType);
  }


  //generer le nom du fichier
  private generateFileName(viewType: string): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0'); // Les mois commencent à 0
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
  
    // Format du nom de fichier : <viewType>_YYYYMMDD_HHMMSS.jpeg
    return `${viewType}_${year}${month}${day}_${hours}${minutes}${seconds}.jpeg`;
  }
  async addPhotoToGallery() {
    if (!this.selectedViewType) {
      this.showToast('Veuillez sélectionner un type de vue avant de capturer une image.', 'top');
      return;
    }
  
    try {
      // Capture the photo and get the returned object
      const photo = await this.photoService.addNewToGallery();
  
      // Utilisez le type de vue sélectionné comme nom de fichier
      const fileName =this.generateFileName(this.selectedViewType); // Nom du fichier basé sur le type de vue
  
      // Créer un objet FileInfo avec les données de l'image capturée
      const fileControl: FileInfo = {
        name: fileName,
        type: 'image/jpeg',
        data: photo.data, // Assurez-vous que data est la base64 de la photo
      };
  
      // Ajouter à ListFileInfo
      this.ListFileInfo.push(fileControl);
  
      // Ajouter au FormArray des fichiers dans le formulaire
      const filesArray = this.candidatForm.get('files') as FormArray;
      filesArray.push(this.fb.control(fileControl, Validators.required));
    } catch (error) {
      console.error('Erreur lors de la capture d\'image:', error);
      this.showToast('Erreur lors de la capture d\'image.', 'top');
    }
  }
  

  async nextModal() {
    if (this.currentModalIndex === 3) {
      this.dismissModal();
      this.confirm();
    } else {
      if (this.currentModalIndex === 1 && this.candidatForm.get('properties.aps.bailleur.type')?.value !== 'PRIVE') {
        this.currentModalIndex += 2;
      } else {
        this.currentModalIndex += 1;
      }
    }
  }

  async previousModal() {
    if (this.currentModalIndex === 0) {
      this.dismissModal();
    } else {
      if (this.currentModalIndex === 3 && this.candidatForm.get('properties.aps.bailleur.type')?.value !== 'PRIVE') {
        this.currentModalIndex -= 2;
      } else {
        this.currentModalIndex -= 1;
      }
    }
  }

  
  getTitle() {
    const titles = ['Information du Site', 'Information du Bailleur', 'Information de la Négociation', 'Résumé'];
    return titles[this.currentModalIndex];
  }

  isFormValid(): boolean {
    if (this.currentModalIndex === 0) {
      // Validation des champs de la première étape (Information du Site)
      return (
        (this.candidatForm.get('properties.aps.latitude')?.valid ?? false) &&
        (this.candidatForm.get('properties.aps.longitude')?.valid ?? false) &&
        (this.candidatForm.get('properties.aps.altitude')?.valid ?? false) &&
        (this.candidatForm.get('properties.aps.type')?.valid ?? false)
      );
    } else if (this.currentModalIndex === 1) {
      // Validation des champs en fonction du type de bailleur
      const typeBailleur = this.candidatForm.get('properties.aps.bailleur.type')?.value;
  
      if (typeBailleur === 'MAIRIE') {
        return (
          (this.candidatForm.get('properties.aps.bailleur.nomMaire')?.valid ?? false) &&
          (this.candidatForm.get('properties.aps.bailleur.prenomMaire')?.valid ?? false) &&
          (this.candidatForm.get('properties.aps.bailleur.adresseMaire')?.valid ?? false) &&
          (this.candidatForm.get('properties.aps.bailleur.numeroMaire')?.valid ?? false) 
          
        );
      } else if (typeBailleur === 'PRIVE') {
        return (
          (this.candidatForm.get('properties.aps.bailleur.nomPrive')?.valid ?? false) &&
          (this.candidatForm.get('properties.aps.bailleur.prenomPrive')?.valid ?? false) &&
          (this.candidatForm.get('properties.aps.bailleur.adressePrive')?.valid ?? false) &&
          (this.candidatForm.get('properties.aps.bailleur.numero')?.valid ?? false) &&
          (this.candidatForm.get('properties.aps.bailleur.email')?.valid ?? false)
        );
      } else if (typeBailleur === 'COLOC') {
        return (
          (this.candidatForm.get('properties.aps.bailleur.nomColoc')?.valid ?? false) &&
          (this.candidatForm.get('properties.aps.bailleur.numeroColoc')?.valid ?? false) &&
          (this.candidatForm.get('properties.aps.bailleur.adresseColoc')?.valid ?? false) &&
          (this.candidatForm.get('properties.aps.bailleur.emailColoc')?.valid ?? false)
        );
      }
    } else if (this.currentModalIndex === 2 && this.showNego) {
      // Validation des champs de négociation
      return (
        (this.candidatForm.get('properties.aps.bailleur.titre_propriete')?.valid ?? false) &&
        (this.candidatForm.get('properties.aps.bailleur.type_contrat')?.valid ?? false) &&
        (this.candidatForm.get('properties.aps.bailleur.duree_contrat')?.valid ?? false) &&
        (this.candidatForm.get('properties.aps.bailleur.surface')?.valid ?? false) &&
        (this.candidatForm.get('properties.aps.bailleur.prix')?.valid ?? false)
      );
    } else if (this.currentModalIndex === 3) {
      // La dernière étape (Résumé) n'a pas besoin de validation
      return true;
    }
  
    // Par défaut, renvoyer false si aucune condition n'est remplie
    return false;
  }
  
  //  confirm() {
  //   console.log('confirme');
    
  //   this.dismissModal();
  //   console.log('Form data', this.candidatForm.value);
  // }
  getStatusColor(status: string | undefined): string {
    switch (status) {
      case 'valide':
        return 'success';
      case 'en cours':
        return 'warning';
      case 'rejete radio':
        return 'danger';
      default:
        return 'primary';
    }
  }


  async getCurrentPosition() {
    if (this.platform.is('capacitor')) {
      const hasPermission = await this.checkPermissions();
      if (hasPermission) {
        const coordinates = await Geolocation.getCurrentPosition();
        const lat = coordinates.coords.latitude;
        const lon = coordinates.coords.longitude;
  
        this.candidatForm.patchValue({
          properties: {
            aps: {
              latitude: lat,
              longitude: lon,
              altitude: coordinates.coords.altitude || ''
            }
          }
        });
  
        // Appeler la méthode pour calculer la distance
        this.calculateSiteDistance(String(lat), String(lon));
      }
    } else {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
  
            this.candidatForm.patchValue({
              properties: {
                aps: {
                  latitude: lat,
                  longitude: lon,
                  altitude: position.coords.altitude || ''
                }
              }
            });
  
            // Appeler la méthode pour calculer la distance
            this.calculateSiteDistance(String(lat), String(lon));
          },
          (error) => {
            console.error('Error getting location', error);
          }
        );
      } else {
        console.error('Geolocation is not supported by this browser.');
      }
    }
  }
  

  async checkPermissions(): Promise<boolean> {
    const permStatus = await Geolocation.checkPermissions();
    if (permStatus.location === 'granted') {
      return true;
    }

    const reqStatus = await Geolocation.requestPermissions();
    return reqStatus.location === 'granted';
  }
  onTypeChange(event: any) {
    this.isRooftopSelected = event.detail.value === 'ROOFTOP';
  }

  distanceInMeters: number | null = null;
  calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) *
        Math.cos(this.deg2rad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distanceInKm = R * c;
    const distanceInMeters = distanceInKm * 1000;
    return distanceInMeters;
  }

  deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }
  // Example method to demonstrate the calculation
  calculateSiteDistance(newLat: string, newLon: string) {
    const site = this.candidatForm.get('properties.aps')?.value;
  
    const oldLat = this.site.latitude;
    const oldLon = this.site.longitude;
  
    if (oldLat === undefined || oldLon === undefined) {
      console.error('Les anciennes coordonnées sont indéfinies.');
      return;
    }
  
    const newLatNum = parseFloat(newLat);
    const newLonNum = parseFloat(newLon);
  
    if (isNaN(newLatNum) || isNaN(newLonNum)) {
      console.error('Les nouvelles coordonnées sont invalides.');
      return;
    }
  
    this.distanceInMeters = Math.round(
      this.calculateDistance(oldLat, oldLon, newLatNum, newLonNum)
    );
  
    // Mise à jour du champ "distance" dans le formulaire
    this.candidatForm.patchValue({
      properties: {
        aps: {
          distance: this.distanceInMeters
        }
      }
    });
  
    console.log(`Distance entre les sites: ${this.distanceInMeters} mètres`);
  }
  
  
  

}