import { Component, OnInit } from '@angular/core';
import { User } from '../../services/user';
import { ToastController } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.page.html',
  styleUrls: ['./reset-password.page.scss'],
  standalone: false
})
export class ResetPasswordPage implements OnInit {
  email = '';
  code = '';
  newPassword = '';

  constructor(
    private user: User,
    private toastCtrl: ToastController,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['email']) this.email = params['email'];
    });
  }

  async resetPassword() {
    if (!this.email || !this.code || !this.newPassword) {
      const toast = await this.toastCtrl.create({ message: 'Tous les champs sont obligatoires', duration: 2000, color: 'danger' });
      toast.present();
      return;
    }

    if (this.newPassword.length < 8) {
      const toast = await this.toastCtrl.create({ message: 'Le mot de passe doit contenir au moins 8 caractères', duration: 2000, color: 'danger' });
      toast.present();
      return;
    }

    this.user.resetPassword(this.email, this.code, this.newPassword).subscribe({
      next: async res => {
        const toast = await this.toastCtrl.create({ message: 'Mot de passe réinitialisé ! Redirection vers login...', duration: 2000, color: 'success' });
        toast.present();
        setTimeout(() => this.router.navigate(['/login']), 2000);
      },
      error: async err => {
        const toast = await this.toastCtrl.create({ message: err.error.message || 'Erreur', duration: 2000, color: 'danger' });
        toast.present();
      }
    });
  }
}
