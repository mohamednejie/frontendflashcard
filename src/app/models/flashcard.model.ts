export interface Flashcard {
  _id: string;
  question: string;
  answer: string;
  type: 'text' | 'mcq';       // type de question : texte ou QCM
  options?: string[];         // uniquement pour QCM
  category?: string;
  createdAt: string;
  updatedAt: string;
  isFlopped?: boolean;        // pour le flip de la carte
  fadeOut?: boolean;          // animation optionnelle
}

export interface FlasshcardResponse {
  status: string;
  data: Flashcard[];
}
