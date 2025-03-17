import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProcessService } from '../../../services/process.service';
import { Process } from 'src/app/_models/process';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { FileInfo } from 'src/app/_modals/modal-inspection/modal-inspection.component';
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { Camera } from '@awesome-cordova-plugins/camera/ngx';
import { Message } from 'src/app/_models/tache';
import { PhotoService } from 'src/app/services/services/photo.service';
import { Location } from '@angular/common';
import { FileService } from 'src/app/services/services/file.service';

@Component({
  selector: 'app-inspection-detail',
  templateUrl: './inspection-detail.component.html',
  styleUrls: ['./inspection-detail.component.scss'],
})
export class InspectionDetailComponent implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef;
  isLoading: { [idFile: number]: boolean } = {}; // Suivi du chargement par idFile
  imageCache: { [idFile: number]: string } = {};
  inspection: Process | null = null;
  commenterForm!: FormGroup;
  siteId: string | null = null;
  currentUser: any;
  fileError: boolean = false;
  ListFileInfo: FileInfo[] = [];
  imageData:string=''
  fileIds:number[]=[]

  constructor(
    private route: ActivatedRoute,
    private processService: ProcessService,
    private formBuilder: FormBuilder,
    private router: Router,
    private camera: Camera,
    private authService: AuthenticationService,
    public photoService: PhotoService,
    private location: Location,
    private fileService:FileService
  ) {
    this.initializeMessageProcessForm();
    // this.commenterForm = this.formBuilder.group({
    //   commentaire: ['', Validators.required],
    //   files: this.formBuilder.array([])
    // });
  }

  ngOnInit() {
    this.resetImagesAndFiles()
    this.route.queryParamMap.subscribe(params => {
      this.siteId = params.get('siteId');
      // console.log('Site ID:', this.siteId);
    });

    this.getCurrentUser();
    this.loadInspectionDetail();
  
  }
  getAvatarUrl(user: any): string {
    // Remplacez cette URL par celle de votre serveur ou une URL par défaut
    return user.avatarUrl || 'assets/images/avatar.png';
  }
  

  get files(): FormArray {
    return this.commenterForm.get('files') as FormArray;
  }
  initializeMessageProcessForm() {
    this.commenterForm = new FormGroup({
      commentaire: new FormControl('', Validators.required),
      files: new FormControl<FileList | null>(null),
    });
  }
  resetImagesAndFiles() {
    this.photoService.photos = []; // Réinitialiser les photos dans le service photo
    this.ListFileInfo = []; // Réinitialiser la liste des fichiers
    if (this.fileInput) {
      this.fileInput.nativeElement.value = ''; // Réinitialiser le champ d'entrée des fichiers si disponible
    }
  }
  
  loadInspectionDetail() {
    this.route.paramMap.subscribe((params) => {
      this.processService.getOne(String(params.get('id'))).subscribe({
        next: async (apiResponse: any) => {
          // console.log('API Response:', apiResponse.data);
          this.inspection = apiResponse.data;
          console.log('les files:', this.inspection?.messages);
  
          // Récupérer les IDs des fichiers dans un tableau
          this.fileIds = this.inspection?.files?.map(file => file.idFile) || [];
          // console.log('IDs des fichiers:', this.fileIds);
  //this.loadMessageImages()
          // if (this.inspection) {
          //   this.inspection.imageUrls = await this.convertFilesToUrls(this.inspection.files);
          //   console.log('Image URLs:', this.inspection.imageUrls); // Log the image URLs
          // }
        },
        error: (err) => {
          console.log(err);
        },
      });
    });
  }
  
  loadMessageImages() {
    this.showImages = !this.showImages;
    if (this.showImages) {
      
   
    this.isLoadingImages=true
    this.inspection?.messages?.forEach((message) => {
      message.files?.forEach((file) => {
        if (file.data === null && file.idFile) {
          this.isLoading[file.idFile] = true; // Activer le chargement
          this.fileService.getOne(file.idFile.toString()).subscribe({
            next: (response: any) => {
              console.log('response',response);
              
              this.imageCache[file.idFile] = `data:${file.type};base64,${response.data}`;
              this.isLoading[file.idFile] = false; // Désactiver le chargement
              this.isLoadingImages=false
            },
            error: (err) => {
              console.error(`Erreur de chargement pour le fichier ${file.idFile}`, err);
              this.isLoading[file.idFile] = false;
            },
          });
        }
      });
    });
  }
  }
  convertFileToUrl(file: any, fileType: string): Promise<string> {
    return this.readFileAsDataURL(file, fileType);
  }
  
  readFileAsDataURL(data: any, type: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const byteCharacters = atob(data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type });
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(blob);
    });
  }
  showImages = false;
  isLoadingImages = false; // État de chargement pour les images
  
   toggleImageVisibility() {
    this.showImages = !this.showImages;
  
    if (this.showImages) {
      this.isLoadingImages = true; // Activer le chargement avant de récupérer les images
      this.loadInspectionDetail();
    }
  }
  
  getFileDataAndConvertToUrls() {
    this.inspection!.imageUrls = [];
    for (const fileId of this.fileIds) {
      this.getFilebyId(fileId).subscribe((response: any) => {
        const file = response.data;
        const fileType = response.type; 
        this.convertFileToUrl(file, fileType).then((imageUrl) => {
          this.inspection?.imageUrls?.push(imageUrl);
          if (this.inspection?.imageUrls?.length === this.fileIds.length) {
            this.isLoadingImages = false; // Désactiver le chargement lorsque toutes les images sont chargées
          }
        });
      });
    }
  }
  
  getFilebyId(id: number) {
    return this.fileService.getOne(id.toString());
  }
 
  
  addPhotoToGallery() {
    this.photoService.addNewToGallery();
  }

  commenterInspection() {
    if (this.commenterForm.valid) {
      let data = this.commenterForm.value;
  
      // Ajouter les photos de la galerie à la liste des fichiers
      this.photoService.photos.forEach((photo) => {
        const fileControl: FileInfo = {
          name: photo.name,
          type: 'image/jpeg',
          data: photo.data,
        };
        this.ListFileInfo.push(fileControl);
      });
  
      data.files = this.ListFileInfo;
  
      const newComment: Message = {
        ...data,
        date: new Date().toISOString(),
        emetteur: {
          prenom: this.currentUser.prenom,
          nom: this.currentUser.nom,
          email: this.currentUser.email,
        },
      };
  
      this.processService.commenter(Number(this.inspection?.idprocess), newComment).subscribe({
        next: (response: any) => {
       
          console.log('Réponse après envoi:', response);
  
          // Vider les champs après l'envoi
          this.commenterForm.reset();
          this.ListFileInfo = [];
          this.photoService.photos = []; // Réinitialiser les photos
          this.fileInput.nativeElement.value = ''; // Réinitialiser le champ des fichiers
          this.inspection = response.data; // Mettre à jour les données de l'inspection
        },
        error: (error: any) => {
          console.error('Erreur lors de la soumission du commentaire:', error);
        },
      });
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
        filesArray.push(this.formBuilder.control(fileControl, Validators.required));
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

  getBackLink(): string {
    return this.siteId ? `/inspection/${this.siteId}` : '/inspection';
  }

  getCurrentUser(): void {
    this.currentUser = this.authService.getUser();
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
    this.router.navigate(['/inspection', this.siteId])
  }

  updateReturnPage() {
    this.route.paramMap.subscribe(params => {
      this.siteId = params.get('siteId');
      // console.log('les infos du site',this.siteId);
      
      if (this.siteId) {
        this.router.navigate(['/inspection', this.siteId]).then(() => {
          // Logique supplémentaire si nécessaire après la navigation
        }).catch((error) => {
          console.error('Navigation error:', error);
        });
      } else {
        console.error('Site ID is null or undefined');
      }
    });
   
  }
}
