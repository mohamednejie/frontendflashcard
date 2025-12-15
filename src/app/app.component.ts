import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuController, AlertController } from '@ionic/angular';
import { UserStateService } from './services/user-state';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false
})
export class AppComponent implements OnInit {

  username: string = '';
  email: string = '';
  isLoggedIn: boolean = false;

  menuItems = [
    { title: 'Accueil', url: '/welcome', icon: 'home-outline' },
    { title: 'Gérer les cartes', url: '/manage', icon: 'create-outline' },
    { title: 'Historique & Stats', url: '/history', icon: 'stats-chart-outline' }
  ];

  constructor(
    private router: Router,
    private menuCtrl: MenuController,
    private alertController: AlertController,
    private userState: UserStateService
  ) {}

  ngOnInit() {
    // S'abonner aux changements d'utilisateur
    this.userState.user$.subscribe(user => {
      if (user) {
        this.username = user.username || 'Utilisateur';
        this.email = user.email || '';
        this.isLoggedIn = true;
      } else {
        this.username = 'Invité';
        this.email = '';
        this.isLoggedIn = false;
      }
    });
  }

  getInitials(): string {
    if (this.username && this.username !== 'Invité') {
      return this.username.charAt(0).toUpperCase();
    }
    return 'U';
  }

  navigateTo(url: string) {
    this.router.navigate([url]);
    this.menuCtrl.close();
  }

  async confirmLogout() {
    const alert = await this.alertController.create({
      header: 'Déconnexion',
      message: 'Êtes-vous sûr de vouloir vous déconnecter ?',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Déconnexion',
          role: 'destructive',
          handler: () => this.logout()
        }
      ]
    });
    await alert.present();
  }

  logout() {
    this.userState.clearUser();
    this.menuCtrl.close();
    this.router.navigate(['/login']);
  }
}