import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import * as mapboxgl from 'mapbox-gl';
import { HttpClient } from '@angular/common/http';
import { Carte } from '../models/carte';
import { StatistiquedashboardService } from '../services/statistiquedashboard.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-mapbox',
  templateUrl: './mapbox.component.html',
  styleUrls: ['./mapbox.component.scss'],
})
export class MapboxComponent implements OnInit, AfterViewInit, OnDestroy {
  map!: mapboxgl.Map;
  regionsData: any;
  loading = true;
  activeTab = 'touteslesplaques';
  cartes: Carte[] = [];
  markers: mapboxgl.Marker[] = [];
  latitude: number | null = null;
  longitude: number | null = null;

  constructor(
    private http: HttpClient,
    private carteService: StatistiquedashboardService
  ) {}

  ngOnInit(): void {
    (mapboxgl as any).accessToken = 'pk.eyJ1IjoibWNpc3MiLCJhIjoiY2w5ZnR4ZjVvMGp6dTNucnFwaW51dW1veSJ9.QKLe5EHtREISWKRHYd6zIw';
    this.setActiveTab('deploiement');
    this.initializeMap();
  }

  setActiveTab(activeTab: string) {
    this.activeTab = activeTab;

    if (this.activeTab === 'deploiement') {
      this.getAllPlaquesCombined();
    } else {
      let orderType = '';
      if (this.activeTab === 'densification') orderType = 'FTTH_DENSIFICATION_PLAQUES';
      if (this.activeTab === 'deploiement') orderType = 'FTTH_DÉPLOIEMENT_PLAQUES';
      if (this.activeTab === 'extension') orderType = 'FTTH_EXTENSIONS_PLAQUES';

      if (orderType) this.getCartesByOrderType(orderType);
    }
  }

  ngAfterViewInit(): void {
    if (!this.map?.loaded()) {
      this.initializeMap();
    } else {
      setTimeout(() => this.map?.resize(), 100);
    }
  }

  initializeMap(): void {
    this.map = new mapboxgl.Map({
      container: 'map',
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [-14.4524, 14.4974],
      zoom: 6,
    });

    this.addMapControls();
    this.setupMapEvents();
  }

  addMapControls(): void {
    this.map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right');
    this.map.addControl(
      new mapboxgl.GeolocateControl({
        positionOptions: { enableHighAccuracy: true },
        trackUserLocation: true,
        showUserHeading: true,
      }),
      'top-right'
    );
    this.map.addControl(new mapboxgl.FullscreenControl(), 'top-left');
    this.map.addControl(
      new mapboxgl.ScaleControl({ maxWidth: 80, unit: 'metric' }),
      'bottom-right'
    );

    // Bouton de recherche par coordonnées
    const searchCoordButton = document.createElement('button');
    searchCoordButton.className = 'mapboxgl-ctrl-icon';
    searchCoordButton.type = 'button';
    searchCoordButton.innerHTML = '📍';
    searchCoordButton.title = 'Recherche par coordonnées';
    searchCoordButton.style.marginBottom = '10px';
    searchCoordButton.onclick = () => this.openSearchCoordPopup();

    // Bouton de recherche de plaque
    const searchPlaqueButton = document.createElement('button');
    searchPlaqueButton.className = 'mapboxgl-ctrl-icon';
    searchPlaqueButton.type = 'button';
    searchPlaqueButton.innerHTML = '🔍';
    searchPlaqueButton.title = 'Recherche de plaque';
    searchPlaqueButton.onclick = () => this.openSearchPlaquePopup();


    // Conteneur pour les boutons de recherche
    const searchControlsContainer = document.createElement('div');
    searchControlsContainer.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
    searchControlsContainer.appendChild(searchCoordButton);
    searchControlsContainer.appendChild(searchPlaqueButton);

    this.map.addControl({
      onAdd: () => searchControlsContainer,
      onRemove: () => {
        searchControlsContainer.parentNode?.removeChild(searchControlsContainer);
      },
    }, 'top-left');
  }

  setupMapEvents(): void {
    this.map.on('load', () => {
      this.fetchRegionsData();
      setTimeout(() => {
        this.map.resize();
        if (this.cartes.length) {
          this.addMarkersToMap(this.cartes);
        } else {
          setTimeout(() => {
            if (this.cartes.length) {
              this.addMarkersToMap(this.cartes);
            }
          }, 500);
        }
      }, 200);

      setTimeout(() => this.map.resize(), 1000);
    });

    this.map.on('error', (error: any) => {
      console.error('Map error:', error);
      setTimeout(() => this.initializeMap(), 1000);
    });
  }

  fetchRegionsData(): void {
    this.http.get('assets/regions_senegal.json').subscribe(
      (data: any) => {
        this.regionsData = data;
        this.addRegionsBorders();
        this.addSenegalBorder();
        this.loading = false;
      },
      (error) => {
        console.error('Error loading regions data:', error);
        this.loading = false;
      }
    );
  }

  addRegionsBorders(): void {
    if (!this.regionsData || !this.map) return;

    try {
      if (this.map.getSource('regions-borders')) {
        this.map.removeLayer('regions-border-line');
        this.map.removeSource('regions-borders');
      }

      this.map.addSource('regions-borders', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: this.regionsData.map((region: any) => ({
            type: 'Feature',
            geometry: {
              type: 'Polygon',
              coordinates: region.ring,
            },
            properties: {
              name: region.region,
            },
          })),
        },
      });

      this.map.addLayer({
        id: 'regions-border-line',
        type: 'line',
        source: 'regions-borders',
        layout: {},
        paint: {
          'line-color': '#000000',
          'line-width': 2,
          'line-opacity': 0.8,
        },
      });
    } catch (e) {
      console.error('Error adding regions borders:', e);
    }
  }

  addSenegalBorder(): void {
    if (!this.regionsData || !this.map) return;

    const senegalBorder = this.regionsData.find((region: any) => region.region === 'Senegal');

    if (senegalBorder?.ring) {
      try {
        if (this.map.getSource('senegal-border')) {
          this.map.removeLayer('senegal-border-line');
          this.map.removeSource('senegal-border');
        }

        this.map.addSource('senegal-border', {
          type: 'geojson',
          data: {
            type: 'Feature',
            geometry: {
              type: 'Polygon',
              coordinates: senegalBorder.ring,
            },
            properties: {
              name: 'Sénégal',
            },
          },
        });

        this.map.addLayer({
          id: 'senegal-border-line',
          type: 'line',
          source: 'senegal-border',
          layout: {},
          paint: {
            'line-color': '#000000',
            'line-width': 3,
            'line-opacity': 1,
          },
        });
      } catch (e) {
        console.error('Error adding Senegal border:', e);
      }
    }
  }

  getAllPlaquesCombined(): void {
    this.loading = true;

    forkJoin([
      this.carteService.getCartesByOrderType('FTTH_DÉPLOIEMENT_PLAQUES'),
    ]).subscribe(
      ([deploiement]: any) => {
        this.cartes = Array.isArray(deploiement) ? deploiement : [];
        this.clearMarkers();
        this.addMarkersToMap(this.cartes);
        this.loading = false;
      },
      (error) => {
        console.error('Error fetching plaques:', error);
        this.loading = false;
      }
    );
  }

  getCartesByOrderType(ordertype: string): void {
    this.loading = true;
    this.carteService.getCartesByOrderType(ordertype).subscribe(
      (res: any) => {
        this.cartes = res || [];
        this.clearMarkers();
        this.addMarkersToMap(this.cartes);
        this.loading = false;
      },
      (error: any) => {
        console.error(`Error fetching ${ordertype}:`, error);
        this.loading = false;
      }
    );
  }

  addMarkersToMap(cartes: Carte[]): void {
    if (!this.map) return;

    cartes.forEach((carte) => {
      if (carte.location?.lon !== undefined && carte.location?.lat !== undefined) {
        const color = this.getColorForOrderType(String(carte.ordertype || ''));
        const popupContent = this.createPopupContent(carte);

        const marker = new mapboxgl.Marker({ color })
          .setLngLat([carte.location.lon, carte.location.lat])
          .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(popupContent))
          .addTo(this.map);

        this.markers.push(marker);
      }
    });
  }

  getColorForOrderType(orderType: string): string {
    switch (orderType.toUpperCase()) {
      case 'FTTH_DENSIFICATION_PLAQUES': return '#c0392b';
      case 'FTTH_DÉPLOIEMENT_PLAQUES': return '#138d75';
      case 'FTTH_EXTENSIONS_PLAQUES': return '#E67E22';
      default: return '#3498DB';
    }
  }

  createPopupContent(carte: Carte): string {
    return `
      <div style="min-width: 250px">
        <p><strong>Plaque :</strong> ${carte.plaque || 'Plaque'}</p>
        <p><strong>Type :</strong> ${carte.ordertype || 'Non spécifié'}</p>
        <p><strong>Code :</strong> ${carte.codeequipement || 'N/A'}</p>
        <p><strong>Équipement :</strong> ${carte.typedéquipement || 'N/A'}</p>
      </div>
    `;
  }

  clearMarkers(): void {
    this.markers.forEach(marker => marker.remove());
    this.markers = [];
  }

  openSearchCoordPopup(): void {
    const popupContent = `
      <div style="font-size: 13px;">
        <p style="margin-bottom: 8px; font-weight: bold; color: #cb4335;">Recherche par coordonnées</p>
        <label style="margin-top:8px; font-weight: bold;">Latitude:</label>
        <input id="lat-input" type="number" style="width: 100%; padding: 4px; margin-top: 4px;" placeholder="Ex: 14.69"><br/><br/>
        <label style="margin-top: 4px; font-weight: bold;">Longitude:</label>
        <input id="lng-input" type="number" style="width: 100%; padding: 4px; margin-top: 4px;" placeholder="Ex: -17.44"><br/><br/>
        <button id="search-coord-btn" style="width: 100%; padding: 6px; background-color: #f39c12; color: white; border: none;">Rechercher</button>
      </div>
    `;

    const popup = new mapboxgl.Popup({ closeOnClick: true })
      .setLngLat(this.map.getCenter())
      .setHTML(popupContent)
      .addTo(this.map);

    setTimeout(() => {
      const latInput = document.getElementById('lat-input') as HTMLInputElement;
      const lngInput = document.getElementById('lng-input') as HTMLInputElement;
      const searchBtn = document.getElementById('search-coord-btn');

      if (searchBtn) {
        searchBtn.addEventListener('click', () => {
          const lat = parseFloat(latInput.value);
          const lng = parseFloat(lngInput.value);
          if (!isNaN(lat) && !isNaN(lng)) {
            this.map.flyTo({ center: [lng, lat], zoom: 20, essential: true });
            popup.remove();
          } else {
            alert('Veuillez saisir des coordonnées valides.');
          }
        });
      }
    }, 0);
  }

  openSearchPlaquePopup(): void {
    const popupContent = `
      <div style="font-size: 13px;">
        <p style="margin-bottom: 8px; font-weight: bold; color: #cb4335;">Recherche de plaque</p>
        <label style="margin-top:8px; font-weight: bold;">Nom de la plaque:</label>
        <input id="plaque-input" type="text" style="width: 100%; padding: 4px; margin-top: 4px;" placeholder="Ex: NFO_X28"><br/><br/>
        <button id="search-plaque-btn" style="width: 100%; padding: 6px; background-color: #f39c12; color: white; border: none;">Rechercher</button>
      </div>
    `;

    const popup = new mapboxgl.Popup({ closeOnClick: true })
      .setLngLat(this.map.getCenter())
      .setHTML(popupContent)
      .addTo(this.map);

    setTimeout(() => {
      const plaqueInput = document.getElementById('plaque-input') as HTMLInputElement;
      const searchBtn = document.getElementById('search-plaque-btn');

      if (searchBtn) {
        searchBtn.addEventListener('click', () => {
          const plaqueName = plaqueInput.value.trim();
          if (plaqueName) {
            this.searchAndZoomToPlaque(plaqueName);
            popup.remove();
          } else {
            alert('Veuillez saisir un nom de plaque.');
          }
        });
      }
    }, 0);
  }

  searchAndZoomToPlaque(plaqueName: string): void {
    // Filtrer les cartes pour trouver celles qui correspondent à la plaque recherchée
    const matchingCartes = this.cartes.filter(carte => 
      carte.plaque && carte.plaque.toLowerCase().includes(plaqueName.toLowerCase())
    );

    if (matchingCartes.length === 0) {
      alert(`Aucune plaque trouvée avec le nom "${plaqueName}"`);
      return;
    }

    // Si une seule plaque trouvée, zoomer dessus
    if (matchingCartes.length === 1) {
      const carte = matchingCartes[0];
      const lon = carte.location?.lon;
      const lat = carte.location?.lat;
    
      if (lon !== undefined && lat !== undefined) {
        this.map.flyTo({
          center: [lon, lat],
          zoom: 20,
          essential: true
        });
    
        // Ouvrir le popup du marqueur
        const marker = this.markers.find(m =>
          m.getLngLat().lng.toFixed(6) === lon.toFixed(6) &&
          m.getLngLat().lat.toFixed(6) === lat.toFixed(6)
        );
    
        if (marker) {
          marker.getPopup().addTo(this.map);
        }
      } else {
        // Coordonnées manquantes : recentrage sur la position actuelle
        this.map.flyTo({
          center: this.map.getCenter(),
          zoom: 20,
          essential: true
        });
      }
    
      return;
    }
    

    if (matchingCartes.length > 1) {
        const bounds = new mapboxgl.LngLatBounds();

        matchingCartes.forEach(carte => {
          const lon = carte.location?.lon;
          const lat = carte.location?.lat;

          if (lon !== undefined && lat !== undefined) {
            bounds.extend([lon, lat]);
          }
        });

        this.map.fitBounds(bounds, {
          padding: 50,
          maxZoom: 15
        });

        const firstCarte = matchingCartes[0];
        const firstLon = firstCarte.location?.lon;
        const firstLat = firstCarte.location?.lat;

        if (firstLon !== undefined && firstLat !== undefined) {
          const firstMarker = this.markers.find(m =>
            m.getLngLat().lng.toFixed(6) === firstLon.toFixed(6) &&
            m.getLngLat().lat.toFixed(6) === firstLat.toFixed(6)
          );

          if (firstMarker) {
            firstMarker.getPopup().addTo(this.map);
          }
        }
      }
    }

  ngOnDestroy(): void {
    if (this.map && typeof this.map.remove === 'function') {
      this.clearMarkers();
      this.map.remove();
      this.map = null as any;
    }
  }
}