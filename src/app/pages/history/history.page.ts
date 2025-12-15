import { Component, OnInit } from '@angular/core';
import { HistoryService } from '../../services/history';
import { History, GlobalStats, CategoryStats } from '../../models/history.model';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-history',
  templateUrl: './history.page.html',
  styleUrls: ['./history.page.scss'],
  standalone: false
})
export class HistoryPage implements OnInit {

  userId: string = '';
  globalStats: GlobalStats | null = null;
  categoryStats: CategoryStats[] = [];
  historyList: History[] = [];
  selectedTab: string = 'stats';
  isLoading: boolean = false;

  constructor(
    private historyService: HistoryService,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    this.loadUser();
    if (this.userId) {
      this.loadStats();
      this.loadHistory();
    }
  }

  // Charger l'utilisateur
  loadUser() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.userId = user._id || '';
  }

  // Charger les statistiques
  loadStats() {
    if (!this.userId) return;

    this.isLoading = true;
    this.historyService.getUserStats(this.userId).subscribe({
      next: (res) => {
        this.globalStats = res.data.global;
        this.categoryStats = res.data.byCategory;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur stats:', err);
        this.isLoading = false;
      }
    });
  }

  // Charger l'historique
  loadHistory() {
    if (!this.userId) return;

    this.historyService.getUserHistory(this.userId).subscribe({
      next: (res) => {
        this.historyList = res.data;
      },
      error: (err) => {
        console.error('Erreur historique:', err);
      }
    });
  }

  // Rafraîchir avec pull-to-refresh
  refreshData(event: any) {
    this.loadStats();
    this.loadHistory();
    setTimeout(() => {
      event.target.complete();
    }, 1000);
  }

  // Rafraîchir avec bouton
  refreshAll() {
    this.loadStats();
    this.loadHistory();
    this.presentToast('Données actualisées');
  }

  // Récupérer la question
  getQuestion(item: History): string {
    if (item.flashcard && typeof item.flashcard === 'object') {
      return (item.flashcard as any).question || 'Question supprimée';
    }
    return 'Question supprimée';
  }

  // Récupérer la réponse
  getAnswer(item: History): string {
    if (item.flashcard && typeof item.flashcard === 'object') {
      return (item.flashcard as any).answer || 'N/A';
    }
    return 'N/A';
  }

  // Classe CSS selon le score
  getScoreClass(score: number): string {
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    if (score >= 40) return 'medium';
    return 'low';
  }

  // Couleur selon le score
  getScoreColor(score: number): string {
    if (score >= 80) return 'success';
    if (score >= 60) return 'primary';
    if (score >= 40) return 'warning';
    return 'danger';
  }

  // Couleur selon la catégorie
  getCategoryColor(category: string): string {
    const colors: { [key: string]: string } = {
      'Math': 'primary',
      'Histoire': 'secondary',
      'Langues': 'tertiary',
      'Physique': 'warning',
      'Informatique': 'success'
    };
    return colors[category] || 'medium';
  }

  // Formater la date
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Toast notification
  async presentToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'bottom'
    });
    toast.present();
  }
}