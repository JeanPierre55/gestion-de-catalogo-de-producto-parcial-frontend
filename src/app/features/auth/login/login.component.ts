import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  error = '';

  form = this.fb.group({
    usuario: ['', [Validators.required]],
    password: ['', [Validators.required]]
  });

  submit(): void {
    if (this.form.invalid) return;

    const loginPayload = this.form.getRawValue() as { usuario: string; password: string };

    this.auth.login(loginPayload).subscribe({
      next: (res) => {
        const token = res.access_token ?? res.data?.access_token;
        if (!token) {
          this.error = 'Respuesta de login invalida';
          return;
        }

        this.auth.saveToken(token);
        this.router.navigateByUrl('/products');
      },
      error: (err: HttpErrorResponse) => {
        if (err.status === 0) {
          this.error = 'No hay conexion con el backend';
          return;
        }

        if (err.status === 401 || err.status === 403) {
          this.error = 'Credenciales invalidas';
          return;
        }

        this.error = 'Error al iniciar sesion (' + err.status + ')';
      }
    });
  }
}
