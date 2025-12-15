import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Flashcardservice } from '../../services/flashcardservice';
import { HistoryService } from '../../services/history';

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.page.html',
  styleUrls: ['./welcome.page.scss'],
  standalone: false
})
export class WelcomePage implements OnInit {

  username: string = '';
  userId: string = '';
  totalCards: number = 0;
  totalCategories: number = 0;
  bestScore: number = 0;

  constructor(
    private router: Router,
    private flashcardService: Flashcardservice,
    private historyService: HistoryService
  ) {}

  ngOnInit() {
    this.loadUser();
    this.loadStats();
  }

  // Recharger à chaque visite de la page
  ionViewWillEnter() {
    this.loadUser();
    this.loadStats();
  }

  // Charger l'utilisateur
  loadUser() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.username = user.username || 'Invité';
    this.userId = user._id || '';
  }

  // Obtenir les initiales
  getInitials(): string {
    if (this.username && this.username !== 'Invité') {
      return this.username.charAt(0).toUpperCase();
    }
    return 'U';
  }

  // Charger les statistiques
  loadStats() {
    // Charger le nombre de cartes
    this.flashcardService.getFlashcard().subscribe({
      next: (res: any) => {
        if (res.data) {
          this.totalCards = res.data.length;
          // Calculer les catégories uniques
          const categories = [...new Set(res.data.map((card: any) => card.category))];
          this.totalCategories = categories.length;
        }
      },
      error: (err) => console.error('Erreur chargement cartes:', err)
    });

    // Charger le meilleur score
    if (this.userId) {
      this.historyService.getUserStats(this.userId).subscribe({
        next: (res: any) => {
          if (res.data && res.data.global) {
            this.bestScore = res.data.global.scorePercentage || 0;
          }
        },
        error: (err) => console.error('Erreur chargement stats:', err)
      });
    }
  }

  // Navigation
  goToQuiz() {
    this.router.navigate(['/home']);
  }

  goToCards() {
    this.router.navigate(['/manage']);
  }

  goToHistory() {
    this.router.navigate(['/history']);
  }
}