import { Component, OnInit, OnDestroy } from '@angular/core';
import { Flashcardservice } from '../../services/flashcardservice';
import { AlertController, ToastController } from '@ionic/angular';
import { Flashcard } from '../../models/flashcard.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-manage',
  templateUrl: 'manage.page.html',
  styleUrls: ['manage.page.scss'],
  standalone:false
})
export class ManagePage implements OnInit, OnDestroy {

  // Tableaux pour l'affichage (toutes les cartes, filtrées ou non)
  allFlashcards: Flashcard[] = [];
  filteredFlashcards: Flashcard[] = [];

  categories = ['Math', 'Histoire', 'Langues', 'Physique', 'Informatique'];
  
  // Nouvelle variable pour le filtre
  selectedCategoryFilter: string = '';

  // Gestion des totaux
  totalCards = 0;
  categoryCounts: { [key: string]: number } = {};

  // Modal (Ajout/Modification)
  isModalOpen = false;
  editMode = false;
  currentEditId: string | null = null;
  newFlashcard: Partial<Flashcard> = { question: '', answer: '', category: 'Math', type: 'text', options: [] };

  private flashcardSubscription: Subscription | undefined;

  constructor(
    private flashcardService: Flashcardservice,
    private alertController: AlertController,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    this.loadFlashcards();
  }

  ngOnDestroy() {
    if (this.flashcardSubscription) {
      this.flashcardSubscription.unsubscribe();
    }
  }

  // ------------------ CHARGEMENT ET FILTRAGE ------------------

  loadFlashcards() {
    if (this.flashcardSubscription) {
      this.flashcardSubscription.unsubscribe();
    }
    
    this.flashcardSubscription = this.flashcardService.getFlashcard().subscribe({
      next: (res: { data: Flashcard[] }) => {
        if (res.data) {
          this.allFlashcards = res.data;
          this.calculateTotals();
          this.applyFilter(); // Appliquer le filtre après le chargement
        }
      },
      error: err => console.error('Error fetching flashcards:', err)
    });
  }
  
  applyFilter() {
    if (!this.selectedCategoryFilter) {
      // Afficher toutes les cartes
      this.filteredFlashcards = [...this.allFlashcards];
    } else {
      // Filtrer par catégorie
      this.filteredFlashcards = this.allFlashcards.filter(
        card => card.category === this.selectedCategoryFilter
      );
    }
  }
  
  calculateTotals() {
    this.totalCards = this.allFlashcards.length;
    this.categoryCounts = {};

    for (const category of this.categories) {
      this.categoryCounts[category] = 0;
    }
    
    for (const card of this.allFlashcards) {
      const category = card.category || 'General';
      if (this.categoryCounts[category] !== undefined) {
        this.categoryCounts[category]++;
      } else if (!this.categories.includes(category)) {
        this.categories.push(category);
        this.categoryCounts[category] = 1;
      }
    }
  }

  // ------------------ MODAL (Ajout/Modification) ------------------
  // ... (Les méthodes openModal, closeModal, resetNewFlashcard, addOption, removeOption restent inchangées)

  openModal(edit = false, card: Flashcard | null = null) {
    this.editMode = edit;
    this.isModalOpen = true;

    if (edit && card) {
      this.currentEditId = card._id;
      this.newFlashcard = { ...card, options: card.options ? [...card.options] : [] };
    } else {
      this.resetNewFlashcard();
    }
  }

  closeModal() {
    this.isModalOpen = false;
    this.editMode = false;
    this.currentEditId = null;
    this.resetNewFlashcard();
  }

  resetNewFlashcard() {
    this.newFlashcard = { 
        question: '', 
        answer: '', 
        category: this.categories[0] || 'General', 
        type: 'text', 
        options: [] 
    };
  }

  addOption() {
    this.newFlashcard.options = this.newFlashcard.options || [];
    this.newFlashcard.options.push('');
  }

  removeOption(i: number) {
    this.newFlashcard.options?.splice(i, 1);
  }
  
  addFlashcard() {
    if (!this.newFlashcard.question || !this.newFlashcard.answer || !this.newFlashcard.category) {
      this.presentToast("Tous les champs (Question, Réponse, Catégorie) sont requis !");
      return;
    }
    
    if (this.newFlashcard.type === 'mcq') {
      if (!this.newFlashcard.options || this.newFlashcard.options.length < 2) {
        this.presentToast('Les QCM doivent avoir au moins 2 options');
        return;
      }
      if (!this.newFlashcard.options.includes(this.newFlashcard.answer)) {
        this.presentToast('La réponse correcte doit être incluse dans les options');
        return;
      }
    }

    const cardData: Flashcard = this.newFlashcard as Flashcard;

    const obs = this.editMode && this.currentEditId
      ? this.flashcardService.updateFlashCard(this.currentEditId, cardData)
      : this.flashcardService.createFlashCard(cardData);

    obs.subscribe({
      next: () => {
        this.loadFlashcards(); // Recharger toutes les cartes et réappliquer le filtre
        this.closeModal();
        this.presentToast(this.editMode ? 'Flashcard mise à jour !' : 'Flashcard ajoutée !');
      },
      error: err => console.error(err)
    });
  }
  
  // ------------------ SUPPRESSION ------------------

  async deleteFlashcard(card: Flashcard) {
    const alert = await this.alertController.create({
      header: 'Supprimer ?',
      message: 'Voulez-vous vraiment supprimer cette flashcard ?',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Supprimer',
          handler: () => {
            this.flashcardService.deleteFlashCard(card._id).subscribe({
              next: () => {
                this.loadFlashcards(); // Recharger pour mettre à jour la liste et les totaux
                this.presentToast('Flashcard supprimée !');
              },
              error: err => console.error(err)
            });
          }
        }
      ]
    });
    await alert.present();
  }

  // ------------------ TOAST ------------------
  
  async presentToast(message: string, duration = 2000) {
    const toast = await this.toastController.create({ message, duration, position: 'bottom' });
    toast.present();
  }
}