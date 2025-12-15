import { Component } from '@angular/core';
import { User } from '../../services/user';
import { ToastController } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-forget-password',
  templateUrl: './forget-password.page.html',
  styleUrls: ['./forget-password.page.scss'],
  standalone: false
})
export class ForgetPasswordPage {
  email = '';

  constructor(
    private user: User,
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  async sendResetCode() {
    if (!this.email) {
      const toast = await this.toastCtrl.create({ message: 'Email obligatoire', duration: 2000, color: 'danger' });
      toast.present();
      return;
    }

    const emailPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
    if (!emailPattern.test(this.email)) {
      const toast = await this.toastCtrl.create({ message: 'Email invalide', duration: 2000, color: 'danger' });
      toast.present();
      return;
    }

    this.user.forgetPassword(this.email).subscribe({
      next: async res => {
        const toast = await this.toastCtrl.create({ message: 'Code de réinitialisation envoyé !', duration: 2000, color: 'success' });
        toast.present();
        this.router.navigate(['/reset-password'], { queryParams: { email: this.email } });
      },
      error: async err => {
        const toast = await this.toastCtrl.create({ message: err.error.message || 'Erreur', duration: 2000, color: 'danger' });
        toast.present();
      }
    });
  }
}
