import { Component, OnInit, ViewChild } from '@angular/core';
import { SiteService } from '../../services/site.service';
import { Localite, Site } from '../../_models/site';
// import { BarcodeScanner } from '@capacitor-community/barcode-scanner';
import { InfiniteScrollCustomEvent, IonModal, LoadingController } from '@ionic/angular';
import { Subject } from 'rxjs';
import { OverlayEventDetail } from '@ionic/core/components';
import { Zone } from '../../_models/zone';

import { Router } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { notBlankValidator } from 'src/app/_utilites/validator-form';
import { LocaliteService } from 'src/app/services/localite.service';
import { ZONE } from 'src/app/constantes/cons';
import { BarcodeScanner, CameraDirection } from '@capacitor-community/barcode-scanner';


@Component({
  selector: 'app-site',
  templateUrl: './site.page.html',
  styleUrls: ['./site.page.scss'],
})
export class SitePage implements OnInit {
  listSites: Site[] = [];
  localSites: Site[] = [];
  searchResults: Site[] = [];
  localites:Localite[]=[]
  searchTerm$ = new Subject<string>();
  isLoading: boolean = false;
   showCarte = false;

  page:number=0
  size:number=20
  totalPages:number=0
  isModalOpen:boolean = false;
  showLoadingScreen: boolean = true;
  isConnected: boolean = true; 
  @ViewChild(IonModal) modal!: IonModal;
  siteForm = new FormGroup({
    nomSite: new FormControl<string | null | undefined>(
      '',
      notBlankValidator('string')
    ),
    latitude: new FormControl<number | null | undefined>(
      0,
      notBlankValidator('string')
    ),
    longitude: new FormControl<number | null | undefined>(
      0,
      notBlankValidator('string')
    ),
    statut: new FormControl<string | null | number | any>('', [
      Validators.required,
      notBlankValidator('object'),
    ]),

    altitude: new FormControl<null | number | undefined>(0, [
      Validators.required,
      notBlankValidator('string'),
    ]),

    localite: new FormControl<string | null | Localite | undefined>('', [
      Validators.required,
      notBlankValidator('object'),
    ]),
    zone: new FormControl<string | null | Zone | undefined>('', [
      Validators.required,
      notBlankValidator('object'),
    ]),
  });

  responsableForm = new FormGroup({
    utilisateur: new FormControl(null, Validators.required),
    equipe: new FormControl(null, Validators.required),
    site: new FormControl(this.listSites),
  });
  zones: Zone[] = ZONE;
  constructor(private siteService: SiteService, private localiteService:LocaliteService,private loadingController: LoadingController, private router: Router) {}

  ngOnInit() {
    // this.loadLocalSites();
    this.checkIfFirstVisit()
   this.fetchLocalites();
       this.loadSites();
     
      }
      checkIfFirstVisit(): void {
       
        
        // Vérifie si l'utilisateur vient de se connecter
        const isJustLoggedIn = localStorage.getItem('isJustLoggedIn');
        if (isJustLoggedIn) {
         
          this.showLoadingScreen = true;
          // console.log('la page',this.showLoadingScreen);
          this.isLoading = false;
          // Supprimez l'information après l'avoir lue
          localStorage.removeItem('isJustLoggedIn');
    
          // Masquez l'image de bienvenue après quelques secondes
          setTimeout(() => {
            this.showLoadingScreen = false;
          }, 3000);
        } else {
          // Si l'utilisateur n'est pas fraichement connecté, ne pas afficher l'image
          this.showLoadingScreen = false;
        }
      }
  async loadSites() {
    const loading = await this.loadingController.create({
      message: 'Loading sites...',
      spinner: 'circles',
    });
    await loading.present();

    this.isLoading = true;
    this.siteService.loadSites(this.page,this.size).subscribe({
      next: (response: any) => {
        this.totalPages=response.data.totalPages;
        response.data.content.forEach((element:any )=> {
          this.listSites.push(element);
        });
      console.log('reponse', response);
       
        this.searchResults = [...this.localSites, ...this.listSites];
        this.isLoading = false;
        this.siteService.saveSites(response.data);
        loading.dismiss();
      },
      error: (error) => {
        console.log(error);
        this.isLoading = false;
        loading.dismiss();
      },
    });
  }

  goToSiteDetail(site: Site) {
    this.router.navigate(['/site-detail', site.idSite], {
      state: { site: site }
    });
  }
  async loadLocalSites() {
    this.localSites = await this.siteService.getLocalSites();
    this.searchResults = this.localSites;
    // console.log('Local Sites:', this.localSites);
  }

  // search(term: string) {
  //   this.searchResults = this.localSites.filter((site) => {
  //     return (site.nomSite?.toString() ?? '').toLowerCase().includes(term.toLowerCase());
  //   });
  // }

  
  search(term: string) {
    this.searchResults = this.localSites.filter((site) => {
      return (site.nomSite?.toString() ?? '').toLowerCase().includes(term.toLowerCase());
    });

    if (this.searchResults.length === 0 && term.length >= 2) {
      this.siteService.autocomplete(term).subscribe({
        next: (apiResponse: any) => {
          this.searchResults = apiResponse.data;
          // console.log('valeur chercher',apiResponse);
          
        },
        error: (error) => {
          console.log(error);
        },
      });
    }
  }
  onIonInfinite(ev:any) {
    // this.generateItems();
    // console.log('les page',this.page,this.totalPages);
    if (this.page<this.totalPages) {
      this.page += 1;
      // console.log('les page',this.page);
      
      this.loadSites()
     
    }
    (ev as InfiniteScrollCustomEvent).target.complete();
   
     
    }
    onWillDismiss(event: Event) {
      const ev = event as CustomEvent<OverlayEventDetail<string>>;
      if (ev.detail.role === 'confirm') {
      console.log('données envoyées', ev.detail.data);
        
      }
    }
    fetchLocalites() {
      this.localiteService.getAll().subscribe({
        next: (apiResponse: any) => {
          this.localites = apiResponse.data;
        },
        error: (error) => {
          console.log(error);
        },
      });
    }
    cancel() {
      this.isModalOpen=false
      this.modal.dismiss(null, 'cancel');
    }
  
    confirm() {
      //  console.log('la valeur',this.candidatForm.value);
      
      
        this.isModalOpen=false
        // this.modal.dismiss(this.candidatForm.value, 'confirm');
    }
    openModal(){
      this.isModalOpen=true;
      // this.modal.present();
    }
     dismissModal() {
      this.isModalOpen = false;
    }



    //code QR
    async scanQRCode() {
      // Vérifie et demande la permission d'utiliser la caméra
      const status = await BarcodeScanner.checkPermission({ force: true });
      if (status.granted) {
        // Définit la caméra arrière pour le scanner
        const cameraDirection: CameraDirection = 'back';
        // console.log("Lancement du scan avec la caméra arrière...");
        // Lance le scanner avec la caméra arrière
        await BarcodeScanner.hideBackground(); // Cache l'arrière-plan de l'application
        const result = await BarcodeScanner.startScan({ cameraDirection }); // Démarre le scan avec la caméra arrière
  
        // Si un code est scanné, il est renvoyé dans result
        if (result.hasContent) {
          console.log('QR Code Content:', result.content);
          // Traitez le contenu du QR code ici
          this.handleQRCode(result.content);
          this.fetchSiteByName(result.content);
        }
      } else {
        console.error('Camera permission not granted');
      }
    }
  fetchSiteByName(name:string){
    this.siteService.getOne(name).subscribe((response:any)=>{
this.goToSiteDetail(response.data)
    })
  }
    handleQRCode(content: string) {
      // Implémentez la logique pour utiliser le contenu du QR code
      // Par exemple, rechercher le site par nom et rediriger
      const foundSite = this.listSites.find(site => site.nomSite === content);
      if (foundSite) {
        this.goToSiteDetail(foundSite);
      } else {
        console.log('Site not found with scanned QR code.');
      }
    }
   
openCarte() {
  this.showCarte = true;
}

closeCarte() {
  this.showCarte = false;
}

}
