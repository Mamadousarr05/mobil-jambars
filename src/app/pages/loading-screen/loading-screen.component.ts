import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-loading-screen',
  templateUrl: './loading-screen.component.html',
  styleUrls: ['./loading-screen.component.scss']
})
export class LoadingScreenComponent implements OnInit {

  showLoadingScreen: boolean = true;

  constructor(private router:Router) { }

  ngOnInit(): void {
    // Simuler un délai avant de masquer l'écran de chargement (3 secondes)
    setTimeout(() => {
      this.showLoadingScreen = false;
      this.router.navigate(['/dashboard']);
    }, 5000); 
    // Afficher l'écran de chargement pendant 3 secondes
  }
}
