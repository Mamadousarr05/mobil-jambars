import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class CacheService {
  private cache: Map<string, any> = new Map<string, any>();
  private readonly SESSION_STORAGE_KEY = 'angular_cache';

  constructor() {
    this.loadCacheFromSessionStorage();
  }

  // Charger le cache depuis sessionStorage
  private loadCacheFromSessionStorage(): void {
    const cachedData = sessionStorage.getItem(this.SESSION_STORAGE_KEY);
    if (cachedData) {
      const parsedData = JSON.parse(cachedData);
      Object.keys(parsedData).forEach(key => {
        this.cache.set(key, parsedData[key]);
      });
    }
  }

  // Sauvegarder le cache dans sessionStorage
  private saveToSessionStorage(): void {
    const cacheObject: { [key: string]: any } = {};
    this.cache.forEach((value, key) => {
      cacheObject[key] = value;
    });
    sessionStorage.setItem(this.SESSION_STORAGE_KEY, JSON.stringify(cacheObject));
  }

  // Récupérer une donnée du cache
  get<T>(key: string): { value: T; expiry?: number } | null {
    return this.cache.get(key) || null;
  }

  // Enregistrer une donnée dans le cache
  set<T>(key: string, value: T, expiryInMinutes?: number): void {
    if (expiryInMinutes) {
      const expiryTime = new Date().getTime() + (expiryInMinutes * 60 * 1000);
      this.cache.set(key, { value, expiry: expiryTime });
    } else {
      this.cache.set(key, { value });
    }
    this.saveToSessionStorage();
  }

  // Vérifier si une clé existe dans le cache et n'est pas expirée
  has(key: string): boolean {
    if (!this.cache.has(key)) return false;
    
    const cachedItem = this.cache.get(key);
    if (cachedItem.expiry && new Date().getTime() > cachedItem.expiry) {
      this.delete(key);
      return false;
    }
    return true;
  }

  // Supprimer une entrée du cache
  delete(key: string): void {
    this.cache.delete(key);
    this.saveToSessionStorage();
  }

  // Vider tout le cache
  clear(): void {
    this.cache.clear();
    sessionStorage.removeItem(this.SESSION_STORAGE_KEY);
  }

  // Gérer le cache pour les appels HTTP
  cachedRequest<T>(key: string, request: Observable<T>, expiryInMinutes?: number): Observable<T> {
    if (this.has(key)) {
      const cached = this.get<T>(key);
      return of(cached?.value as T);
    }

    return request.pipe(
      tap(response => {
        this.set(key, response, expiryInMinutes);
      })
    );
  }
}