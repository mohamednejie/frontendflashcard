import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserStateService {
  
  private userSubject = new BehaviorSubject<any>(null);
  public user$: Observable<any> = this.userSubject.asObservable();

  constructor() {
    console.log('🚀 UserStateService initialized');
    this.loadUser();
  }

  /**
   * Charger l'utilisateur depuis localStorage
   */
  loadUser(): void {
    try {
      const userStr = localStorage.getItem('user');
      if (userStr && userStr !== 'null') {
        const user = JSON.parse(userStr);
        console.log('✅ User loaded from localStorage:', user);
        this.userSubject.next(user);
      } else {
        console.log('ℹ️ No user in localStorage');
        this.userSubject.next(null);
      }
    } catch (error) {
      console.error('❌ Error loading user from localStorage:', error);
      this.userSubject.next(null);
      // Nettoyer le localStorage corrompu
      localStorage.removeItem('user');
    }
  }

  /**
   * Définir l'utilisateur et le sauvegarder
   */
  setUser(user: any): void {
    if (!user) {
      console.warn('⚠️ Trying to set null user');
      this.clearUser();
      return;
    }

    try {
      localStorage.setItem('user', JSON.stringify(user));
      this.userSubject.next(user);
      console.log('✅ User saved:', user);
    } catch (error) {
      console.error('❌ Error saving user:', error);
    }
  }

  /**
   * Supprimer l'utilisateur (déconnexion)
   */
  clearUser(): void {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    this.userSubject.next(null);
    console.log('🗑️ User cleared');
  }

  /**
   * Obtenir l'utilisateur actuel
   */
  getUser(): any {
    return this.userSubject.value;
  }

  /**
   * Vérifier si un utilisateur est connecté
   */
  isLoggedIn(): boolean {
    return this.userSubject.value !== null;
  }

  /**
   * Obtenir l'ID de l'utilisateur
   */
  getUserId(): string | null {
    const user = this.userSubject.value;
    return user ? user._id : null;
  }

  /**
   * Obtenir le nom d'utilisateur
   */
  getUsername(): string {
    const user = this.userSubject.value;
    return user?.username || 'Invité';
  }

  /**
   * Obtenir l'email de l'utilisateur
   */
  getEmail(): string {
    const user = this.userSubject.value;
    return user?.email || '';
  }

  /**
   * Mettre à jour des propriétés spécifiques de l'utilisateur
   */
  updateUser(updates: Partial<any>): void {
    const currentUser = this.userSubject.value;
    if (currentUser) {
      const updatedUser = { ...currentUser, ...updates };
      this.setUser(updatedUser);
    } else {
      console.warn('⚠️ Cannot update user: no user logged in');
    }
  }
}