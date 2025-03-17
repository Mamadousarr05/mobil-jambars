import { Component, ViewChild, ElementRef, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { Camera, CameraOptions } from '@awesome-cordova-plugins/camera/ngx';
import { Site } from 'src/app/_models/site'; // Assuming the Site model is defined here
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';

export interface FileInfo {
  name: string;
  data: string;
  type: string;
  typeDeVue?: string;
}

@Component({
  selector: 'app-modal-inspection',
  templateUrl: './modal-inspection.component.html',
  styleUrls: ['./modal-inspection.component.scss'],
})
export class ModalInspectionComponent implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef;
  @Input() site: Site | null = null;
  currentUser: any;
  candidatForm: FormGroup;
  fileError: boolean = false;
  ListFileInfo: FileInfo[] = [];
  typeSite:string[]=['GRENFIELD','ROOFTOP']
  typeBailleur: string[] = ['MAIRIE', 'PRIVE', 'COLOC'];
  typeContrat: string[] = ['bail', 'convention'];
  typePropriete: string[] = [
    "permis d'occuper",
    'acte administratif',
    'bail',
    'titre foncier',
    'autres',
  ];
  showNego:boolean = false;

  constructor(
    private modalCtrl: ModalController,
    private fb: FormBuilder,
    private camera: Camera,
    private authService: AuthenticationService,
  ) {
    this.candidatForm = this.createCandidateForm()
  }
ngOnInit(): void {
  this.getCurrentUser()
  
}
  get files(): FormArray {
    return this.candidatForm.get('files') as FormArray;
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
          hba: [''],
          type: ['', [Validators.required]],
          prix: [''],
          type_contrat: [''],
          duree_contrat: [''],
          surface: [''],
          titre_propriete: [''],
          bailleur: this.fb.group({
            nom: ['', [Validators.required, ]],
            prenom: ['', [Validators.required, ]],
            numero: [''],
            adresse: ['', [Validators.required]],
            email: [''],
            type: ['', [Validators.required]],
          }),
        }),
      }),
      files: this.fb.array([]),
    });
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
  getNego(): void {
    const type = this.candidatForm.value.properties.aps.bailleur.type;
if (type === 'PRIVE') {
  
}
    this.showNego = true;
  }

  cancel() {
    return this.modalCtrl.dismiss(null, 'cancel');
  }
  
  getCurrentUser(): void {
    this.currentUser = this.authService.getUser();
    // console.log(this.currentUser);
  }
  confirm() {
    if (this.candidatForm.valid ) {
     
      const formData =this.candidatForm.value; 
      return this.modalCtrl.dismiss(formData, 'confirm');
    } else {
      this.fileError = true;
      return this.modalCtrl.dismiss(null, 'validation_error');
    }
  }
  openCamera() {
    const options: CameraOptions = {
      quality: 100,
      destinationType: this.camera.DestinationType.DATA_URL,
      encodingType: this.camera.EncodingType.JPEG,
      mediaType: this.camera.MediaType.PICTURE,
    };

    this.camera.getPicture(options).then(
      (imageData) => {
        const base64String = imageData;
        const fileControl: FileInfo = {
          name: `photo_${Date.now()}.jpg`,
          type: 'image/jpeg',
          data: base64String,
        };
        this.ListFileInfo.push(fileControl);
        this.files.push(this.fb.control(fileControl, Validators.required));
      },
      (err) => {
        console.error('Erreur lors de la prise de photo:', err);
      }
    );
  }
}
