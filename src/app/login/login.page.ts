import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthenticationService } from '../services/_auth/authentication.services';
import { TokenService } from 'src/app/services/_token/token.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage {
  loginForm: FormGroup;
  loginError = '';

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthenticationService,
    private tokenService: TokenService,
    private router: Router
  ) {
    this.loginForm = this.formBuilder.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required]],
    
       application:['mobile']
    });
  }

  onLogin() {
    // Force le nom d'utilisateur en majuscules
    const rawData = this.loginForm.value;
    const loginData = {
      ...rawData,
      username: rawData.username.toUpperCase().trim()
    };
  
    this.authService.createlogin(loginData).subscribe({
      next: (res: any) => {
        if (res.error) {
          this.loginError = 'login ou password incorrect.';
        } else {
          // console.log('res  login',res);
          
          this.tokenService.token = res.data.access_token as string;
          this.authService.setUser(res.data);
          localStorage.setItem('isJustLoggedIn', 'true');
          this.router.navigate(['/home']);
        }
      },
      error: (err: any) => {
        this.loginError =
          'Erreur de connexion au serveur. Vérifiez votre connexion et réessayez.';
        console.error(err);
      },
    });
  }
  
}
