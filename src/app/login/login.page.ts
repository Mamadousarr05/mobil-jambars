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
      client_id: [''],
      client_secret: [''],
    });
  }

  onLogin() {
    this.authService.create(this.loginForm.value).subscribe({
      next: (res: any) => {
        if (res.error) {
          this.loginError = 'login ou password incorrect.';
        } else {
          this.tokenService.token = res.data.access_token as string;
          
          
          this.authService.setUser(res.data.user);
          localStorage.setItem('isJustLoggedIn', 'true');
          this.router.navigate(['/home']);
        }
      },
      error: (err: any) => {
        this.loginError =
          'There was an error connecting to the server. Please check your connection and try again.';
        console.log(err);
      },
    });
  }
}
