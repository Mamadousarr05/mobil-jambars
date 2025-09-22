# QoS Ambassadors - Configuration Gateway Jambars

## ✅ Refactorisation basée sur la structure NUR

### 🔧 Service de base : QosAmbassadorsService

**Inspiré de `NurbService`**, ce service gère tous les appels HTTP avec la gateway :

```typescript
@Injectable({ providedIn: "root" })
export class QosAmbassadorsService {
  serverURL = environment.API_QOS_AMBASSADORS; // https://gateway.jambars.orange-sonatel.com
  
  get(url: any): any {
    url = this.serverURL + "/" + url;
    return this.httpClient.get<any>(encodeURI(url));
  }
  
  post(url: any, data: any): any {
    url = this.serverURL + "/" + url;
    return this.httpClient.post<any>(encodeURI(url), data);
  }
  
  // put, patch, delete suivent le même pattern
}
```

### 🌐 Configuration Environment

```typescript
export const environment = {
  API_QOS_AMBASSADORS: 'https://gateway.jambars.orange-sonatel.com',
  mapboxToken: 'pk.eyJ1IjoibWNpc3MiLCJhIjoiY2w5ZnR4ZjVvMGp6dTNucnFwaW51dW1veSJ9.QKLe5EHtREISWKRHYd6zIw'
};
```

### 📡 Endpoints Finaux avec Gateway

**Base URL:** `https://gateway.jambars.orange-sonatel.com`

#### Installation5GService
| Endpoint | URL Complète |
|----------|--------------|
| `getInstallations5G()` | `GET https://gateway.jambars.orange-sonatel.com/tunnel5gs` |
| `getInstallationsByAmbassadorId(id)` | `GET https://gateway.jambars.orange-sonatel.com/ambassadors/{id}/tunnel5gs` |
| `createInstallation5G(data)` | `POST https://gateway.jambars.orange-sonatel.com/tunnel5gs` |
| `getInstallationsByDateRange(start, end)` | `GET https://gateway.jambars.orange-sonatel.com/tunnel5gs?start_date={start}&end_date={end}` |

#### AmbassadeurService
| Endpoint | URL Complète |
|----------|--------------|
| `getAmbassadors()` | `GET https://gateway.jambars.orange-sonatel.com/ambassadors` |
| `addAmbassador(data)` | `POST https://gateway.jambars.orange-sonatel.com/ambassadors` |
| `importAmbassadors(file)` | `POST https://gateway.jambars.orange-sonatel.com/ambassadors/import` |
| `sendSMSToAmbassadors(ids, message)` | `POST https://gateway.jambars.orange-sonatel.com/ambassadors/sms` |

#### GeoService
| Endpoint | URL Complète |
|----------|--------------|
| `getCells5G()` | `GET https://gateway.jambars.orange-sonatel.com/api/cells5g` |
| `getCommunes()` | `GET https://gateway.jambars.orange-sonatel.com/api/communes` |
| `getInstallationStats(period, date)` | `GET https://gateway.jambars.orange-sonatel.com/stats/installations?period={period}&date={date}` |
| `exportInstallationsPDF(ids)` | `POST https://gateway.jambars.orange-sonatel.com/exports/installations/pdf` |

### 🔄 Migration des Services

**Avant (structure générique):**
```typescript
constructor(private qosService: QosService) {}
getInstallations5G(): Observable<Installation5G[]> {
  return this.qosService.get<Installation5G[]>('tunnel5gs');
}
```

**Après (structure NUR):**
```typescript
constructor(private qosAmbassadorsService: QosAmbassadorsService) {}
getInstallations5G(): Observable<Installation5G[]> {
  return this.qosAmbassadorsService.get('tunnel5gs');
}
```

### 🏗️ Avantages de cette Structure

1. **Cohérence** avec l'architecture existante du projet (NUR, FIBRE, etc.)
2. **Simplicité** : Un seul service de base pour tous les appels HTTP
3. **Maintenance** : Plus facile à maintenir et déboguer
4. **Réutilisabilité** : Pattern reproductible pour d'autres modules
5. **Performance** : Moins d'abstraction, appels directs

### 🚀 Services Actualisés

- ✅ **QosAmbassadorsService** : Service de base inspiré de NurbService
- ✅ **Installation5GService** : Refactorisé avec nouvelles URLs
- ✅ **AmbassadeurService** : Migré vers la gateway
- ✅ **GeoService** : Endpoints statistiques et géographiques
- ✅ **NotificationService** : Interface utilisateur (MatSnackBar)

### 📦 Module Dashboard

Tous les services sont correctement injectés dans le `DashboardModule` :

```typescript
providers: [
  QosAmbassadorsService,    // Service de base
  Installation5GService,    // Installations 5G
  AmbassadeurService,       // Gestion ambassadeurs
  GeoService,              // Cartes et stats
  NotificationService      // UI notifications
]
```

### 🔗 Prêt pour Production

Le dashboard QoS Ambassadors est maintenant **entièrement configuré** pour utiliser la gateway Jambars avec :
- Architecture cohérente avec le projet NUR
- Endpoints mappés sur `https://gateway.jambars.orange-sonatel.com`
- Services typés et documentés
- Gestion d'erreurs intégrée
- Compatible avec l'authentification existante