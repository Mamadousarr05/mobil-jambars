# QoS Ambassadors - Configuration des Endpoints

## Configuration Environment

```typescript
export const environment = {
  API_QOS_AMBASSADORS: 'https://gateway.jambars.orange-sonatel.com',
  mapboxToken: 'pk.eyJ1IjoibWNpc3MiLCJhIjoiY2w5ZnR4ZjVvMGp6dTNucnFwaW51dW1veSJ9.QKLe5EHtREISWKRHYd6zIw'
};
```

## Endpoints Mappés par Service

### 🏠 Installation5GService
**Base URL:** `https://api.qosambassadors.com`

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/tunnel5gs` | Toutes installations |
| GET | `/ambassadors/{id}/tunnel5gs` | Installations par ambassadeur |
| GET | `/tunnel5gs/{id}` | Installation spécifique |
| POST | `/tunnel5gs` | Nouvelle installation |
| PUT | `/tunnel5gs/{id}` | Modifier installation |
| DELETE | `/tunnel5gs/{id}` | Supprimer installation |
| GET | `/tunnel5gs?start_date={date}&end_date={date}` | Par période |
| GET | `/tunnel5gs?eligibilite={status}` | Par éligibilité |

### 👥 AmbassadeurService
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/ambassadors` | Tous ambassadeurs |
| GET | `/ambassadors/{id}` | Ambassadeur spécifique |
| POST | `/ambassadors` | Nouvel ambassadeur |
| PUT | `/ambassadors/{id}` | Modifier ambassadeur |
| PATCH | `/ambassadors/{id}` | Mise à jour partielle |
| DELETE | `/ambassadors/{id}` | Supprimer ambassadeur |
| POST | `/ambassadors/import` | Import Excel |
| GET | `/ambassadors?department={dept}` | Par département |
| GET | `/ambassadors?status={status}` | Par statut |
| POST | `/ambassadors/sms` | SMS groupé |

### 🗺️ GeoService
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/cells5g` | Cellules réseau 5G |
| GET | `/api/communes` | Données géographiques |
| GET | `/api/communes?region={region}` | Communes par région |
| GET | `/api/communes?department={dept}` | Communes par département |
| GET | `/installations/{id}/photos` | Photos installation |
| POST | `/installations/{id}/photos` | Upload photo |
| GET | `/ambassadors/{id}/data-history` | Historique ambassadeur |
| POST | `/sms/bulk` | SMS groupé |
| GET | `/sms/history` | Historique SMS |

### 📊 Statistiques & Exports
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/stats/installations?period={period}` | Stats par période |
| GET | `/stats/technicians` | Performance techniciens |
| GET | `/stats/technicians/{id}` | Performance individuelle |
| GET | `/stats/regional` | Statistiques régionales |
| POST | `/exports/installations/pdf` | Export PDF |
| POST | `/exports/installations/excel` | Export Excel |
| GET | `/exports/ambassadors/template` | Template ambassadeurs |

### 🔔 Notifications
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/notifications` | Toutes notifications |
| GET | `/notifications?ambassador_id={id}` | Par ambassadeur |
| POST | `/notifications/{id}/read` | Marquer comme lu |

## Utilisation dans les Composants

### Dashboard Principal
```typescript
// Chargement initial des données
forkJoin({
  installations: this.installation5GService.getInstallations5G(),
  ambassadors: this.ambassadeurService.getAmbassadors(),
  cells5G: this.geoService.getCells5G()
}).subscribe(data => {
  // Traitement des données
});
```

### Statistiques
```typescript
// Données pour graphiques
this.installation5GService.getInstallationsByDateRange(startDate, endDate)
this.geoService.getInstallationStats('month', '2024-01')
```

### Carte Mapbox
```typescript
// Cellules 5G pour la carte
this.geoService.getCells5G().subscribe(cells => {
  this.addCellsToMap(cells);
});

// Photos des installations
this.geoService.getInstallationPhotos(installationId)
```

### Classement Techniciens
```typescript
// Performance des techniciens
this.geoService.getTechnicianPerformance()
this.ambassadeurService.getAmbassadors()
```

## Structure des Réponses API

### Installation5G
```json
{
  "id": "inst_123",
  "numDemande": "DEM-2024-001",
  "nomClient": "Dupont",
  "prenomClient": "Jean",
  "eligibilite": "éligible",
  "download": 150.5,
  "upload": 45.2,
  "latitude": 14.6928,
  "longitude": -17.4441,
  "ambassadorId": "amb_456",
  "dateInstallation": "2024-01-15T10:30:00Z"
}
```

### Ambassadeur
```json
{
  "id": "amb_456",
  "firstName": "Mohamed",
  "lastName": "Fall",
  "phoneNumber": "+221701234567",
  "email": "m.fall@orange.sn",
  "department": "Dakar",
  "status": "actif",
  "profileName": "Technicien Senior"
}
```

### Cell5G
```json
{
  "id": "cell_789",
  "techno": "5G",
  "nameSite": "Dakar_Center_001",
  "cellName": "DKR001_5G",
  "latitude": 14.6928,
  "longitude": -17.4441,
  "properties": {
    "physicalCellId5G": 123,
    "band": 78,
    "tac5G": 456
  }
}
```

## Gestion des Erreurs

Tous les services incluent une gestion d'erreur centralisée via le `QosService` qui :
- Log les erreurs dans la console
- Retourne des observables d'erreur
- Peut déclencher des notifications via `NotificationService`

## Authentification

Les requêtes HTTP incluent automatiquement les headers d'authentification configurés dans l'intercepteur Angular existant du projet.