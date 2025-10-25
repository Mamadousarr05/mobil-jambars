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
  private zoomEndTimeout: any;
  libelle: {} = {};
  downloadUrl: string = '';
  isSelectOpen: boolean = false;

  constructor(
    private http: HttpClient,
    private carteService: StatistiquedashboardService
  ) {}

  ngOnInit(): void {
    (mapboxgl as any).accessToken = 'pk.eyJ1IjoibWNpc3MiLCJhIjoiY2w5ZnR4ZjVvMGp6dTNucnFwaW51dW1veSJ9.QKLe5EHtREISWKRHYd6zIw';
    this.setActiveTab('touteslesplaques');
    this.initializeMap();
    this.getAllPlaquesCombined();
    // this.getlibelleEquipement(libelleequipement);

  }

  setActiveTab(activeTab: string) {
  this.activeTab = activeTab;

  if (this.activeTab === 'touteslesplaques') {
    this.getAllPlaquesCombined();
  } 
  else if (this.activeTab === 'vides') {
    this.getAllPboVides();
  } 
  else {
    let orderType = '';
    if (this.activeTab === 'densification') orderType = 'FTTH_DENSIFICATION_PLAQUES';
    if (this.activeTab === 'deploiement') orderType = 'FTTH_DÉPLOIEMENT_PLAQUES';
    if (this.activeTab === 'extension') orderType = 'FTTH_EXTENSIONS_PLAQUES';

    if (orderType) {
      this.getCartesByOrderType(orderType);
      const center = this.map.getCenter();
      this.loadPlaquesNearby(center.lng, center.lat);
    }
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
    this.getAllPlaquesCombined();
    this.setupPopupCloseBehavior();
  }

  handleGeolocation(e: any): void {
    this.togglePenetrationLayers(false);
    
    const visiblePlaques = this.cartes;

    setTimeout(() => {
      this.showAllPlaquePopups(visiblePlaques);
    }, 100);

    setTimeout(() => this.togglePenetrationLayers(true), 10000);
  }

togglePenetrationLayers(show: boolean): void {
  const layers = ['regions-border-line', 'senegal-border-line'];
  layers.forEach(layerId => {
    if (this.map.getLayer(layerId)) {
      this.map.setLayoutProperty(layerId, 'visibility', show ? 'visible' : 'none');
    }
  });
}


findPlaquesInView(): Carte[] {
  const bounds = this.map.getBounds();
  return this.cartes.filter(carte => {
    if (carte.location?.lon && carte.location?.lat) {
      return bounds.contains([carte.location.lon, carte.location.lat]);
    }
    return false;
  });
}

showPlaquePopups(plaques: Carte[]): void {
  this.markers.forEach(marker => marker.getPopup().remove());
  
  plaques.forEach(plaque => {
    const marker = this.markers.find(m => 
      m.getLngLat().lng === plaque.location?.lon && 
      m.getLngLat().lat === plaque.location?.lat
    );
    if (marker) {
      marker.getPopup().addTo(this.map);
    }
  });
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

    const geolocate = new mapboxgl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      trackUserLocation: true,
      showUserHeading: true
    });
  

    geolocate.on('geolocate', (e: any) => {
      this.handleGeolocation(e);
    });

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
    searchPlaqueButton.onclick = () => this.openSearchPlaquesPopup();

     // Bouton de recherche par Libelle PBO
      const searchLibelleButton = document.createElement('button');
      searchLibelleButton.className = 'mapboxgl-ctrl-icon';
      searchLibelleButton.type = 'button';
      searchLibelleButton.innerHTML = '🧭';
      searchLibelleButton.title = 'Recherche par libelle d\'équipement';
      searchLibelleButton.onclick = () => this.openSearchLibellePopup();


    // Conteneur pour les boutons de recherche
    const searchControlsContainer = document.createElement('div');
    searchControlsContainer.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
    searchControlsContainer.appendChild(searchCoordButton);
    searchControlsContainer.appendChild(searchPlaqueButton);

     const searchLibelleContainer = document.createElement('div');
      searchLibelleContainer.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
      searchLibelleContainer.appendChild(searchLibelleButton);

    this.map.addControl({
      onAdd: () => searchControlsContainer,
      onRemove: () => {
        searchControlsContainer.parentNode?.removeChild(searchControlsContainer);
      },
    }, 'top-left');

    this.map.addControl({
      onAdd: () => searchLibelleContainer,
      onRemove: () => {
        searchLibelleContainer.parentNode?.removeChild(searchLibelleContainer);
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
      }
    }, 200);
  });

  // Ajoutez cet écouteur d'événement :
  this.map.on('zoomend', () => {
    clearTimeout(this.zoomEndTimeout);
    this.zoomEndTimeout = setTimeout(() => {
      if (this.map.getZoom() > 12) {
        const center = this.map.getCenter();
        this.loadPlaquesNearby(center.lng, center.lat);
      }
    }, 500);
  });

   this.map.on('moveend', () => {
    if (this.map.getZoom() > 12) {
      const center = this.map.getCenter();
      this.loadPlaquesNearby(center.lng, center.lat);
    }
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

    this.map.on('zoom', () => {
      if (this.map.getZoom() > 12) { 
        const center = this.map.getCenter();
        this.loadPlaquesNearby(center.lng, center.lat);
      }
    });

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

  

    loadPlaquesNearby(lon: number, lat: number): void {
    if (this.map.getZoom() <= 12) return; // Ne charger que si zoom suffisant
    
    this.loading = true;
    this.carteService.getPlaquesNearby(lon, lat).subscribe(
      (plaques: Carte[]) => {
        console.log('Plaques reçues nearby:', plaques);
      
        let filteredPlaques = plaques;
        
        // Appliquer le filtre selon l'onglet actif
        if (this.activeTab === 'vides') {
          // Filtrer pour garder seulement les PBO vides (taux = 0)
          filteredPlaques = plaques.filter(carte => {
            const taux_OCCUP = carte.occupation_pbo?.taux_OCCUP__;
            console.log('Filtrage PBO vide - Taux:', taux_OCCUP, 'Carte:', carte.libelleequipement);
            return taux_OCCUP === 0 ;
          });
        } 
        else if (this.activeTab !== 'touteslesplaques') {
          // Filtrer par type de commande pour les autres onglets
          const orderType = this.getCurrentOrderType();
          filteredPlaques = plaques.filter(p => p.ordertype === orderType);
        }

        console.log('Plaques filtrées nearby:', filteredPlaques.length);

        // Vérifier les doublons
        const newPlaques = filteredPlaques.filter(newPlaque => {
          return !this.cartes.some(existingPlaque => 
            existingPlaque.location?.lon === newPlaque.location?.lon &&
            existingPlaque.location?.lat === newPlaque.location?.lat
          );
        });

        // Ajouter les nouvelles plaques à la liste existante
        this.cartes = [...this.cartes, ...newPlaques];

        // Ajouter les marqueurs sur la carte
        this.addMarkersToMap(newPlaques);
        this.loading = false;
        
        console.log(`Plaques ajoutées (${this.activeTab}):`, newPlaques.length);
      },
      (error) => {
        console.error('Erreur lors de la récupération des plaques:', error);
        this.loading = false;
      }
    );
  }
   
    private getCurrentOrderType(): string {
      switch (this.activeTab) {
        case 'densification': return 'FTTH_DENSIFICATION_PLAQUES';
        case 'deploiement': return 'FTTH_DÉPLOIEMENT_PLAQUES';
        case 'extension': return 'FTTH_EXTENSIONS_PLAQUES';
        default: return '';
      }
    }

    
  getAllPlaquesCombined(): void {
    this.loading = true;
    this.activeTab = 'touteslesplaques'; 
  
    forkJoin([
      this.carteService.getCartesByOrderType('FTTH_DÉPLOIEMENT_PLAQUES'),
      this.carteService.getCartesByOrderType('FTTH_DENSIFICATION_PLAQUES'),
      this.carteService.getCartesByOrderType('FTTH_EXTENSIONS_PLAQUES'),
    ]).subscribe(
      ([deploiement, densification, extensions]: any) => {
        
        this.cartes = [
          ...(Array.isArray(deploiement) ? deploiement : []),
          ...(Array.isArray(densification) ? densification : []),
          ...(Array.isArray(extensions) ? extensions : [])
        ];
        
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

 getAllPboVides(): void {
    this.loading = true;
    this.activeTab = 'vides'; 
  
    forkJoin([
      this.carteService.getCartesByOrderType('FTTH_DÉPLOIEMENT_PLAQUES'),
      this.carteService.getCartesByOrderType('FTTH_DENSIFICATION_PLAQUES'),
      this.carteService.getCartesByOrderType('FTTH_EXTENSIONS_PLAQUES'),
    ]).subscribe(
      ([deploiement, densification, extensions]: any) => {
        
        // Combiner tous les tableaux
        const allCartes = [
          ...(Array.isArray(deploiement) ? deploiement : []),
          ...(Array.isArray(densification) ? densification : []),
          ...(Array.isArray(extensions) ? extensions : [])
        ];
        
        console.log('Total cartes chargées:', allCartes.length);
        
        // Filtrer pour les PBO vides (taux = 0)
        this.cartes = allCartes.filter(carte => {
          const taux_OCCUP = carte.occupation_pbo?.taux_OCCUP__;
          const isVide = taux_OCCUP === 0 || taux_OCCUP === '0';
          if (isVide) {
            console.log('PBO vide trouvé:', carte.libelleequipement, 'Taux:', taux_OCCUP);
          }
          return isVide;
        });
        
        console.log('PBO vides trouvés:', this.cartes.length);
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
    if (!this.map) {
      console.error('Map non initialisée');
      return;
    }

    console.log('Ajout de marqueurs:', cartes.length, 'Onglet:', this.activeTab);

    cartes.forEach((carte) => {
      if (carte.location?.lon !== undefined && carte.location?.lat !== undefined && 
          !isNaN(carte.location.lon) && !isNaN(carte.location.lat)) {
        
        const markerExists = this.markers.some(marker => {
          const lngLat = marker.getLngLat();
          return lngLat.lng === carte.location?.lon && lngLat.lat === carte.location?.lat;
        });

        if (!markerExists) {
          const color = this.getColorForOrderType(String(carte.ordertype || ''));
          const popupContent = this.createPopupContent(carte);

          const el = document.createElement('div');
          el.style.width = '12px';
          el.style.height = '12px';
          el.style.backgroundColor = color;
          el.style.borderRadius = '50%';
          el.style.cursor = 'pointer';

          const popup = new mapboxgl.Popup({ 
            offset: 25,
            closeButton: true,
            closeOnClick: false
          }).setHTML(popupContent);

          const marker = new mapboxgl.Marker({ element: el })
            .setLngLat([carte.location.lon, carte.location.lat])
            .setPopup(popup)
            .addTo(this.map);

          this.markers.push(marker);
          console.log('Marqueur ajouté pour:', carte.libelleequipement);
        }
      } else {
        console.warn('Coordonnées invalides pour:', carte.libelleequipement);
      }
    });
  }

  showAllPlaquePopups(plaques: Carte[]): void {
    this.markers.forEach(marker => {
      const popup = marker.getPopup();
      if (popup.isOpen()) {
        popup.remove();
      }
    });
  
    plaques.forEach((plaque, index) => {
      setTimeout(() => {
        const marker = this.markers.find(m => 
          m.getLngLat().lng === plaque.location?.lon && 
          m.getLngLat().lat === plaque.location?.lat
        );
        if (marker) {
          marker.getPopup().addTo(this.map);
        }
      }, index * 50); 
    });
  }
  
  getColorForOrderType(orderType: string): string {
    switch (orderType.toUpperCase()) {
      case 'FTTH_DENSIFICATION_PLAQUES': return '#ffff00';
      case 'FTTH_DÉPLOIEMENT_PLAQUES': return '#49fa02';
      case 'FTTH_EXTENSIONS_PLAQUES': return '#5100cf';
      default: return '#000000';
    }
  }

  createPopupContent(carte: Carte): string {
    return `
      <div style="width: "350px">
        <p><strong style="color: #cf1804;">Equipement PBO :</strong> ${carte.occupation_pbo?.type_EQPT || 'N/A'}</p>
        <p><strong>Libellé Equipement :</strong> ${carte.libelleequipement || 'N/A'}</p>
        <p><strong>Type :</strong> ${carte.ordertype || 'Non spécifié'}</p>
        <p><strong>Programme :</strong> ${carte.programme || 'N/A'}</p>
        <p><strong>Statut PBO :</strong> ${carte.statutpbo || 'N/A'}</p>
        <p><strong>nb_BRIN_OCC :</strong> ${carte.occupation_pbo?.nb_BRIN_OCC || 'N/A'}</p>
        <p><strong>total_BRIN :</strong> ${carte.occupation_pbo?.total_BRIN || 'N/A'}</p>
        <p><strong>taux_OCCUP :</strong> ${carte.occupation_pbo?.taux_OCCUP__}</p>
        <p><strong>Commune :</strong> ${carte.occupation_pbo?.commune || 'N/A'}</p>
        <p><strong>Quartier :</strong> ${carte.occupation_pbo?.quartier || 'N/A'}</p>
        <p><strong>Plaque du PBO :</strong> ${carte.occupation_pbo?.plaque || 'N/A'}</p>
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
        <input id="lat-input" type="text" style="width: 100%; padding: 4px; margin-top: 4px;" placeholder="Ex: 14.69"><br/><br/>
        <label style="margin-top: 4px; font-weight: bold;">Longitude:</label>
        <input id="lng-input" type="text" style="width: 100%; padding: 4px; margin-top: 4px;" placeholder="Ex: -17.44"><br/><br/>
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


  initialZoomLevel: number = 16;
  searchAndZoomToPlaque(plaqueName: string): void {
    console.log('pour voir plaque',this.cartes) 
    const matchingCartes = this.cartes.filter(carte => 
      carte.plaque && carte.plaque.toLowerCase().includes(plaqueName.toLowerCase())
    );

    if (matchingCartes.length === 0) {
      alert(`Aucune plaque trouvée avec le nom "${plaqueName}"`);
      return;
    }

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
    
        const marker = this.markers.find(m =>
          m.getLngLat().lng.toFixed(6) === lon.toFixed(6) &&
          m.getLngLat().lat.toFixed(6) === lat.toFixed(6)
        );
    
        if (marker) {
          marker.getPopup().addTo(this.map);
        }
      } else {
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

      setupPopupCloseBehavior(): void {
        this.map.on('click', (e) => {
          const target = e.originalEvent.target as HTMLElement;
          const isPopupContent = target.closest('.mapboxgl-popup-content');
          const isCloseButton = target.closest('.mapboxgl-popup-close-button');
          
          if (!isPopupContent && !isCloseButton) {
            document.querySelectorAll('.mapboxgl-popup').forEach(popup => {
              (popup as HTMLElement).classList.remove('visible');
              setTimeout(() => {
                popup.remove();
              }, 100);
            });
          }
        });
      }

      getlibelleEquipement(libelleequipement: string) {
        return this.carteService.getlibelleEquipement(libelleequipement);
      }



      zoomToEquipementLocation(lat: number, lon: number, equipement: any): void {
        const existingMarker = this.markers.find(marker => 
            marker.getLngLat().lng === lon && 
            marker.getLngLat().lat === lat
        );

        if (existingMarker) {
            this.markers.forEach(m => m.getPopup().remove());
            existingMarker.getPopup().addTo(this.map);
        } else {
            const color = this.getColorForOrderType(String(equipement.ordertype || ''));
            const popupContent = this.createPopupContent(equipement);

            const el = document.createElement('div');
            el.style.width = '12px';
            el.style.height = '12px';
            el.style.backgroundColor = color;
            el.style.borderRadius = '50%';
            el.style.cursor = 'pointer';

            const popup = new mapboxgl.Popup({ 
                offset: 25,
                closeButton: true,
                closeOnClick: false
            }).setHTML(popupContent);

            const marker = new mapboxgl.Marker({ element: el })
                .setLngLat([lon, lat])
                .setPopup(popup)
                .addTo(this.map);

            this.markers.push(marker);
            marker.getPopup().addTo(this.map);
        }

        this.map.flyTo({
            center: [lon, lat],
            zoom: 20, 
            speed: 1.5
        });
      }


      openSearchLibellePopup(): void {
        const popupContent = `
          <div style="font-size: 13px;">
            <p style="margin-bottom: 8px; font-weight: bold; color: #cb4335;">Recherche par Libellé</p>
            <label style="margin-top:8px; font-weight: bold;">Libellé de l'équipement:</label>
            <input id="libelle-input" type="text" style="width: 100%; padding: 4px; margin-top: 4px;" placeholder="Ex: MBW_R06_CP314-315A" autocomplete="off"/>
            <ul id="suggestions" style="list-style: none; padding-left: 0; margin-top: 8px; max-height: 150px; overflow-y: auto;"></ul>
          </div>
        `;

        const popup = new mapboxgl.Popup({ closeOnClick: true })
          .setLngLat(this.map.getCenter())
          .setHTML(popupContent)
          .addTo(this.map);

        setTimeout(() => {
          const libelleInput = document.getElementById('libelle-input') as HTMLInputElement;
          const suggestionsList = document.getElementById('suggestions');

          let timeout: any;

          libelleInput.addEventListener('keyup', () => {
            const value = libelleInput.value.trim();
            if (timeout) clearTimeout(timeout);

            timeout = setTimeout(() => {
              if (value.length >= 3) {
                this.getlibelleEquipement(value).subscribe((results) => {
                  suggestionsList!.innerHTML = ''; 
                  results.forEach(equipement => {
                    const item = document.createElement('li');
                    item.style.cursor = 'pointer';
                    item.style.padding = '4px';
                    item.style.borderBottom = '1px solid #ccc';
                    item.textContent = typeof equipement.libelleequipement === 'string' ? equipement.libelleequipement : String(equipement.libelleequipement ?? '');

                    item.addEventListener('click', () => {
                      popup.remove();
                      if (
                        equipement.location &&
                        typeof equipement.location.lat === 'number' &&
                        typeof equipement.location.lon === 'number'
                      ) {
                        this.zoomToEquipementLocation(equipement.location.lat, equipement.location.lon, equipement);
                      } else {
                        alert('Coordonnées non disponibles pour cet équipement.');
                      }
                    });

                    suggestionsList!.appendChild(item);
                  });
                });
              } else {
                suggestionsList!.innerHTML = '';
              }
            }, 300); // debounce
          });
        }, 0);
      }

  
        searchAndZoomToLibelle(libelleValue: string): void {
          if (!libelleValue || libelleValue.trim() === '') {
            alert('Veuillez saisir un libellé valide.');
            return;
          }

          this.getlibelleEquipement(libelleValue);
        }

        getlibellePlaque(plaque: string): void {
        this.carteService.getlibellePlaque(plaque).subscribe(
          (res: any) => {
            this.cartes = res;


            const lat = this.cartes[0]?.location?.lat;
            const lon = this.cartes[0]?.location?.lon;

            if (lat && lon) {
              this.zoomToPlaqueLocation(lat, lon, this.cartes[0]);
            } else {
              alert('Coordonnées non disponibles pour ce libellé.');
            }
          },
          (error: any) => {
            console.error('Erreur lors de la récupération du libellé équipement', error);
            this.loading = false;
          }
        );
      }



      zoomToPlaqueLocation(lat: number, lon: number, equipement: any): void {
        const existingMarker = this.markers.find(marker => 
            marker.getLngLat().lng === lon && 
            marker.getLngLat().lat === lat
        );

        if (existingMarker) {
            this.markers.forEach(m => m.getPopup().remove());
            existingMarker.getPopup().addTo(this.map);
        } else {
            const color = this.getColorForOrderType(String(equipement.ordertype || ''));
            const popupContent = this.createPopupContent(equipement);

            const el = document.createElement('div');
            el.style.width = '12px';
            el.style.height = '12px';
            el.style.backgroundColor = color;
            el.style.borderRadius = '50%';
            el.style.cursor = 'pointer';

            const popup = new mapboxgl.Popup({ 
                offset: 25,
                closeButton: true,
                closeOnClick: false
            }).setHTML(popupContent);

            const marker = new mapboxgl.Marker({ element: el })
                .setLngLat([lon, lat])
                .setPopup(popup)
                .addTo(this.map);

            this.markers.push(marker);
            marker.getPopup().addTo(this.map);
        }

        this.map.flyTo({
            center: [lon, lat],
            zoom: 15, 
            speed: 1.5
        });
      }


        openSearchPlaquesPopup(): void {
          const popupContent = `
            <div style="font-size: 13px;">
              <p style="margin-bottom: 8px; font-weight: bold; color: #cb4335;">Recherche par Plaque</p>
              <label style="margin-top:8px; font-weight: bold;">Plaque du PBO:</label>
              <input id="libelle-input" type="text" style="width: 100%; padding: 4px; margin-top: 4px;" placeholder="Ex: MBW_R06"><br/><br/>
              <button id="search-libelle-btn" style="width: 100%; padding: 6px; background-color: #f39c12; color: white; border: none;">Rechercher</button>
            </div>
          `;
  
          const popup = new mapboxgl.Popup({ closeOnClick: true })
            .setLngLat(this.map.getCenter())
            .setHTML(popupContent)
            .addTo(this.map);
  
          setTimeout(() => {
            const libelleInput = document.getElementById('libelle-input') as HTMLInputElement;
            const searchBtn = document.getElementById('search-libelle-btn');
  
            if (searchBtn) {
              searchBtn.addEventListener('click', () => {
                const plaqueValue = libelleInput.value.trim();
                if (plaqueValue) {
                  this.searchAndZoomToPlaques(plaqueValue);
                  popup.remove();
                } else {
                  alert('Veuillez saisir une plaque.');
                }
              });
            }
          }, 0);
        }
  
        searchAndZoomToPlaques(plaqueValue: string): void {
          if (!plaqueValue || plaqueValue.trim() === '') {
            alert('Veuillez saisir un Plaque valide.');
            return;
          }

          this.getlibellePlaque(plaqueValue);
        }


        downloadKMZ(): void {
          const selectedCartes = this.activeTab === 'touteslesplaques'
            ? this.cartes
            : this.cartes.filter(c => c.ordertype === this.getCurrentOrderType());

          if (!selectedCartes.length) {
            alert("Aucune donnée à exporter.");
            return;
          }

          const kmlHeader = `<?xml version="1.0" encoding="UTF-8"?>
            <kml xmlns="http://www.opengis.net/kml/2.2">
            <Document><name>Plaques PBO</name>`;

          const kmlFooter = `</Document></kml>`;

          const placemarks = selectedCartes.map(carte => {
          const name = carte.libelleequipement || 'Inconnu';
          const programme = carte.programme || 'Inconnu';
          const commune = carte.occupation_pbo?.commune || 'Inconnu';
          const quartier = carte.occupation_pbo?.quartier || 'Inconnu';
          const nb_BRIN_OCC = carte.occupation_pbo?.nb_BRIN_OCC || 'Inconnu';
          const total_BRIN = carte.occupation_pbo?.total_BRIN || 'Inconnu';
          const taux_OCCUP = carte.occupation_pbo?.taux_OCCUP__ || 'Inconnu';
          const lat = carte.location?.lat;
          const lon = carte.location?.lon;

          const description = `
            <![CDATA[
              <div>
                <p><strong>Programme:</strong> ${programme}</p>
                <p><strong>Commune:</strong> ${commune}</p>
                <p><strong>Quartier:</strong> ${quartier}</p>
                <p><strong>Nb BRIN OCC:</strong> ${nb_BRIN_OCC}</p>
                <p><strong>Total BRIN:</strong> ${total_BRIN}</p>
                <p><strong>Taux OCCUP:</strong> ${taux_OCCUP}</p>
              </div>
            ]]>`;

          return `
            <Placemark>
              <name>${name}</name>
              <description>${description}</description>
              <Point>
                <coordinates>${lon},${lat},0</coordinates>
              </Point>
            </Placemark>
          `;
        }).join('\n');



          const fullKml = kmlHeader + placemarks + kmlFooter;
          const blob = new Blob([fullKml], { type: 'application/vnd.google-earth.kml+xml' });

          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          const filename = `plaques-${this.activeTab}.kml`;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }


}