import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$: Observable<boolean> = this.isAuthenticatedSubject.asObservable();

  constructor() {
    console.log('🚀 AuthService initialized');
    this.checkAuth();
  }

  /**
   * Vérifier si un utilisateur valide existe dans localStorage
   */
  private hasValidUser(): boolean {
    try {
      const userStr = localStorage.getItem('user');
      
      // ✅ Vérifier que user existe et n'est pas vide
      if (userStr && userStr !== 'null' && userStr !== '{}' && userStr !== 'undefined') {
        const user = JSON.parse(userStr);
        // ✅ Vérifier que user a un _id
        return user && user._id !== undefined && user._id !== null;
      }
      return false;
    } catch (error) {
      console.error('❌ Error checking user:', error);
      return false;
    }
  }

  /**
   * Vérifier l'authentification
   */
  checkAuth(): void {
    const isAuth = this.hasValidUser();
    this.isAuthenticatedSubject.next(isAuth);
    console.log('🔐 Auth check:', isAuth ? '✅ Connecté' : '❌ Non connecté');
  }

  /**
   * Obtenir le token
   */
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  /**
   * Obtenir l'utilisateur
   */
  getUser(): any {
    try {
      const userStr = localStorage.getItem('user');
      if (userStr && userStr !== 'null' && userStr !== '{}') {
        return JSON.parse(userStr);
      }
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Vérifier si l'utilisateur est authentifié
   */
  isAuthenticated(): boolean {
    // ✅ Vérifier directement à chaque appel
    return this.hasValidUser();
  }

  /**
   * Se connecter
   */
  login(token: string | null, user: any): void {
    // ✅ Token peut être null
    if (token) {
      localStorage.setItem('token', token);
    }
    localStorage.setItem('user', JSON.stringify(user));
    this.isAuthenticatedSubject.next(true);
    console.log('✅ AuthService: Logged in -', user?.username);
  }

  /**
   * Se déconnecter
   */
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.isAuthenticatedSubject.next(false);
    console.log('🗑️ AuthService: Logged out');
  }
}