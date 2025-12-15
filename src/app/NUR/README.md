# Vue NUR – Documentation Fonctionnelle

## 1. Vue d’ensemble

La page `NurViewsComponent` affiche les indicateurs et graphes liés au NUR (Network Usage Ratio) pour une date donnée :

- Indicateurs quotidiens (NUR global et par techno).
- Évolution horaire (30mn) sur la journée en cours.
- Carte d’évolution NUR (Jour, Semaine, Mois, Année/Mois, Année/Semaine).
- Graphe NUR par région.
- Heatmap.

Les données sont récupérées via des services Angular dédiés (`WeatherDataService`, `NurHourlyService`, `nurRegionsService`, etc.) qui consomment les endpoints *NUR optimisés* côté backend.

---

## 2. Requêtes lancées au démarrage

Dans `ngOnInit()` de `NurViewsComponent` :

```ts
this.loadWeatherData(this.today);
// Vue par défaut de la carte d'évolution : Jour
this.currentView = 'day';
this.isLoadingChart = true;
this.chartLoadError = false;
// Carte d’évolution (Jour)
this.loadDailyEvolution(this.today);
// Évolution horaire 30mn
this.loadData30mn(this.today);
```

### 2.1 Requêtes effectivement lancées

1. **Données quotidiennes agrégées (top + cartes jour)**  
   - Méthode : `loadWeatherData(this.today)`  
   - Service : `WeatherDataService.getDailyData(date)`  
   - Endpoints appelés :
     - `GET mobile/nurT-optimized/daily/value/{date}`
     - `GET mobile/nurT-optimized/daily/techno/{date}`
     - `GET mobile/nurT-optimized/daily/history/{yesterday}/{30}`
   - Utilisation :
     - Alimente `weatherData.today` et `dayRange`.
     - Remplit les indicateurs `nur2G`, `nur3G`, `nur4G`, `nur5G`.
     - Prépare les données mensuelles historiques (`prepareChartData`).

2. **Carte d’évolution – Vue Jour (agrégée)**  
   - Méthode : `loadDailyEvolution(this.today)`  
   - Service : `WeatherDataService.getEvolutionDataJour(date)`  
   - Endpoint : `GET mobile/nurT-optimized/evolution/Jour/{date}`  
   - Utilisation :
     - Alimente la **carte d’évolution Jour** (bloc du bas, vue `currentView === 'day'`).

3. **Bloc Évolution horaire 30mn**  
   - Méthode : `loadData30mn(this.today)`  
   - Service : `NurHourlyService.getDaily30mn(date)`  
   - Endpoint : `GET mobile/nurT-optimized/daily/all/{date}`  
   - Utilisation :
     - Alimente `nurByHour` utilisé dans le bloc **“Évolution horaire”** (barres verticales heure par heure).

---

## 3. Services et endpoints

### 3.1 `WeatherDataService` (`nurServices/nur-data-services.ts`)

#### 3.1.1 Données quotidiennes agrégées

```ts
getDailyData(date: string): Observable<NurData>
```

- Utilise (privé) :
  - `GET mobile/nurT-optimized/daily/value/{date}`
  - `GET mobile/nurT-optimized/daily/techno/{date}`
  - `GET mobile/nurT-optimized/daily/history/{date}/{days}`
- Recompose une structure de type :

```ts
{
  today,
  dayRange,
  nur2G,
  nur3G,
  nur4G,
  nur5G
}
```

#### 3.1.2 Évolution mensuelle

```ts
getEvolutionDataMois(date: string, type: string)
  → GET mobile/nurT-optimized/evolution/Mois/{date}
```

#### 3.1.3 Évolution hebdomadaire (jour par jour)

```ts
getEvolutionDataSemaine(date: string, type: string)
  → GET mobile/nurT-optimized/evolution/Semaine/{date}
```

#### 3.1.4 Évolution annuelle (Mois / Semaine)

```ts
getEvolutionData(date: string, type: string)
  → GET mobile/nurT-optimized/evolution/{type}/{date}
  // type: 'Annee' ou 'Annee-Week'
```

#### 3.1.5 Évolution Jour (carte)

```ts
getEvolutionDataJour(date: string)
  → GET mobile/nurT-optimized/evolution/Jour/{date}
```

### 3.2 `NurHourlyService` (`nurServices/nur-hourly-service.ts`)

#### 3.2.1 Évolution horaire 30mn

```ts
getDaily30mn(date: string)
  → GET mobile/nurT-optimized/daily/all/{date}
```

- Réponse actuelle : tableau simple `[{ id, date, nur, exclus }, ...]`.
- Transformé dans `loadData30mn` pour remplir `nurByHour`.

---

## 4. Détail des graphes et blocs

### 4.1 Bloc “Évolution horaire” (30mn)

- **Template** : bloc "Évolution horaire" dans `nur-views.component.html`.
- **Données** : `nurByHour`.
- **Source** : `loadData30mn(date)` → `NurHourlyService.getDaily30mn(date)` → `/daily/all/{date}`.

**Utilité métier** :

- Visualiser l’**évolution intra-journalière** du NUR (toutes les 30 minutes).
- Identifier les **pics horaires** (charges, dégradations) sur la journée.

### 4.2 Carte d’évolution – Vue Jour

- **Méthode de chargement** : `loadDailyEvolution(date)`.
- **Service** : `WeatherDataService.getEvolutionDataJour(date)`.
- **Endpoint** : `/evolution/Jour/{date}`.

**Utilité métier** :

- Afficher l’évolution du NUR sur la journée au **niveau "carte"** (agrégée).
- Vue par défaut de la carte d’évolution.

### 4.3 Graphe hebdomadaire – Évolution NUR Semaine

- **Chargement** : `loadWeeklyData(date)` → `getEvolutionDataSemaine(date, 'week')`.
- **Endpoint** : `/evolution/Semaine/{date}`.
- **Graphe** : construit par `buildWeeklyChart(response)` → objet `chartWeek`.

**Utilité métier** :

- Comparer la **semaine en cours** à la **semaine précédente**.
- Lire l’évolution jour par jour sur 7 jours.

### 4.4 Graphe mensuel – Évolution NUR Mois

- **Chargement** : `loadMonthlyData(date)` → `getEvolutionDataMois(date, 'month')`.
- **Endpoint** : `/evolution/Mois/{date}`.
- **Graphe** : `buildMonthlyChart(response)` → `chartMonth`.

`response.data` = mois courant, `response.lastData` = mois précédent.

**Utilité métier** :

- Visualiser l’évolution journalière du NUR sur le **mois courant**.
- Comparer **M** vs **M‑1**.

### 4.5 Graphes annuels – Mois et Semaine

#### 4.5.1 Annuel par mois

- **Chargement** : `loadYearlyData(date)` → `getEvolutionData(date, 'Annee')`.
- **Endpoint** : `/evolution/Annee/{date}`.
- **Graphe** : `buildYearlyChart(response)` → `chartYear`.

**Utilité métier** :

- Vision **macro** annuelle par mois.
- Comparaison année courante vs année précédente.

#### 4.5.2 Annuel par semaine

- **Chargement** : `loadYearlyWeekData(date)` → `getEvolutionData(date, 'Annee-Week')`.
- **Endpoint** : `/evolution/Annee-Week/{date}`.
- **Graphe** : `buildYearlyWeekChart(response)` → `chartYearWeek`.

**Utilité métier** :

- Lecture **hebdomadaire** sur l’année.
- Identifier des semaines particulièrement dégradées.

### 4.6 Graphe NUR par région

- **Chargement** : `loadRegionsData()`.
- **Service** : `nurRegionsService.getMap(todayDate)`.
- **Endpoint** : endpoint map régions (voir `NurRegionsService`).
- **Graphe** : `regionsChartOptions` (chart Apex barres) alimenté avec :
  - Catégories = noms de régions.
  - Séries = NUR 2G / 3G / 4G / 5G.

**Utilité métier** :

- Comparer les **régions** entre elles.
- Mettre en évidence les zones les plus pénalisantes.

---

## 5. Résumé

- Au démarrage de la vue NUR, les requêtes critiques sont :
  - `getDailyData(today)` (agrégats jour + historique).
  - `getEvolutionDataJour(today)` (carte d’évolution Jour).
  - `getDaily30mn(today)` (évolution horaire 30mn).
- Chaque graphe dispose :
  - D’un **service** Angular dédié.
  - D’un ou plusieurs **endpoints** NUR optimisés.
  - D’une **utilité métier spécifique** (horaire, jour, semaine, mois, année, régions).
