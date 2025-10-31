import { HttpClient } from '@angular/common/http';
import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import * as mapboxgl from 'mapbox-gl';
import { Saturation } from '../models/saturation';
import { SaturationService } from '../services/saturation.service';
import { EQLByRegion } from '../models/EqlRegion';
import { StatistiquedashboardService } from '../services/statistiquedashboard.service';
import { Extension } from '../models/extension';
import { Densifications } from '../models/densification';
import { SaturationRegion } from '../models/saturationRegion';

@Component({
  selector: 'app-mapbox-saturation',
  templateUrl: './mapbox-saturation.component.html',
  styleUrls: ['./mapbox-saturation.component.scss'],
})
export class MapboxSaturationComponent  implements OnInit, AfterViewInit, OnDestroy {

  map!: mapboxgl.Map;
  regionsData: any;
  loading = true;
  activeTab: string | null = 'touteslesclients';
  communesData: any;
  mapLoaded = false;
  cartes: Saturation[] = [];
  extensions: Extension[] = [];
  densifications: Densifications[] = [];
  markers: mapboxgl.Marker[] = [];
  currentMarker: mapboxgl.Marker | null = null;
  kpis: SaturationRegion[] = [];
  clientKPI: any;
  pboDensifKPI: any;

  constructor(private http: HttpClient, private saturationService:SaturationService, private statistiqueEql: SaturationService) {}

  ngOnInit(): void {
    (mapboxgl as any).accessToken =
      'pk.eyJ1IjoibWNpc3MiLCJhIjoiY2w5ZnR4ZjVvMGp6dTNucnFwaW51dW1veSJ9.QKLe5EHtREISWKRHYd6zIw';
      this.getEQLS();
    
  }

  private async loadPboData(): Promise<void> {
      return new Promise((resolve) => {
        if (this.cartes && this.cartes.length > 0) {
          resolve();
          return;
        }
        setTimeout(() => {
          resolve();
        }, 100);
      });
    }

    activeStatuses: { [key: string]: boolean } = {
        'BLOCAGE': true,
        'LIVRÉ': true,
        'TRAVAUX EN COURS': true,
        'A RECETTER': true
      };

      toggleStatus(status: string) {
          this.activeStatuses[status] = !this.activeStatuses[status];
          this.clearMapLayers();
          this.clearMarkers();

          if (this.map) {
              const currentZoom = this.map.getZoom();
              if (currentZoom === 6) {
                  return;
              }
              if (currentZoom >= 12) {
                  this.map.setZoom(13);
                  this.applyStatusFilter();
              }
          }
      }


      isStatusActive(status: string): boolean {
        return this.activeStatuses[status];
      }
      applyStatusFilter() {
        this.markers.forEach(marker => {
          marker.remove();
        });

        this.displayCurrentTab();
      }



    clearAllFilters() {
      this.activeTab = 'touteslesclients';
      Object.keys(this.activeStatuses).forEach(key => {
        this.activeStatuses[key] = true;
      });
    }

   setActiveTab(tab: string) {
      const currentZoom = this.map?.getZoom() ?? 0;

      if (currentZoom === 6) {
          this.activeTab = tab;
          return;
      }

      if (this.activeTab === tab) {
          this.activeTab = null;
          this.clearMapLayers();
          this.clearMarkers();

          if (currentZoom >= 12 && this.map) {
              this.map.setZoom(13);
          }

          return;
      }

      this.activeTab = tab;
      this.clearMapLayers();
      this.clearMarkers();

      if (currentZoom >= 12 && this.map) {
          this.map.setZoom(13);
      }

      if (!this.mapLoaded) {
          this.map.once('load', () => {
              this.displayCurrentTab();
          });
      } else {
          this.displayCurrentTab();
      }
   }

  
    private displayCurrentTab() {
      if (!this.activeTab) return;

      const zoom = this.map.getZoom();
      const center = this.map.getCenter();

      if (zoom > 12) {
        this.removeOccupationOverlays();

        if (this.activeTab === 'touteslesclients') {
          this.loadClientsNearby(center.lng, center.lat);
          this.loadExtensionNearby(center.lng, center.lat);
          this.loadDensificationNearby(center.lng, center.lat);
        }

        if (this.activeTab === 'pbo_extension') {
          this.loadClientsNearby(center.lng, center.lat);
          this.loadExtensionNearby(center.lng, center.lat);
        }

        if (this.activeTab === 'pbo_densification') {
          this.loadClientsNearby(center.lng, center.lat);
          this.loadDensificationNearby(center.lng, center.lat);
        }
      }

      this.loadPboData().then(() => {
        if (this.regionsData) {
          this.displayRegionsData();
        } else {
          this.fetchRegionsData();
        }
      });
    }


    displayRegions(): void {
    if (!this.regionsData) {
      this.fetchRegionsData();
    } else {
      this.displayRegionsData();
    }
  }

    getEQLS(): void {
    this.statistiqueEql.getTauxSaturationRegion().subscribe(
      (res: any) => {
        this.kpis = res;
      // console.log('EQL par région récupérés:', this.kpis); 
        this.displayRegions();
        this.loading = false;
      },
      (error: any) => {
        console.error('Erreur lors de la récupération des statistiques des régions', error);
        this.loading = false;
      }
    );
   }

  

    

    fetchCommunesForSaturation(): void {
      this.http.get('assets/Communes_GeoJSON.json').subscribe(
        (data: any) => {
          this.communesData = data;
          
            this.displayCommunesSaturation();
          
          this.loading = false;
        },
        (error) => {
          console.error('Erreur lors du chargement des communes:', error);
          this.loading = false;
        }
      );
    }

    getColorWithOpacity(taux: number): string {
    const opacity = Math.max(0, Math.min(taux / 100, 1));

    if (taux < 30) {
      return `rgba(122, 240, 255, ${opacity.toFixed(2)})`; 
    } else if (taux >= 30 && taux <= 40) {
      return `rgba(57, 207, 240, ${opacity.toFixed(2)})`; 
    } else {
      return `rgba(2, 200, 255, ${opacity.toFixed(2)})`; 
    }
  }


    displayRegionsData(): void {
        if (!this.map || !this.map.loaded() || !this.regionsData || !this.kpis.length) return;
    
        this.regionsData.forEach((region: any) => {
          if (!region.region || !region.ring) return;
    
          let geometryType: 'Polygon' | 'MultiPolygon' = 'Polygon';
          let coordinates = region.ring;
    
          if (Array.isArray(region.ring[0][0][0])) {
            geometryType = 'MultiPolygon';
          }
    
          const stat = this.kpis.find((k) =>
            k.region && region.region && this.normalizeRegionName(String(k.region)) === this.normalizeRegionName(String(region.region))
          );
    
          if (!stat) {
            console.warn(`❌ Pas de correspondance pour la région : ${region.region}`);
          }
    
          const tauxPenetration = stat ? stat.taux_saturation : 0;
          const fillColor = this.getColorWithOpacity(tauxPenetration ?? 0);
          const sourceId = `region-${region.region.replace(/\s+/g, '-')}`;
    
          try {
            if (this.map.getSource(sourceId)) {
              return;
            }
    
            this.map.addSource(sourceId, {
              type: 'geojson',
              data: {
                type: 'Feature',
                geometry: {
                  type: geometryType,
                  coordinates: coordinates,
                },
                properties: {
                  name: region.region,
                  taux: tauxPenetration,
                  total_pbos: stat?.total_pbos,
                  pbos_satures: stat?.pbos_satures,
                
                },
              },
            });
    
            this.map.addLayer({
              id: sourceId,
              type: 'fill',
              source: sourceId,
              layout: {},
              paint: {
                'fill-color': fillColor,
                'fill-opacity': 0.8,
              },
            });
    
            this.map.addLayer({
              id: `${sourceId}-border`,
              type: 'line',
              source: sourceId,
              layout: {},
              paint: {
                'line-color': '#000',
                'line-width': 2,
              },
            });
    
            this.map.addLayer({
              id: `${sourceId}-label`,
              type: 'symbol',
              source: sourceId,
              layout: {
                'text-field': ['get', 'name','Moustapha'],
                'text-size': 12,
                'text-offset': [0, 1],
                'text-anchor': 'top',
              },
              paint: {
                'text-color': '#ffffffff',
              },
            });
    
            this.map.on('click', sourceId, (e: any) => {
              const feature = e.features[0];
              const regionName = feature.properties.name;
              const TotalPbos = feature.properties.total_pbos ?? 'A Venir';
              const PboSature = feature.properties.pbos_satures ?? 'A Venir';
              const taux = feature.properties.taux?.toFixed(2) ?? '0';
              const menage = feature.properties.menage ?? 'N/A';
              
              const popup = new mapboxgl.Popup({
                className: 'custom-popup',
                closeButton: true,
                closeOnClick: false
              })
                .setLngLat(e.lngLat)
                .setHTML(
                  `<div class="popup-content">
                    <h3 style="color: #cf1804;"><strong> ${regionName}</strong></h3>
                   <div class="popup-row">
                      <span class="popup-label"><strong>Taux de Saturation:</strong></span>
                      <span class="popup-value">${taux}%</span>
                    </div>
                    
                    <div class="popup-row">
                      <span class="popup-label"><strong>Nombre Total PBO:</strong></span>
                      <span class="popup-value">${TotalPbos}</span>
                    </div>
                    <div class="popup-row">
                      <span class="popup-label"><strong>Nombre PBO Saturée:</strong></span>
                      <span class="popup-value">${PboSature}</span>
                    </div>
                   
                  </div>`
                )
                .addTo(this.map);
    
              setTimeout(() => {
                const popupElement = document.querySelector('.custom-popup');
                if (popupElement) {
                  popupElement.classList.add('visible');
                }
              }, 50);
            });

            if (!this.map.getLayer(`${sourceId}-label`)) {
              this.map.addLayer({
                id: `${sourceId}-label`,
                type: 'symbol',
                source: sourceId,
                layout: {
                  'text-field': ['concat', ['get', 'name'], '\n', ['get', 'nb_pbo_vides'], 'Clients/PBOs saturés'],
                  'text-size': 10,
                  'text-offset': [0, 1],
                  'text-allow-overlap': false
                },
                paint: {
                  'text-color': '#000',
                  'text-halo-color': '#fff',
                  'text-halo-width': 2
                }
              });
            }
    
            this.map.on('mouseenter', sourceId, () => {
              this.map.getCanvas().style.cursor = 'pointer';
            });
    
            this.map.on('mouseleave', sourceId, () => {
              this.map.getCanvas().style.cursor = '';
            });
    
          } catch (error) {
            console.error(`Erreur lors de l'ajout de la couche ${region.region}:`, error);
          }
        });
      }

      normalizeRegionName(name: string): string {
        return name
          .trim()
          .toLowerCase()              
          .normalize('NFD')                
          .replace(/[\u0300-\u036f]/g, '')  
          .replace(/['’]/g, '')             
          .replace(/œ/g, 'oe')             
          .replace(/[-]/g, ' ')            
          .replace(/\s+/g, ' ')            
          .trim()                          
          .replace(/^m(?!b)/, 'm$1');       
      }

  ngAfterViewInit(): void {
    this.map = new mapboxgl.Map({
      container: 'map',
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [-14.4524, 14.4974],
      zoom: 6,
    });

      // Bouton de recherche de localité
      const searchPlaqueButton = document.createElement('button');
      searchPlaqueButton.className = 'mapboxgl-ctrl-icon';
      searchPlaqueButton.type = 'button';
      searchPlaqueButton.innerHTML = '🔍';
      searchPlaqueButton.title = 'Recherche de Localité';
      searchPlaqueButton.onclick = () => this.openSearchLocalitePopup();

      // Bouton de recherche par coordonnées
      const searchCoordButton = document.createElement('button');
      searchCoordButton.className = 'mapboxgl-ctrl-icon';
      searchCoordButton.type = 'button';
      searchCoordButton.innerHTML = '📍';
      searchCoordButton.title = 'Recherche par coordonnées';
      searchCoordButton.onclick = () => this.openSearchCoordPopup();

      // Bouton de recherche par Numero de Demande
      const searchNumDemandeButton = document.createElement('button');
      searchNumDemandeButton.className = 'mapboxgl-ctrl-icon';
      searchNumDemandeButton.type = 'button';
      searchNumDemandeButton.innerHTML = '🧭';
      searchNumDemandeButton.title = 'Recherche par Numéro de Demande';
      searchNumDemandeButton.onclick = () => this.openSearchNumDemandePopup();


      const searchControlsContainer = document.createElement('div');
      searchControlsContainer.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
      searchControlsContainer.appendChild(searchPlaqueButton);

      const searchPositionContainer = document.createElement('div');
      searchPositionContainer.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
      searchPositionContainer.appendChild(searchCoordButton);

      const searchNumDemandeContainer = document.createElement('div');
      searchNumDemandeContainer.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
      searchNumDemandeContainer.appendChild(searchNumDemandeButton);

    this.map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right');
    this.map.addControl(
      new mapboxgl.GeolocateControl({
        positionOptions: {
          enableHighAccuracy: true,
        },
        trackUserLocation: true,
        showUserHeading: true,
      }),
      'top-right'
    );
    this.map.addControl(new mapboxgl.FullscreenControl(), 'top-right');
    this.map.addControl(
      new mapboxgl.ScaleControl({ maxWidth: 80, unit: 'metric' }),
      'bottom-right'
    );

    this.map.addControl({
      onAdd: () => searchControlsContainer,
      onRemove: () => {
        searchControlsContainer.parentNode?.removeChild(searchControlsContainer);
      },
    }, 'top-left');

    this.map.addControl({
      onAdd: () => searchPositionContainer,
      onRemove: () => {
        searchPositionContainer.parentNode?.removeChild(searchPositionContainer);
      },
    }, 'top-left');

    this.map.addControl({
      onAdd: () => searchNumDemandeContainer,
      onRemove: () => {
        searchNumDemandeContainer.parentNode?.removeChild(searchNumDemandeContainer);
      },
    }, 'top-left');

    this.map.on('load', () => {
      this.displayRegions();
      this.displayCurrentTab();
      this.setupPopupCloseBehavior();
    });

    this.map.on('error', (error: any) => {
      console.error('Error on the map:', error);
    });

    this.map.on('zoomend', () => {
      this.checkZoomAndLoadPlaques();
    });

    this.map.on('moveend', () => {
      this.checkZoomAndLoadPlaques();
    });

    

  }

  fetchRegionsData(): void {
    this.http.get('assets/regions_senegal.json').subscribe(
      (data: any) => {
        this.regionsData = data;
        this.displayRegionsData();
        this.loading = false;
      },
      (error) => {
        console.error('Erreur lors du chargement du fichier JSON des régions:', error);
        this.loading = false;
      }
    );
  }

   clearMarkers(): void {
      this.markers = this.markers.filter(marker => {
        const isUserMarker = marker.getElement().classList.contains('mapboxgl-user-location');
        if (!isUserMarker) {
          marker.remove();
          return false;
        }
        return true;
      });
    }

  initializeMap(): void {
    if (!this.regionsData) {
      console.warn('Les données des régions ne sont pas encore chargées.');
      return;
    }

    if (this.map) {
      this.map.remove();
    }

    this.map = new mapboxgl.Map({
      container: 'map',
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [-14.4524, 14.4974],
      zoom: 6,
    });

   

    // ➕ Contrôles Mapbox encore (au cas où)
    this.map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right');
    this.map.addControl(
      new mapboxgl.GeolocateControl({
        positionOptions: {
          enableHighAccuracy: true,
        },
        trackUserLocation: true,
        showUserHeading: true,
      }),
      'top-right'
    );
    this.map.addControl(new mapboxgl.FullscreenControl(), 'top-right');
    this.map.addControl(
      new mapboxgl.ScaleControl({ maxWidth: 80, unit: 'metric' }),
      'bottom-right'
    );

    this.map.on('load', () => {
      //this.addRegionsBorders(this.regionsData);
      //this.addSenegalBorder(this.regionsData);
     
    });

    

    this.map.on('error', (error: any) => {
      console.error('Error on the map:', error);
    });
  }

  addRegionsBorders(regions: any): void {
    this.map.addSource('regions-borders', {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: regions.map((region: any) => ({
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
      
    });
  }

  addSenegalBorder(regions: any): void {
    const senegalBorder = regions.find((region: any) => region.region === 'Senegal');

    if (!senegalBorder || !senegalBorder.ring) {
      console.warn("Les données de la frontière du Sénégal sont introuvables.");
      return;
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
        'line-width': 7,
      },
    });
  }


      displayCommunesSaturation(): void {
      if (!this.map || !this.map.loaded() || !this.communesData) return;

      if (this.communesData.type !== "FeatureCollection" || !Array.isArray(this.communesData.features)) {
        console.error("Format de données communes invalide");
        return;
      }

      console.log('🗺️ Affichage optimisé des PBO vides');
      
      const center = this.map.getCenter();
    //  this.loadPboVides(center.lng, center.lat);

    //  const pboVidesParCommune = this.compterPboVidesParCommune();
    //  console.log('PBO vides comptés:', pboVidesParCommune);

      const sourceId = 'communes-pbo-vides-optimise';
      
      const features = this.communesData.features.map((feature: any) => {
        const properties = feature.properties || {};
        const name = properties.nom_commune;
     //   const nbPboVides = pboVidesParCommune.get(this.normalizeRegionName(String(name))) || 0;
      //  const fillColor = this.getColorForPboVides(nbPboVides);
        
        return {
          type: 'Feature',
          geometry: feature.geometry,
          properties: {
            name: name,
          //  nb_pbo_vides: nbPboVides,
            commune: name,
           fill_color: '#74D4FF'
          }
        };
      });

      if (this.map.getSource(sourceId)) {
        this.map.removeSource(sourceId);
      }

      this.map.addSource(sourceId, {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: features
        }
      });

      if (!this.map.getLayer(sourceId)) {
        this.map.addLayer({
          id: sourceId,
          type: 'fill',
          source: sourceId,
          paint: {
            'fill-color': ['get', 'fill_color'],
            'fill-opacity': 0.6
          }
        });
      }

      if (!this.map.getLayer(`${sourceId}-border`)) {
        this.map.addLayer({
          id: `${sourceId}-border`,
          type: 'line',
          source: sourceId,
          paint: {
            'line-color': '#000',
            'line-width': 1
          }
        });
      }

      if (!this.map.getLayer(`${sourceId}-label`)) {
        this.map.addLayer({
          id: `${sourceId}-label`,
          type: 'symbol',
          source: sourceId,
          layout: {
            'text-field': ['concat', ['get', 'name'], '\n', ['get', 'nb_pbo_vides'], 'Clients/PBOs saturés'],
            'text-size': 10,
            'text-offset': [0, 1],
            'text-allow-overlap': false
          },
          paint: {
            'text-color': '#000',
            'text-halo-color': '#fff',
            'text-halo-width': 2
          }
        });
      }

      this.setupCommuneEvents(sourceId, 'saturation');

    }

    clearMapLayers(): void {
    if (!this.map || !this.map.getStyle()) return;
  
    const layers = this.map.getStyle().layers;
    if (!layers) return;
  
    for (let layer of layers) {
      if (layer.id.includes('region') || layer.id.includes('touteslesclients') || layer.id.includes('commune') || layer.id.includes('saturation') ) {
        try {
          if (this.map.getLayer(layer.id)) {
            this.map.removeLayer(layer.id);
          }
          const sourceId = layer.id.split('-border')[0].split('-label')[0];
          if (this.map.getSource(sourceId)) {
            this.map.removeSource(sourceId);
          }
        } catch (error) {
          console.warn(`Erreur lors de la suppression de la couche ${layer.id}:`, error);
        }
      }
    }
  }


private setupCommuneEvents(sourceId: string, communeName: string): void {
  this.map.on('click', sourceId, (e: any) => {
    const feature = e.features[0];
    const communeName = feature.properties.name;
    const nbPboVides = feature.properties.nb_pbo_vides || 0;
    
    new mapboxgl.Popup()
      .setLngLat(e.lngLat)
      .setHTML(`<div class="popup-content">
          <h3 style="color: #cf1804;"><strong>${communeName}</strong></h3>
          <div class="popup-row">
            <span class="popup-label"><strong>Client et Pbo Saturée:</strong></span>
            <span class="popup-value">Zoom requis</span>FE
          </div>
          <div class="popup-row">
            <span class="popup-label"><strong>Statut:</strong></span>
            <span class="popup-value">Zoomez la commune ${communeName}</span>
          </div>
        </div>`)
      .addTo(this.map);
  });

  this.map.on('mouseenter', sourceId, () => {
    this.map.getCanvas().style.cursor = 'pointer';
  });

  this.map.on('mouseleave', sourceId, () => {
    this.map.getCanvas().style.cursor = '';
  });
}

checkZoomAndLoadPlaques(): void {
  const currentZoom = this.map.getZoom();
  
  if (currentZoom > 12) { 
    this.removeOccupationOverlays();
    const center = this.map.getCenter();

    if (this.activeTab === 'touteslesclients') {
      const center = this.map.getCenter();
    this.loadClientsNearby(center.lng, center.lat);
    this.loadExtensionNearby(center.lng, center.lat);
    this.loadDensificationNearby(center.lng, center.lat);

    } 
     if (this.activeTab === 'pbo_extension') {
      this.loadClientsNearby(center.lng, center.lat); 
      this.loadExtensionNearby(center.lng, center.lat);
    }

     if (this.activeTab === 'pbo_densification') {
      this.loadClientsNearby(center.lng, center.lat); 
      this.loadDensificationNearby(center.lng, center.lat);
    }

  } else {
    this.clearMarkers();
    if (this.activeTab) {
      this.displayCurrentTab();
    }
  }
}

  private removeOccupationOverlays(): void {
  if (!this.map || !this.map.getStyle()) return;

  const layers = this.map.getStyle().layers;
  if (!layers) return;

  const keepLayers = ['background', 'road', 'water', 'building', 'marker'];

  for (const layer of layers) {
      if (layer.id.includes('commune') || 
          layer.id.includes('touteslesclients') || 
          layer.id.includes('region') ) {
          try {
              if (this.map.getLayer(layer.id)) {
                  this.map.removeLayer(layer.id);
              }
              const sourceId = layer.id.split('-border')[0].split('-label')[0];
              if (this.map.getSource(sourceId)) {
                  this.map.removeSource(sourceId);
              }
          } catch (error) {
              console.warn(`Erreur lors de la suppression de la couche ${layer.id}:`, error);
          }
      }
  }
}

loadClientsNearby(lon: number, lat: number): void {
    this.loading = true;
    
    this.saturationService.getClientNearby(lon, lat).subscribe(
      (plaques: Saturation[]) => {
        // Ne pas effacer les marqueurs existants, seulement ajouter les nouveaux
        const existingCoords = this.markers.map(m => {
          const lngLat = m.getLngLat();
          return `${lngLat.lng},${lngLat.lat}`;
        });
        
        const newPlaques = plaques.filter(p => {
          const coordStr = `${p.location_client?.lon},${p.location_client?.lat}`;
          return !existingCoords.includes(coordStr);
        });
        
        this.addMarkersToMap(newPlaques);
        this.loading = false;
      },
      (error) => {
        console.error('Erreur lors de la récupération des plaques:', error);
        this.loading = false;
      }
    );
  }

  loadDensificationNearby(lon: number, lat: number): void {
    this.loading = true;
    
    this.saturationService.getDensificationNearby(lon, lat).subscribe(
      (plaques: Densifications[]) => {
        const existingCoords = this.markers.map(m => {
          const lngLat = m.getLngLat();
          return `${lngLat.lng},${lngLat.lat}`;
        });
        
        const newPlaques = plaques.filter(p => {
          const coordStr = `${p.location_dens?.lon},${p.location_dens?.lat}`;
          return !existingCoords.includes(coordStr);
        });
        
        this.addMarkersToDensification(newPlaques);
        this.loading = false;
      },
      (error) => {
        console.error('Erreur lors de la récupération des plaques:', error);
        this.loading = false;
      }
    );
  }

  loadExtensionNearby(lon: number, lat: number): void {
    this.loading = true;
    
    this.saturationService.getExtensionNearby(lon, lat).subscribe(
      (plaques: Extension[]) => {
        const existingCoords = this.markers.map(m => {
          const lngLat = m.getLngLat();
          return `${lngLat.lng},${lngLat.lat}`;
        });
        
        const newPlaques = plaques.filter(p => {
          const coordStr = `${p.location_ext?.lon},${p.location_ext?.lat}`;
          return !existingCoords.includes(coordStr);
        });
        
        this.addMarkersToExtension(newPlaques);
        this.loading = false;
      },
      (error) => {
        console.error('Erreur lors de la récupération des plaques:', error);
        this.loading = false;
      }
    );
  }

    addMarkersToExtension(cartes: Extension[]): void {
    if (!this.map) return;

    const filteredCartes = cartes.filter(carte => {
      const statusKey = carte?.statutprocess ?? '';
      const key = typeof statusKey === 'string' ? statusKey : String(statusKey);
      return !!this.activeStatuses[key];
    });

    filteredCartes.forEach((carte) => {
      if (carte.location_ext?.lon !== undefined && carte.location_ext?.lat !== undefined) {
        const color = carte.statutprocess === 'BLOCAGE' ? '#c0392b' :
                      carte.statutprocess === 'LIVRÉ' ? '#2D9966' :
                      carte.statutprocess === 'TRAVAUX EN COURS' ? '#F0B13B' :
                      carte.statutprocess === 'A RECETTER' ? '#7F22FE' :
                      '#808080';
      
        const popupContent = this.createPopupExtension(carte);
        
        const el = document.createElement('div');
        el.style.width = '12px';
        el.style.height = '12px';
        el.style.backgroundColor = color;
        el.style.borderRadius = '50%';
        el.style.cursor = 'pointer';

        const marker = new mapboxgl.Marker({ element: el })
          .setLngLat([carte.location_ext.lon, carte.location_ext.lat])
          .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(popupContent))
          .addTo(this.map);

        this.markers.push(marker);

        marker.getPopup().on('open', () => {
          // this.setupPopupEvents(marker, carte);
        });
      }
    });
  }


  addMarkersToDensification(cartes: Densifications[]): void {
    if (!this.map) return;

    const filteredCartes = cartes.filter(carte => {
      const statusKey = carte?.statutprocess ?? '';
      const key = typeof statusKey === 'string' ? statusKey : String(statusKey);
      return !!this.activeStatuses[key];
    });

    filteredCartes.forEach((carte) => {
      if (carte.location_dens?.lon !== undefined && carte.location_dens?.lat !== undefined) {
        const color = carte.statutprocess === 'BLOCAGE' ? '#c0392b' :
                      carte.statutprocess === 'LIVRÉ' ? '#2D9966' :
                      carte.statutprocess === 'TRAVAUX EN COURS' ? '#F0B13B' :
                      carte.statutprocess === 'A RECETTER' ? '#7F22FE' :
                      '#808080';
      
        const popupContent = this.createPopupDensification(carte);
        
        const el = document.createElement('div');
        el.style.width = '12px';
        el.style.height = '12px';
        el.style.backgroundColor = color;
        el.style.borderRadius = '50%';
        el.style.cursor = 'pointer';

        const marker = new mapboxgl.Marker({ element: el })
          .setLngLat([carte.location_dens.lon, carte.location_dens.lat])
          .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(popupContent))
          .addTo(this.map);

        this.markers.push(marker);

        marker.getPopup().on('open', () => {
          // this.setupPopupEvents(marker, carte);
        });
      }
    });
  }

  addMarkersToMap(cartes: Saturation[]): void {
  if (!this.map) return;

  cartes.forEach((carte) => {
    if (carte.location_client?.lon !== undefined && carte.location_client?.lat !== undefined) {
      const popupContent = this.createPopupContent(carte);

      const el = document.createElement('div');
      el.className = 'custom-person-marker';

      el.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" fill="#3BB8DB" viewBox="0 0 24 24">
          <circle cx="12" cy="5" r="3" />
          <path d="M12 8c-3.31 0-6 2.69-6 6v5h12v-5c0-3.31-2.69-6-6-6z"/>
        </svg>
        <span class="pulse-ring"></span>
      `;

      const marker = new mapboxgl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat([carte.location_client.lon, carte.location_client.lat])
        .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(popupContent))
        .addTo(this.map);

      this.markers.push(marker);
    }
  });
}


createPopupContent(carte: Saturation): string {
    return `
      <div style="width: "350px">
      <p><strong style="color: #cf1804;">Numéro Demande :</strong> ${carte.numero_DE_DEMANDE || 'N/A'}</p>
      <p>
        <span style="font-weight: 600;">Numero Client : </span>
        <span>${carte.numero_DU_CLIENT || 'N/A'}</span>
      </p>
      <p style="margin: 4px 0; display: flex; justify-content: space-between; align-items: baseline;">
        <span style="font-weight: 600; white-space: nowrap;">Coordonnée :</span>
        <span style="margin-right: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 70%;">${carte.coordonnee_DUCLIENT || '-'}</span>
      </p>
      <p><strong>Plaque :</strong> ${carte.plaque || 'N/A'}</p>
      <p><strong>Client :</strong> ${carte.nometprenonduclient || 'N/A'}</p>
      <p><strong>Date Enreg :</strong> ${carte.date_ENR || 'N/A'}</p>
      <p><strong>Agence :</strong> ${carte.agence || 'N/A'}</p>
      <p><strong>Saturation :</strong> ${carte.saturation || 'N/A'}</p>
      
      </div>
    `;
  }

  createPopupExtension(carte: Extension): string {
    return `
        <div style="width: "350px">
       <p><strong style="color: #cf1804;">Equipement PBO :</strong> ${carte.occupation_pbo?.type_EQPT || 'N/A'}</p>
        <p>
          <span style="font-weight: 600;">Libellé : </span>
          <span>${carte.libelleequipement || 'N/A'}</span>
        </p>
        <p><strong>Programme :</strong> ${carte.programme || 'N/A'}</p>
        <p><strong>BRIN occupés :</strong> ${carte.occupation_pbo?.nb_BRIN_OCC || '0'}/${carte.occupation_pbo?.total_BRIN || '0'}</p>
        <p><strong>Taux d'occupation :</strong> ${carte.occupation_pbo?.taux_OCCUP__ === 0 ? 0  : (carte.occupation_pbo?.taux_OCCUP__ ? carte.occupation_pbo.taux_OCCUP__ : 'N/A')}% </p>
        <p><strong>Commune :</strong> ${carte.occupation_pbo?.commune || 'N/A'}</p>
        <p><strong>Quartier :</strong> ${carte.occupation_pbo?.quartier || 'N/A'}</p>
        <p>
          <span style="font-weight: 600;">Statut : </span>
          <span>${carte.statutprocess || 'N/A'}</span>
        </p>
      </div>
    `;
  }

  createPopupDensification(carte: Densifications): string {
    return `
        <div style="width: "350px">
       <p><strong style="color: #cf1804;">Equipement PBO :</strong> ${carte.occupation_pbo?.type_EQPT || 'N/A'}</p>
        <p>
          <span style="font-weight: 600;">Libellé : </span>
          <span>${carte.libelleequipement || 'N/A'}</span>
        </p>
        <p><strong>Programme :</strong> ${carte.programme || 'N/A'}</p>
        <p><strong>BRIN occupés :</strong> ${carte.occupation_pbo?.nb_BRIN_OCC || '0'}/${carte.occupation_pbo?.total_BRIN || '0'}</p>
        <p><strong>Taux d'occupation :</strong> ${carte.occupation_pbo?.taux_OCCUP__ === 0 ? 0  : (carte.occupation_pbo?.taux_OCCUP__ ? carte.occupation_pbo.taux_OCCUP__ : 'N/A')}% </p>
        <p><strong>Commune :</strong> ${carte.occupation_pbo?.commune || 'N/A'}</p>
        <p><strong>Quartier :</strong> ${carte.occupation_pbo?.quartier || 'N/A'}</p>
        <p>
          <span style="font-weight: 600;">Statut : </span>
          <span>${carte.statutprocess || 'N/A'}</span>
        </p>
      </div>
    `;
  }

  openSearchLocalitePopup(): void {
    const popupContent = `
      <div style="font-size: 13px;">
        <p style="margin-bottom: 8px; font-weight: bold; color: #cb4335;">Recherche de localité</p>
        <label style="margin-top:8px; font-weight: bold;">Nom de la localité :</label>
        <input id="localite-input" type="text" style="width: 100%; padding: 4px; margin-top: 4px;" placeholder="Ex: Ouakam">
        <ul id="suggestions-list" style="list-style:none; padding:0; margin-top:5px; max-height:120px; overflow-y:auto; border:1px solid #ccc; border-radius:4px; display:none;"></ul>
        <br/>
        
      </div>
    `;

    const popup = new mapboxgl.Popup({ closeOnClick: true })
      .setLngLat(this.map.getCenter())
      .setHTML(popupContent)
      .addTo(this.map);

    setTimeout(() => {
      const localiteInput = document.getElementById('localite-input') as HTMLInputElement;
      const searchBtn = document.getElementById('search-localite-btn');
      const suggestionList = document.getElementById('suggestions-list') as HTMLUListElement;

      const updateSuggestions = async (query: string) => {
        if (query.length < 2) {
          suggestionList.style.display = 'none';
          return;
        }

        try {
          const response = await fetch(
            `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?` +
            `access_token=${(mapboxgl as any).accessToken}` +
            `&country=SN` +
            `&types=region,postcode,district,place,locality,neighborhood,address,poi` +
            `&limit=5`
          );

          const data = await response.json();
          suggestionList.innerHTML = '';

          if (data.features.length === 0) {
            suggestionList.style.display = 'none';
            return;
          }

          suggestionList.style.display = 'block';
          data.features.forEach((feature: any) => {
            const li = document.createElement('li');
            li.style.padding = '6px';
            li.style.cursor = 'pointer';
            li.style.borderBottom = '1px solid #eee';
            li.textContent = feature.place_name;
            
            li.addEventListener('click', () => {
              localiteInput.value = feature.text;
              suggestionList.style.display = 'none';
              popup.remove();
              this.zoomToSelectedFeature(feature);
            });

            suggestionList.appendChild(li);
          });
        } catch (err) {
          console.error('Erreur suggestions:', err);
        }
      };

      localiteInput.addEventListener('input', (e) => {
        const query = (e.target as HTMLInputElement).value.trim();
        updateSuggestions(query);
      });


      if (searchBtn) {
        searchBtn.addEventListener('click', () => {
          const localiteName = localiteInput.value.trim();
          if (localiteName) {
            this.searchAndZoomToLocalite(localiteName);
            popup.remove();
          } else {
            alert('Veuillez saisir un nom de localité, quartier ou route.');
          }
        });

        localiteInput.addEventListener('keypress', (e) => {
          if (e.key === 'Enter') {
            const localiteName = localiteInput.value.trim();
            if (localiteName) {
              this.searchAndZoomToLocalite(localiteName);
              popup.remove();
            } else {
              alert('Veuillez saisir un nom de localité, quartier ou route.');
            }
          }
        });
      }
    }, 0);
  }
          
  async searchAndZoomToLocalite(localiteName: string): Promise<void> {
    try {
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(localiteName)}.json?` +
        `access_token=${(mapboxgl as any).accessToken}` +
        `&country=SN` +
        `&types=region,postcode,district,place,locality,neighborhood,address,poi` +
        `&limit=5`
      );

      if (!response.ok) throw new Error('Erreur lors de la recherche de la localité');
      const data = await response.json();

      if (data.features.length === 0) {
        alert(`Aucun résultat trouvé pour "${localiteName}" au Sénégal`);
        return;
      }

      this.zoomToSelectedFeature(data.features[0]);
    } catch (error) {
      console.error('Erreur:', error);
      alert('Une erreur est survenue lors de la recherche');
    }
  }

  zoomToSelectedFeature(feature: any): void {
    const [lon, lat] = feature.center;

    if (!this.isWithinSenegalBounds([lon, lat])) {
      alert(`Le résultat trouvé n'est pas dans les limites du Sénégal`);
      return;
    }

    this.map.flyTo({
      center: [lon, lat],
      zoom: 16,
      essential: true
    });

    if (this.currentMarker) {
      this.currentMarker.remove();
    }

    this.currentMarker = new mapboxgl.Marker()
      .setLngLat([lon, lat])
      .setPopup(new mapboxgl.Popup().setHTML(`
        <div style="font-size: 13px;">
          <b>${feature.text}</b><br/>
          <span style="color: #666;">${feature.place_name}</span>
        </div>
      `))
      .addTo(this.map);

    this.currentMarker.togglePopup();
  }

  isWithinSenegalBounds(coords: [number, number]): boolean {
    const senegalBounds = {
      minLon: -17.8,
      maxLon: -11.0,
      minLat: 12.0,
      maxLat: 16.8
    };

    const [lon, lat] = coords;
    return (
      lon >= senegalBounds.minLon &&
      lon <= senegalBounds.maxLon &&
      lat >= senegalBounds.minLat &&
      lat <= senegalBounds.maxLat
    );
  }

  openSearchCoordPopup(): void {
      const popupContent = `
        <div style="font-size: 13px;">
          <p style="margin-bottom: 8px; font-weight: bold; color: #cb4335;">Recherche par coordonnées</p>
          <label style="margin-top:8px; font-weight: bold;">Latitude:</label>
          <input id="lat-input" type="text" style="width: 100%; padding: 4px; margin-top: 4px;" placeholder="Ex: 14.738015 ou 14°44'16"N"><br/><br/>
          <label style="margin-top: 4px; font-weight: bold;">Longitude:</label>
          <input id="lng-input" type="text" style="width: 100%; padding: 4px; margin-top: 4px;" placeholder="Ex: -17.462748 ou 17°27'45"W"><br/><br/>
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
  
        const dmsToDecimal = (dms: string): number | null => {
          dms = dms.trim();
          if (!isNaN(Number(dms))) return Number(dms);
  
          const regex = /(\d+)[°:\s]+(\d+)?[':\s]*(\d+(?:\.\d+)?)?"?\s*([NSEW])?/i;
          const match = dms.match(regex);
          if (!match) return null;
  
          const degrees = parseFloat(match[1]) || 0;
          const minutes = parseFloat(match[2]) || 0;
          const seconds = parseFloat(match[3]) || 0;
          const direction = match[4] ? match[4].toUpperCase() : '';
  
          let decimal = degrees + minutes / 60 + seconds / 3600;
          if (direction === 'S' || direction === 'W') decimal *= -1;
  
          return decimal;
        };
  
        if (searchBtn) {
          searchBtn.addEventListener('click', () => {
            const lat = dmsToDecimal(latInput.value);
            const lng = dmsToDecimal(lngInput.value);
  
            if (lat !== null && lng !== null && !isNaN(lat) && !isNaN(lng)) {
              this.map.flyTo({ center: [lng, lat], zoom: 20, essential: true });
              popup.remove();
            } else {
              alert('⚠️ Veuillez saisir des coordonnées valides (format décimal ou degrés).');
            }
          });
        }
      }, 0);
    }

    openSearchNumDemandePopup(): void {
        const popupContent = `
            <div style="font-size: 13px;">
                <p style="margin-bottom: 8px; font-weight: bold; color: #cb4335;">Recherche par Libellé</p>
                <label style="margin-top:8px; font-weight: bold;">Numéro Demande:</label>
                <input id="libelle-input" type="text" style="width: 100%; padding: 4px; margin-top: 4px;" 
                       placeholder="Ex: 18467604" autocomplete="off"/>
                <ul id="suggestions" style="list-style: none; padding-left: 0; margin-top: 8px; max-height: 150px; overflow-y: auto;"></ul>
                <div id="no-results" style="color: #999; margin-top: 8px; display: none;">Aucun résultat trouvé</div>
            </div>
        `;
    
        const popup = new mapboxgl.Popup({ closeOnClick: true })
            .setLngLat(this.map.getCenter())
            .setHTML(popupContent)
            .addTo(this.map);
    
        setTimeout(() => {
            const libelleInput = document.getElementById('libelle-input') as HTMLInputElement;
            const suggestionsList = document.getElementById('suggestions');
            const noResultsMessage = document.getElementById('no-results');
    
            libelleInput.addEventListener('input', () => {
                const searchTerm = libelleInput.value.trim();
    
                if (searchTerm.length >= 3) {
                    console.log('Recherche en cours pour :', searchTerm);
    
                    this.getNumeroDemande(searchTerm).subscribe({
                        next: (results) => {
                            console.log('Résultats API reçus :', results);
    
                            suggestionsList!.innerHTML = '';
    
                            const exactMatches = results.filter(equipement => {
                                const libelle = (equipement.numero_DE_DEMANDE ?? '').toString().toUpperCase();
                                return libelle.includes(searchTerm.toUpperCase());
                            });
    
                            console.log('Correspondances trouvées :', exactMatches);
    
                            if (exactMatches.length > 0) {
                                noResultsMessage!.style.display = 'none';
                                exactMatches.forEach(equipement => {
                                    const item = document.createElement('li');
                                    item.style.cursor = 'pointer';
                                    item.style.padding = '4px';
                                    item.style.borderBottom = '1px solid #ccc';
                                    item.textContent = (equipement.numero_DE_DEMANDE ?? '').toString();
    
                                    item.addEventListener('click', () => {
                                        popup.remove();
                                        if (equipement.location_client?.lat && equipement.location_client?.lon) {
                                            this.zoomToNumDemandeLocation(equipement.location_client.lat, equipement.location_client.lon, equipement);
                                        } else {
                                            alert('Coordonnées non disponibles pour cet équipement.');
                                        }
                                    });
    
                                    suggestionsList!.appendChild(item);
                                });
                            } else {
                                suggestionsList!.innerHTML = '';
                                noResultsMessage!.style.display = 'block';
                            }
                        },
                        error: (error) => {
                            // Gestion propre de l’erreur
                            console.warn('Aucun résultat (erreur ou 404)', error);
                            suggestionsList!.innerHTML = '';
                            noResultsMessage!.style.display = 'block';
                        }
                    });
                } else {
                    suggestionsList!.innerHTML = '';
                    noResultsMessage!.style.display = 'none';
                }
            });
    
            libelleInput.focus();
        }, 0);
    }
    

    getNumeroDemande(NUMERO_DE_DEMANDE: string) {
    return this.saturationService.getNumeroDemandeClient(NUMERO_DE_DEMANDE);
    }


    zoomToNumDemandeLocation(lat: number, lon: number, equipement: any): void {
        const existingMarker = this.markers.find(marker => 
            marker.getLngLat().lng === lon && 
            marker.getLngLat().lat === lat
        );
    
        if (existingMarker) {
         
            this.markers.forEach(m => m.getPopup().remove());
            
            
            existingMarker.getPopup()
                .setHTML(this.createPopupContent(equipement))
                .addTo(this.map);
            
          
           /*  existingMarker.getPopup().on('open', () => {
                this.setupPopupEvents(existingMarker, equipement);
            }); */
       
            existingMarker.getPopup().addTo(this.map);
        } else {
          // const color = this.getColorForOrderType(String(equipement.ordertype || ''), equipement.occupation_pbo?.taux_OCCUP__);
            const popupContent = this.createPopupContent(equipement);
    
            const el = document.createElement('div');
            el.className = 'custom-person-marker';

              el.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" fill="#3BB8DB" viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="3" />
                  <path d="M12 8c-3.31 0-6 2.69-6 6v5h12v-5c0-3.31-2.69-6-6-6z"/>
                </svg>
                <span class="pulse-ring"></span>
              `;
            
            const popup = new mapboxgl.Popup({ 
                offset: 25,
                closeButton: true,
                closeOnClick: false
            }).setHTML(popupContent);
    
            const marker = new mapboxgl.Marker({ element: el })
                .setLngLat([lon, lat])
                .setPopup(popup)
                .addTo(this.map);
    
       /* 
            marker.getPopup().on('open', () => {
                this.setupPopupEvents(marker, equipement);
            }); */
    
            this.markers.push(marker);
            marker.getPopup().addTo(this.map);
        }
    
        this.map.flyTo({
            center: [lon, lat],
            zoom: 20, 
            speed: 1.5
        });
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
              }, 2500);
            });
          }
        });
      }
  

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }

}
