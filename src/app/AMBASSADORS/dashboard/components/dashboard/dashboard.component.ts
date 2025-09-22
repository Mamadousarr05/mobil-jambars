import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { Subject, forkJoin } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Installation5GService } from '../../services/installation5g.service';
import { AmbassadeurService } from '../../services/ambassadeur.service';
import { GeoService } from '../../services/geo.service';
import { Installation5G } from '../../models/installation5g.model';
import { Ambassadeur } from '../../models/ambassadeur.model';
import { Cell5G } from '../../models/installation5g.model';
import { environment } from '../../../../../environments/environment';

declare var mapboxgl: any;

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Statistiques KPIs
  totalInstallations: number = 0;
  eligibleInstallations: number = 0;
  nonEligibleInstallations: number = 0;
  installationsThisMonth: number = 0;
  installationsThisWeek: number = 0;
  installationsToday: number = 0;

  // Top 3 techniciens
  topTechnicians: Array<{
    ambassadorId: string;
    ambassadorName: string;
    department: string;
    installationsCount: number;
  }> = [];

  // Carte Mapbox
  map: any;
  installations: Installation5G[] = [];
  ambassadors: Ambassadeur[] = [];
  selectedMapFilter: string = 'all';
  mapViewType: string = 'markers'; // 'markers' ou 'heatmap'

  // Données cartographiques
  cells5G: Cell5G[] = [];

  // Géolocalisation
  userLocation: { lat: number; lng: number } | null = null;
  userLocationMarker: any = null;

  // Système d'onglets
  selectedTabIndex: number = 0;

  // États de chargement
  isDataLoaded = {
    ambassadors: false,
    stats: false,
    installations: false
  };

  constructor(
    private installation5GService: Installation5GService,
    private ambassadeurService: AmbassadeurService,
    private geoService: GeoService
  ) {}

  ngOnInit(): void {
    this.loadInitialData();
  }

  ngAfterViewInit(): void {
    this.initializeMap();
    this.getUserLocation();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.map) {
      this.map.remove();
    }
  }

  private loadInitialData(): void {
    forkJoin({
      installations: this.installation5GService.getInstallations5G(),
      ambassadors: this.ambassadeurService.getAmbassadors(),
      cells5G: this.geoService.getCells5G()
    }).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (data) => {
        this.installations = data.installations;
        this.ambassadors = data.ambassadors;
        this.cells5G = data.cells5G;
        
        this.calculateStatistics();
        this.calculateTopTechnicians();
        this.updateMapMarkers();
        
        this.isDataLoaded.installations = true;
        this.isDataLoaded.ambassadors = true;
        this.isDataLoaded.stats = true;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des données:', error);
      }
    });
  }

  private calculateStatistics(): void {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisWeekStart = new Date(today.getTime() - (today.getDay() * 24 * 60 * 60 * 1000));
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    this.totalInstallations = this.installations.length;
    
    this.eligibleInstallations = this.installations.filter(installation =>
      installation.eligibilite?.toLowerCase().includes('éligible') &&
      !installation.eligibilite?.toLowerCase().includes('non')
    ).length;
    
    this.nonEligibleInstallations = this.totalInstallations - this.eligibleInstallations;

    this.installationsToday = this.installations.filter(installation => {
      const installDate = new Date(installation.dateInstallation);
      return installDate >= today;
    }).length;

    this.installationsThisWeek = this.installations.filter(installation => {
      const installDate = new Date(installation.dateInstallation);
      return installDate >= thisWeekStart;
    }).length;

    this.installationsThisMonth = this.installations.filter(installation => {
      const installDate = new Date(installation.dateInstallation);
      return installDate >= thisMonthStart;
    }).length;
  }

  private calculateTopTechnicians(): void {
    const eligibleInstallations = this.installations.filter(installation =>
      installation.eligibilite?.toLowerCase().includes('éligible') &&
      !installation.eligibilite?.toLowerCase().includes('non')
    );

    const technicianStats = new Map<string, {
      ambassadorId: string;
      ambassadorName: string;
      department: string;
      installationsCount: number;
    }>();

    eligibleInstallations.forEach(installation => {
      const ambassador = this.ambassadors.find(a => a.id === installation.ambassadorId);
      if (ambassador) {
        const key = installation.ambassadorId;
        if (technicianStats.has(key)) {
          technicianStats.get(key)!.installationsCount++;
        } else {
          technicianStats.set(key, {
            ambassadorId: installation.ambassadorId,
            ambassadorName: `${ambassador.firstName} ${ambassador.lastName}`,
            department: ambassador.department,
            installationsCount: 1
          });
        }
      }
    });

    this.topTechnicians = Array.from(technicianStats.values())
      .sort((a, b) => b.installationsCount - a.installationsCount)
      .slice(0, 3);
  }

  private initializeMap(): void {
    if (typeof mapboxgl === 'undefined') {
      console.error('Mapbox GL JS not loaded');
      return;
    }

    mapboxgl.accessToken = environment.mapboxToken;

    this.map = new mapboxgl.Map({
      container: 'map',
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [-17.4441, 14.6928], // Dakar, Sénégal
      zoom: 10
    });

    this.map.on('load', () => {
      this.updateMapMarkers();
    });
  }

  private updateMapMarkers(): void {
    if (!this.map || !this.installations.length) return;

    // Effacer les marqueurs existants
    if (this.map.getLayer('installations')) {
      this.map.removeLayer('installations');
      this.map.removeSource('installations');
    }

    const filteredInstallations = this.getFilteredInstallations();

    if (this.mapViewType === 'markers') {
      this.addMarkersToMap(filteredInstallations);
    } else {
      this.addHeatmapToMap(filteredInstallations);
    }
  }

  private getFilteredInstallations(): Installation5G[] {
    switch (this.selectedMapFilter) {
      case 'eligible':
        return this.installations.filter(installation =>
          installation.eligibilite?.toLowerCase().includes('éligible') &&
          !installation.eligibilite?.toLowerCase().includes('non')
        );
      case 'non-eligible':
        return this.installations.filter(installation =>
          installation.eligibilite?.toLowerCase().includes('non')
        );
      default:
        return this.installations;
    }
  }

  private addMarkersToMap(installations: Installation5G[]): void {
    installations.forEach(installation => {
      const isEligible = installation.eligibilite?.toLowerCase().includes('éligible') &&
        !installation.eligibilite?.toLowerCase().includes('non');
      
      const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(
        `<div class="map-popup">
          <h3>Installation 5G</h3>
          <p><strong>Client:</strong> ${installation.nomClient} ${installation.prenomClient}</p>
          <p><strong>Éligibilité:</strong> ${installation.eligibilite}</p>
          <p><strong>Download:</strong> ${installation.download} Mbps</p>
          <p><strong>Upload:</strong> ${installation.upload} Mbps</p>
          <p><strong>Date:</strong> ${new Date(installation.dateInstallation).toLocaleDateString()}</p>
        </div>`
      );

      const marker = new mapboxgl.Marker({
        color: isEligible ? '#4CAF50' : '#F44336'
      })
        .setLngLat([installation.longitude, installation.latitude])
        .setPopup(popup)
        .addTo(this.map);
    });
  }

  private addHeatmapToMap(installations: Installation5G[]): void {
    const features = installations.map(installation => ({
      type: 'Feature',
      properties: {
        id: installation.id,
        download: installation.download
      },
      geometry: {
        type: 'Point',
        coordinates: [installation.longitude, installation.latitude]
      }
    }));

    this.map.addSource('installations', {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: features
      }
    });

    this.map.addLayer({
      id: 'installations',
      type: 'heatmap',
      source: 'installations',
      maxzoom: 15,
      paint: {
        'heatmap-weight': {
          property: 'download',
          type: 'exponential',
          stops: [
            [0, 0],
            [100, 1]
          ]
        },
        'heatmap-intensity': {
          stops: [
            [11, 1],
            [15, 3]
          ]
        },
        'heatmap-color': [
          'interpolate',
          ['linear'],
          ['heatmap-density'],
          0, 'rgba(33,102,172,0)',
          0.2, 'rgb(103,169,207)',
          0.4, 'rgb(209,229,240)',
          0.6, 'rgb(253,219,199)',
          0.8, 'rgb(239,138,98)',
          1, 'rgb(178,24,43)'
        ],
        'heatmap-radius': {
          stops: [
            [11, 15],
            [15, 20]
          ]
        }
      }
    });
  }

  private getUserLocation(): void {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.userLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          this.addUserLocationMarker();
        },
        (error) => {
          console.error('Erreur de géolocalisation:', error);
        }
      );
    }
  }

  private addUserLocationMarker(): void {
    if (!this.map || !this.userLocation) return;

    if (this.userLocationMarker) {
      this.userLocationMarker.remove();
    }

    this.userLocationMarker = new mapboxgl.Marker({
      color: '#007AFF'
    })
      .setLngLat([this.userLocation.lng, this.userLocation.lat])
      .setPopup(new mapboxgl.Popup().setHTML('<h3>Votre position</h3>'))
      .addTo(this.map);

    this.map.flyTo({
      center: [this.userLocation.lng, this.userLocation.lat],
      zoom: 12
    });
  }

  onMapFilterChange(filter: string): void {
    this.selectedMapFilter = filter;
    this.updateMapMarkers();
  }

  onMapViewTypeChange(viewType: string): void {
    this.mapViewType = viewType;
    this.updateMapMarkers();
  }

  onTabChange(index: number): void {
    this.selectedTabIndex = index;
  }

  refreshData(): void {
    this.isDataLoaded = {
      ambassadors: false,
      stats: false,
      installations: false
    };
    this.loadInitialData();
  }
}