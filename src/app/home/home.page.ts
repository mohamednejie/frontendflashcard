import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { Flashcardservice } from '../services/flashcardservice';
import { HistoryService } from '../services/history';
import { AlertController, ToastController, Platform } from '@ionic/angular';
import { Flashcard } from '../models/flashcard.model';
import { Router, NavigationStart } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false
})
export class HomePage implements OnInit, OnDestroy {

  flashcards: Flashcard[] = [];
  currentIndex = 0;

  selectedCategory = '';
  categories = ['Math', 'Histoire', 'Langues', 'Physique', 'Informatique']; 

  // Quiz
  userAnswer = '';
  showCorrectAnswer = false;
  score = 0;
  totalAnswered = 0;
  hasAnswered = false;

  // Timer
  timeLeft = 15;
  progress = 100;
  timer: any;
  autoNextTimeout: any;

  // Écran prêt
  quizStarted = false;

  // User ID
  userId: string = '';

  // ✅ Subscriptions pour le nettoyage
  private routerSubscription: Subscription | null = null;
  private backButtonSubscription: Subscription | null = null;

  constructor(
    private flashcardService: Flashcardservice,
    private historyService: HistoryService,
    private alertController: AlertController,
    private toastController: ToastController,
    private router: Router,
    private platform: Platform
  ) {}

  ngOnInit() {
    this.loadUser();
    this.loadFlashcards();
    this.setupNavigationGuard();
    this.setupBackButtonGuard();
  }

  ngOnDestroy() {
    // ✅ Nettoyer les subscriptions
    this.clearTimer();
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
    if (this.backButtonSubscription) {
      this.backButtonSubscription.unsubscribe();
    }
  }

  // ✅ Écouter le bouton retour du navigateur (Desktop)
  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent) {
    if (this.quizStarted) {
      event.preventDefault();
      event.returnValue = 'Vous avez un quiz en cours. Voulez-vous vraiment quitter ?';
      return event.returnValue;
    }
    return;
  }

  // ✅ Configurer la surveillance de navigation
  setupNavigationGuard() {
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationStart))
      .subscribe(async (event: any) => {
        if (this.quizStarted) {
          // Annuler la navigation
          const shouldLeave = await this.confirmLeaveQuiz();
          if (!shouldLeave) {
            // Rester sur la page
            this.router.navigate(['/home'], { skipLocationChange: true });
          } else {
            // Quitter le quiz
            this.stopQuiz();
          }
        }
      });
  }

  // ✅ Configurer le bouton retour hardware (Mobile)
  setupBackButtonGuard() {
    this.backButtonSubscription = this.platform.backButton.subscribeWithPriority(10, async () => {
      if (this.quizStarted) {
        const shouldLeave = await this.confirmLeaveQuiz();
        if (shouldLeave) {
          this.stopQuiz();
          this.router.navigate(['/welcome']);
        }
      } else {
        this.router.navigate(['/welcome']);
      }
    });
  }

  // ✅ Confirmation de quitter le quiz
  async confirmLeaveQuiz(): Promise<boolean> {
    return new Promise(async (resolve) => {
      const alert = await this.alertController.create({
        header: '⚠️ Quiz en cours',
        message: `Vous avez un quiz en cours (${this.score}/${this.totalAnswered}).\n\nVoulez-vous vraiment quitter ? Votre progression sera perdue.`,
        backdropDismiss: false,
        buttons: [
          {
            text: 'Continuer le quiz',
            role: 'cancel',
            cssClass: 'alert-button-continue',
            handler: () => {
              resolve(false);
            }
          },
          {
            text: 'Quitter',
            role: 'destructive',
            cssClass: 'alert-button-quit',
            handler: () => {
              resolve(true);
            }
          }
        ]
      });

      await alert.present();
    });
  }

  // ✅ Arrêter le quiz proprement
  stopQuiz() {
    this.clearTimer();
    this.quizStarted = false;
    this.resetQuiz();
    this.presentToast('Quiz arrêté');
  }

  // ✅ Méthode appelée quand on quitte la page (ionViewWillLeave)
  async ionViewWillLeave() {
    if (this.quizStarted) {
      const shouldLeave = await this.confirmLeaveQuiz();
      if (!shouldLeave) {
        // Empêcher la navigation
        throw new Error('Navigation cancelled');
      } else {
        this.stopQuiz();
      }
    }
  }

  // ✅ Méthode appelée quand on entre dans la page
  ionViewWillEnter() {
    this.loadUser();
  }

  // Charger l'utilisateur
  loadUser() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.userId = user._id || '';
    console.log('User ID:', this.userId);
  }

  // ------------------ LOAD ------------------
  loadFlashcards() {
    this.flashcardService.getFlashcard().subscribe({
      next: (res: { data: Flashcard[] }) => {
        if (res.data) {
          this.flashcards = res.data.map(card => ({ ...card, isFlopped: false }));
          this.resetQuiz();
        }
      },
      error: err => console.error('Error fetching flashcards:', err)
    });
  }

  // ------------------ FILTRE ------------------
  filterByCategory() {
    this.clearTimer();
    this.quizStarted = false; 
    this.resetQuiz();
    
    if (!this.selectedCategory) {
      this.loadFlashcards();
      return;
    }

    this.flashcardService.filterFlashCard(this.selectedCategory).subscribe({
      next: (res: { data: Flashcard[] }) => {
        if (res.data) {
          this.flashcards = res.data.map(card => ({ ...card, isFlopped: false }));
          this.currentIndex = 0;
        }
      },
      error: err => console.error('Error filtering flashcards:', err)
    });
  }

  // ------------------ TIMER ------------------
  startTimer() {
    this.clearTimer();
    this.timeLeft = 15;
    this.progress = 100;

    this.timer = setInterval(() => {
      this.timeLeft--;
      this.progress = (this.timeLeft / 15) * 100;

      if (this.timeLeft <= 0) {
        this.revealAnswer();
      }
    }, 1000);
  }

  clearTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.autoNextTimeout) {
      clearTimeout(this.autoNextTimeout);
      this.autoNextTimeout = null;
    }
  }

  // ------------------ RESET ------------------
  resetQuiz() {
    this.score = 0;
    this.totalAnswered = 0;
    this.userAnswer = '';
    this.showCorrectAnswer = false;
    this.hasAnswered = false;
    this.clearTimer();
    this.timeLeft = 15;
    this.progress = 100;
    if (this.flashcards.length > 0) {
      this.flashcards.forEach(card => card.isFlopped = false);
      this.currentIndex = 0;
    }
  }

  // ------------------ DÉMARRER LE QUIZ ------------------
  startQuiz() {
    if (this.flashcards.length === 0) {
      this.presentToast('Aucune carte disponible pour cette catégorie. Ajoutez-en une !');
      return;
    }
    this.quizStarted = true;
    this.resetQuiz();
    this.startTimer();
  }

  // ✅ NOUVELLE MÉTHODE : Bouton pour quitter le quiz manuellement
  async quitQuiz() {
    const shouldLeave = await this.confirmLeaveQuiz();
    if (shouldLeave) {
      this.stopQuiz();
    }
  }

  // ------------------ FLIP ------------------
  onCardClick(index: number) {
    if (this.hasAnswered) {
      this.flashcards[index].isFlopped = !this.flashcards[index].isFlopped;
    }
  }

  // ------------------ NAVIGATION ------------------
  navigateToCard(direction: number) {
    const newIndex = this.currentIndex + direction;
    if (newIndex >= 0 && newIndex < this.flashcards.length) {
      this.currentIndex = newIndex;
      this.userAnswer = '';
      this.showCorrectAnswer = false;
      this.hasAnswered = false;
      this.startTimer();
    } else if (newIndex === this.flashcards.length) {
      this.clearTimer();
      this.showScoreAlert();
    }
  }

  async showScoreAlert() {
    const percentage = this.totalAnswered > 0 
      ? Math.round((this.score / this.totalAnswered) * 100) 
      : 0;

    let message = `Votre score est ${this.score} / ${this.totalAnswered} (${percentage}%)`;
    let emoji = '';

    if (percentage >= 80) {
      emoji = '🏆';
      message = `Excellent ! ${message}`;
    } else if (percentage >= 60) {
      emoji = '👍';
      message = `Bien joué ! ${message}`;
    } else if (percentage >= 40) {
      emoji = '💪';
      message = `Pas mal ! ${message}`;
    } else {
      emoji = '📚';
      message = `Continuez à réviser ! ${message}`;
    }

    const alert = await this.alertController.create({
      header: `${emoji} Fin de la série !`,
      message: message,
      buttons: [
        {
          text: 'Voir les stats',
          handler: () => {
            this.router.navigate(['/history']);
          }
        },
        {
          text: 'Rejouer',
          handler: () => {
            this.resetQuiz();
            this.quizStarted = false;
            this.selectedCategory = '';
            this.loadFlashcards();
          }
        }
      ]
    });
    await alert.present();
    
    this.quizStarted = false;
  }

  // ------------------ CHECK ANSWER ------------------
  checkAnswer() {
    if (!this.userAnswer) {
      this.presentToast("Répondez d'abord à la question !");
      return;
    }
    this.hasAnswered = true;
    this.revealAnswer();
  }

  revealAnswer() {
    this.clearTimer();
    const card = this.flashcards[this.currentIndex];
    if (!card) return;

    let correct = false;
    if (card.type === 'text') {
      correct = card.answer.trim().toLowerCase() === this.userAnswer.trim().toLowerCase();
    } else if (card.type === 'mcq') {
      correct = card.answer === this.userAnswer;
    }

    if (correct) this.score++;
    this.totalAnswered++;
    this.showCorrectAnswer = true;

    // Enregistrer la tentative dans l'historique
    this.recordAttempt(card._id, this.userAnswer);

    this.presentToast(correct ? '✅ Correct !' : `❌ Faux ! Réponse : ${card.answer}`);

    this.autoNextTimeout = setTimeout(() => {
      this.navigateToCard(1);
    }, 1500);
  }

  // Enregistrer la tentative
  recordAttempt(flashcardId: string, userAnswer: string) {
    if (!this.userId) {
      console.warn('Utilisateur non connecté - tentative non enregistrée');
      return;
    }

    this.historyService.recordAttempt(this.userId, flashcardId, userAnswer).subscribe({
      next: (res) => {
        console.log('✅ Tentative enregistrée:', res);
      },
      error: (err) => {
        console.error('❌ Erreur enregistrement:', err);
      }
    });
  }

  // ------------------ TOAST ------------------
  async presentToast(message: string, duration = 2000) {
    const toast = await this.toastController.create({ message, duration, position: 'bottom' });
    toast.present();
  }
}