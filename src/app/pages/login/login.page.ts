import { Component } from '@angular/core';
import { User } from '../../services/user';
import { UserStateService } from '../../services/user-state';
import { ToastController } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false
})
export class LoginPage {
  email = '';
  password = '';

  constructor(
    private user: User,
    private userState: UserStateService, // ✅ Ajouter le service
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  async login() {
    // Vérifications
    if (!this.email || !this.password) {
      const toast = await this.toastCtrl.create({
        message: 'Tous les champs sont obligatoires',
        duration: 2000,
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

    // Appel API
    this.user.login(this.email, this.password).subscribe({
      next: async (res: any) => {

        // ✅ Stocker le token
        if (res.token) {
          localStorage.setItem('token', res.token);
        }

        // ✅ Utiliser UserStateService pour stocker l'utilisateur
        // Ceci va automatiquement mettre à jour le menu
        this.userState.setUser(res.user);

        const toast = await this.toastCtrl.create({
          message: 'Connexion réussie !',
          duration: 1500,
          color: 'success'
        });
        toast.present();

        // Redirection
        this.router.navigate(['/welcome']);
      },

      error: async err => {
        const toast = await this.toastCtrl.create({
          message: err.error.message || 'Erreur de connexion',
          duration: 2000,
          color: 'danger'
        });
        toast.present();
      }
    });
  }
}