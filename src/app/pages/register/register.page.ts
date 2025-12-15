import { Component } from '@angular/core';
import { User } from '../../services/user';
import { Users } from '../../models/users.model';
import { ToastController } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: false
})
export class RegisterPage {
  username = '';
  email = '';
  password = '';

  constructor(
    private user: User,
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  async register() {
    // 🔹 Vérifications
    if (!this.username || !this.email || !this.password) {
      const toast = await this.toastCtrl.create({
        message: 'Tous les champs sont obligatoires',
        duration: 1000,
        color: 'danger'
      });
      toast.present();
      return;
    }

    const emailPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
    if (!emailPattern.test(this.email)) {
      const toast = await this.toastCtrl.create({
        message: 'Email invalide',
        duration: 2000,
        color: 'danger'
      });
      toast.present();
      return;
    }

    if (this.password.length < 8) {
      const toast = await this.toastCtrl.create({
        message: 'Le mot de passe doit contenir au moins 8 caractères',
        duration: 1000,
        color: 'danger'
      });
      toast.present();
      return;
    }

    // 🔹 Appel API
    const newUser = new Users({ username: this.username, email: this.email, password: this.password });
    this.user.register(newUser).subscribe({
      next: async res => {
        const toast = await this.toastCtrl.create({
          message: 'Inscription réussie ! Redirection vers Login...',
          duration: 50,
          color: 'success'
        });
        toast.present();

        // 🔹 Redirection vers Login après 2 secondes
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 50);
      },
      error: async err => {
        const toast = await this.toastCtrl.create({
          message: err.error.message || 'Erreur inscription',
          duration: 2000,
          color: 'danger'
        });
        toast.present();
      }
    });
  }
}
