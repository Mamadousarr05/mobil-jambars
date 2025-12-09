import { HttpClient } from '@angular/common/http';
import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import * as mapboxgl from 'mapbox-gl';
import { RecetteService } from '../services/recette.service';
import { Recette } from '../models/recette';
import { Router } from '@angular/router';

@Component({
  selector: 'app-mapbox-recette',
  templateUrl: './mapbox-recette.component.html',
  styleUrls: ['./mapbox-recette.component.scss'],
})
export class MapboxRecetteComponent implements OnInit, AfterViewInit, OnDestroy {

  map!: mapboxgl.Map;
  regionsData: any;
  loading = true;
  activeTab = 'touteslesplaques';
  kpis: any[] = [];
  markers: mapboxgl.Marker[] = [];
  recettes: Recette[] = [];
  currentMarker: mapboxgl.Marker | null = null;
  
  
  constructor(private http: HttpClient, private recetteService:RecetteService, private router:Router) {}

  ngOnInit(): void {
    (mapboxgl as any).accessToken =
      'pk.eyJ1IjoibWNpc3MiLCJhIjoiY2w5ZnR4ZjVvMGp6dTNucnFwaW51dW1veSJ9.QKLe5EHtREISWKRHYd6zIw';
    this.fetchRegionsData();
  }

  setActiveTab(tabId: string) {
    this.activeTab = tabId;
  }

  ngAfterViewInit(): void {
    this.initializeMap();
  }

  fetchRegionsData(): void {
    this.http.get('assets/regions_senegal.json').subscribe(
      (data: any) => {
        this.regionsData = data;
        this.loading = false;
        if (this.map) {
          this.addRegionsToMap();
        }
      },
      (error) => {
        console.error('Erreur lors du chargement du fichier JSON des régions:', error);
        this.loading = false;
      }
    );
  }

  initializeMap(): void {
    if (this.map) {
      return;
    }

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
      const searchNodenameButton = document.createElement('button');
      searchNodenameButton.className = 'mapboxgl-ctrl-icon';
      searchNodenameButton.type = 'button';
      searchNodenameButton.innerHTML = '🧭';
      searchNodenameButton.title = 'Recherche par Nodename';
      searchNodenameButton.onclick = () => this.openSearchNodenamePopup();

      const searchControlsContainer = document.createElement('div');
      searchControlsContainer.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
      searchControlsContainer.appendChild(searchPlaqueButton);

      const searchPositionContainer = document.createElement('div');
      searchPositionContainer.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
      searchPositionContainer.appendChild(searchCoordButton);

      const searchNodenameContainer = document.createElement('div');
      searchNodenameContainer.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
      searchNodenameContainer.appendChild(searchNodenameButton);

    // ➕ Contrôles Mapbox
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
      onAdd: () => searchNodenameContainer,
      onRemove: () => {
        searchNodenameContainer.parentNode?.removeChild(searchNodenameContainer);
      },
    }, 'top-left');

    this.map.on('load', () => {
      console.log('Map loaded');
      if (this.regionsData) {
        this.addRegionsToMap();
      }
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

  addRegionsToMap(): void {
    if (!this.map || !this.map.loaded() || !this.regionsData) {
      console.warn('Map not ready or regions data not available');
      return;
    }

    console.log('Adding regions to map:', this.regionsData.length);

    this.addSenegalBorder();

    const features = this.regionsData.map((region: any) => {
      if (!region.region || !region.ring) return null;

      let geometryType: 'Polygon' | 'MultiPolygon' = 'Polygon';
      let coordinates = region.ring;

      if (Array.isArray(region.ring[0][0][0])) {
        geometryType = 'MultiPolygon';
      }

      return {
        type: 'Feature',
        geometry: {
          type: geometryType,
          coordinates: coordinates,
        },
        properties: {
          name: region.region,
          pbo: "PBO à recetter",
          id: region.region.replace(/\s+/g, '-').toLowerCase(),
        },
      };
    }).filter(Boolean);

    if (this.map.getSource('regions-source')) {
      this.map.removeLayer('regions-fill');
      this.map.removeLayer('regions-border');
      this.map.removeLayer('regions-labels');
      this.map.removeSource('regions-source');
    }

    this.map.addSource('regions-source', {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: features,
      },
    });

    this.map.addLayer({
      id: 'regions-fill',
      type: 'fill',
      source: 'regions-source',
      layout: {},
      paint: {
        'fill-color': '#A684FF',
        'fill-opacity': 0.3,
      },
    });

    this.map.addLayer({
      id: 'regions-border',
      type: 'line',
      source: 'regions-source',
      layout: {},
      paint: {
        'line-color': '#000',
        'line-width': 2,
      },
    });
    this.map.addLayer({
      id: 'regions-labels',
      type: 'symbol',
      source: 'regions-source',
      layout: {
        'text-field': ['concat', ['get', 'name'],  '\n',  ['get', 'pbo'] ],
        'text-size': 12,
        'text-font': ['Open Sans Semibold', 'Arial Unicode MS Bold'],
        'text-offset': [0, 0],
        'text-anchor': 'center',
        'text-justify': 'center',
        'text-allow-overlap': false,
      },
      paint: {
        'text-color': '#FFFFFF',
        'text-halo-color': '#000000',
        'text-halo-width': 1,
      },
    });

    this.addInteractions();
  }

  addSenegalBorder(): void {
    if (!this.regionsData) return;

    const senegalBorder = this.regionsData.find((region: any) => 
      region.region && region.region.toLowerCase().includes('senegal')
    );

    if (!senegalBorder || !senegalBorder.ring) {
      console.warn("Les données de la frontière du Sénégal sont introuvables.");
      return;
    }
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
        'line-color': '#A684FF',
        'line-width': 3,
      },
    });
  }

  addInteractions(): void {
    this.map.on('click', 'regions-fill', (e: any) => {
      if (!e.features || e.features.length === 0) return;
      
      const feature = e.features[0];
      const regionName = feature.properties.name;
      const infos = "Zoomer pour voir les PBO à recetter";

      
      const popup = new mapboxgl.Popup({
        closeButton: true,
        closeOnClick: true
      })
        .setLngLat(e.lngLat)
        .setHTML(
          `<div class="popup-content">
            <h3 style="color: #cf1804; margin: 0;"><strong>${regionName}</strong></h3>
            <p style="margin: 0;">${infos}</p>
          </div>`
        )
        .addTo(this.map);
    });

    this.map.on('mouseenter', 'regions-fill', () => {
      this.map.getCanvas().style.cursor = 'pointer';
    });

    this.map.on('mouseleave', 'regions-fill', () => {
      this.map.getCanvas().style.cursor = '';
    });
  }

  normalizeRegionName(name: string): string {
    return name
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[''']/g, '')
      .replace(/œ/g, 'oe')
      .replace(/[-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^m(?!b)/, 'm$1');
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

    checkZoomAndLoadPlaques(): void {
      const currentZoom = this.map.getZoom();
      
      if (currentZoom > 12) { 
        this.removeOccupationOverlays();
        const center = this.map.getCenter();
        this.loadRecetteNearby(center.lng, center.lat);
        }else {
        this.clearMarkers();
        this.addRegionsToMap();
      }
    }

    loadRecetteNearby(lon: number, lat: number): void {
        this.loading = true;
        
        this.recetteService.getRecetteNearby(lon, lat).subscribe(
          (plaques: Recette[]) => {
            const existingCoords = this.markers.map(m => {
              const lngLat = m.getLngLat();
              return `${lngLat.lng},${lngLat.lat}`;
            });
            
            const newPlaques = plaques.filter(p => {
              const coordStr = `${p.location?.lon},${p.location?.lat}`;
              return !existingCoords.includes(coordStr);
            });
            
            this.addMarkersToRecette(newPlaques);
            this.loading = false;
          },
          (error) => {
            console.error('Erreur lors de la récupération des plaques:', error);
            this.loading = false;
          }
        );
      }

      addMarkersToRecette(cartes: Recette[]): void {
        if (!this.map) return;

        const filteredCartes = cartes.filter(carte => {
          return carte.location?.lon !== undefined && carte.location?.lat !== undefined;
        });

        filteredCartes.forEach((carte) => {
          if (carte.location?.lon !== undefined && carte.location?.lat !== undefined) {
            const popupContent = this.createPopupRecette(carte);
            const el = document.createElement('div');
            el.className = 'custom-antenne-marker';

            el.innerHTML = `
              <div class="antenne-container">
                <!-- Halo lumineux -->
                <div class="antenne-halo"></div>
                
                <!-- Conteneur SVG principal -->
                <svg xmlns="http://www.w3.org/2000/svg" width="45" height="70" viewBox="0 0 45 70" class="antenne-svg">
                  <!-- Base élégante -->
                  <ellipse cx="22.5" cy="65" rx="6" ry="3" fill="#333" opacity="0.6"/>
                  
                  <!-- Socle décoratif -->
                  <rect x="20" y="60" width="5" height="5" fill="#555" rx="1"/>
                  <rect x="20.5" y="60" width="4" height="5" fill="url(#socle-gradient)"/>
                  
                  <!-- Poteau principal avec effet 3D -->
                  <rect x="21" y="20" width="3" height="40" fill="#7F22FE"/>
                  <rect x="21" y="20" width="3" height="40" fill="url(#poteau-shine)" opacity="0.4"/>
                  
                  <!-- Détails métalliques sur le poteau -->
                  <rect x="20.5" y="25" width="4" height="1" fill="#FFD700"/>
                  <rect x="20.5" y="35" width="4" height="1" fill="#FFD700"/>
                  <rect x="20.5" y="45" width="4" height="1" fill="#FFD700"/>
                  <rect x="20.5" y="55" width="4" height="1" fill="#FFD700"/>
                  
                  <!-- Plateforme d'antenne -->
                  <rect x="17" y="15" width="11" height="3" fill="#3BB8DB" rx="1"/>
                  <rect x="17" y="15" width="11" height="3" fill="url(#plateforme-gradient)"/>
                  
                  <!-- Antenne parabolique -->
                  <ellipse cx="22.5" cy="10" rx="8" ry="4" fill="#2C3E50"/>
                  <path d="M14.5,10 C14.5,13 18.5,14 22.5,14 C26.5,14 30.5,13 30.5,10" fill="url(#antenne-gradient)"/>
                  <ellipse cx="22.5" cy="10" rx="6" ry="3" fill="#1A2530"/>
                  
                  <!-- Support antenne -->
                  <rect x="21.5" y="12" width="2" height="3" fill="#7F22FE"/>
                  
                  <!-- Antennes secondaires -->
                  <circle cx="15" cy="17" r="2" fill="#FFD700">
                    <animate attributeName="fill" values="#FFD700;#FFA500;#FFD700" dur="1.5s" repeatCount="indefinite"/>
                  </circle>
                  <circle cx="30" cy="17" r="2" fill="#FFD700">
                    <animate attributeName="fill" values="#FFD700;#FFA500;#FFD700" dur="1.5s" repeatCount="indefinite" begin="0.5s"/>
                  </circle>
                  
                  <!-- Effets de signal -->
                  <path d="M22.5,10 Q22.5,5 27,5" stroke="#3BB8DB" stroke-width="1" fill="none" opacity="0.6" stroke-dasharray="2,1">
                    <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite"/>
                  </path>
                  <path d="M22.5,10 Q22.5,5 18,5" stroke="#3BB8DB" stroke-width="1" fill="none" opacity="0.6" stroke-dasharray="2,1">
                    <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" begin="1s"/>
                  </path>
                  
                  <!-- Ondes de signal -->
                  <circle cx="22.5" cy="10" r="12" stroke="rgba(127, 34, 254, 0.3)" stroke-width="1" fill="none">
                    <animate attributeName="r" values="12;15;12" dur="3s" repeatCount="indefinite"/>
                    <animate attributeName="opacity" values="0.3;0;0.3" dur="3s" repeatCount="indefinite"/>
                  </circle>
                  
                  <!-- Éclairage LED sur poteau -->
                  <circle cx="22.5" cy="30" r="1" fill="#00FFAA">
                    <animate attributeName="opacity" values="1;0.3;1" dur="1s" repeatCount="indefinite"/>
                  </circle>
                  <circle cx="22.5" cy="40" r="1" fill="#00FFAA">
                    <animate attributeName="opacity" values="1;0.3;1" dur="1s" repeatCount="indefinite" begin="0.3s"/>
                  </circle>
                  <circle cx="22.5" cy="50" r="1" fill="#00FFAA">
                    <animate attributeName="opacity" values="1;0.3;1" dur="1s" repeatCount="indefinite" begin="0.6s"/>
                  </circle>
                  
                  <!-- Définitions des gradients -->
                  <defs>
                    <linearGradient id="poteau-shine" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" style="stop-color:white;stop-opacity:0.8" />
                      <stop offset="100%" style="stop-color:white;stop-opacity:0" />
                    </linearGradient>
                    
                    <linearGradient id="socle-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" style="stop-color:#666;stop-opacity:1" />
                      <stop offset="100%" style="stop-color:#333;stop-opacity:1" />
                    </linearGradient>
                    
                    <linearGradient id="plateforme-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" style="stop-color:#4DC8E6;stop-opacity:1" />
                      <stop offset="100%" style="stop-color:#3BB8DB;stop-opacity:1" />
                    </linearGradient>
                    
                    <radialGradient id="antenne-gradient" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                      <stop offset="0%" style="stop-color:#34495E;stop-opacity:1" />
                      <stop offset="100%" style="stop-color:#2C3E50;stop-opacity:1" />
                    </radialGradient>
                  </defs>
                </svg>
                
                <!-- Badge flottant "PBO" -->
                <div class="pbo-badge">
                  <span class="badge-text">PBO</span>
                  <div class="badge-subtitle">À valider</div>
                </div>
                
                <!-- Éclats lumineux -->
                <div class="sparkles">
                  <div class="sparkle sparkle-1"></div>
                  <div class="sparkle sparkle-2"></div>
                  <div class="sparkle sparkle-3"></div>
                </div>
              </div>
            `;

            const marker = new mapboxgl.Marker({ 
              element: el, 
              anchor: 'bottom' 
            })
              .setLngLat([carte.location.lon, carte.location.lat])
              .setPopup(new mapboxgl.Popup({ 
                offset: 30, 
                className: 'pbo-antenne-popup',
                maxWidth: '320px'
              }).setHTML(popupContent))
              .addTo(this.map);

            this.markers.push(marker);

            marker.getPopup().on('open', () => {
               this.setupPopupEvents(marker, carte);
            });
          }
        });
      }

        createPopupRecette(carte: Recette): string {
            return `
                <div style="width: "350px">
               <p><strong style="color: #cf1804;">Plaque PBO :</strong> ${carte.plaque || 'Non disponible'}</p>
                <p>
                  <span style="font-weight: 600;">Nodename : </span>
                  <span>${carte.nodename || 'Non disponible'}</span>
                </p>
                <p><strong>NRO :</strong> ${carte.nro || 'Non disponible'}</p>
                <p><strong>Fournisseur :</strong> ${carte.fournisseur || 'Non disponible'}</p>
                <p>
                  <span style="font-weight: 600;">Statut : </span>
                  <span>${carte.statutprocess || 'Non disponible'}</span>
                </p>

                 <!-- Boutons super-compacts -->
                  <div style="display: flex; gap: 6px; margin-top: 8px;">
                    <button style="flex: 1; padding: 4px; background-color: #cf1804; color: white; border: none; border-radius: 2px; cursor: pointer; font-size: 11px; display: flex; align-items: center; justify-content: center;" id="inspectBtn">
                      <svg style="width: 12px; height: 12px; margin-right: 4px; fill: white;" viewBox="0 0 24 24">
                        <path d="M12,2L1,12H4V20H20V12H23M12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15Z"/>
                      </svg>
                      Instervention PBO Recetter
                    </button>
                  </div>
                </div>
              </div>
            `;
          }

      setupPopupEvents(marker: mapboxgl.Marker, carte: Recette): void {
            setTimeout(() => {
              const popupElement = marker.getPopup().getElement();
              if (!popupElement) return;
      
              const showClientsBtn = popupElement.querySelector('#showClientsBtn');
              if (showClientsBtn) {
                showClientsBtn.addEventListener('click', (e) => {
                  e.stopPropagation();
                //  this.showClientsPopup(carte, marker.getLngLat());
                });
              }
            }, 100);
      
            setTimeout(() => {
              const inspectBtn = document.getElementById('inspectBtn');
              if (inspectBtn) {
                inspectBtn.addEventListener('click', () => {
                  this.router.navigate(['/fibres/inspection'], {
                  queryParams: {
                    lib: carte.nodename,
                    lat: carte.location?.lat,
                    lon: carte.location?.lon,
                    id: carte._id
                  }
                });
                });
              }
            }, 0);
      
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

           openSearchNodenamePopup(): void {
              const popupContent = `
                  <div style="font-size: 13px;">
                      <p style="margin-bottom: 8px; font-weight: bold; color: #cb4335;">Recherche par Nodename</p>
                      <label style="margin-top:8px; font-weight: bold;">Nodename:</label>
                      <input id="libelle-input" type="text" style="width: 100%; padding: 4px; margin-top: 4px;" 
                              placeholder="Ex: CAM_H07_C244-245A" autocomplete="off"/>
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
                                      const libelle = (equipement.nodename ?? '').toString().toUpperCase();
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
                                          item.textContent = (equipement.nodename ?? '').toString();
          
                                          item.addEventListener('click', () => {
                                              popup.remove();
                                              if (equipement.location?.lat && equipement.location?.lon) {
                                                  this.zoomToNumDemandeLocation(equipement.location.lat, equipement.location.lon, equipement);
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
          
          zoomToNumDemandeLocation(lat: number, lon: number, equipement: any): void {
                  const existingMarker = this.markers.find(marker => 
                      marker.getLngLat().lng === lon && 
                      marker.getLngLat().lat === lat
                  );
              
                  if (existingMarker) {
                   
                      this.markers.forEach(m => m.getPopup().remove());
                      
                      
                      existingMarker.getPopup()
                          .setHTML(this.createPopupRecette(equipement))
                          .addTo(this.map);
                      
                    
                     /*  existingMarker.getPopup().on('open', () => {
                          this.setupPopupEvents(existingMarker, equipement);
                      }); */
                 
                      existingMarker.getPopup().addTo(this.map);
                  } else {
                    // const color = this.getColorForOrderType(String(equipement.ordertype || ''), equipement.occupation_pbo?.taux_OCCUP__);
                      const popupContent = this.createPopupRecette(equipement);
              
                      const el = document.createElement('div');
                      el.className = 'custom-antenne-marker';

                      el.innerHTML = `
                        <div class="antenne-container">
                          <!-- Halo lumineux -->
                          <div class="antenne-halo"></div>
                          
                          <!-- Conteneur SVG principal -->
                          <svg xmlns="http://www.w3.org/2000/svg" width="45" height="70" viewBox="0 0 45 70" class="antenne-svg">
                            <!-- Base élégante -->
                            <ellipse cx="22.5" cy="65" rx="6" ry="3" fill="#333" opacity="0.6"/>
                            
                            <!-- Socle décoratif -->
                            <rect x="20" y="60" width="5" height="5" fill="#555" rx="1"/>
                            <rect x="20.5" y="60" width="4" height="5" fill="url(#socle-gradient)"/>
                            
                            <!-- Poteau principal avec effet 3D -->
                            <rect x="21" y="20" width="3" height="40" fill="#7F22FE"/>
                            <rect x="21" y="20" width="3" height="40" fill="url(#poteau-shine)" opacity="0.4"/>
                            
                            <!-- Détails métalliques sur le poteau -->
                            <rect x="20.5" y="25" width="4" height="1" fill="#FFD700"/>
                            <rect x="20.5" y="35" width="4" height="1" fill="#FFD700"/>
                            <rect x="20.5" y="45" width="4" height="1" fill="#FFD700"/>
                            <rect x="20.5" y="55" width="4" height="1" fill="#FFD700"/>
                            
                            <!-- Plateforme d'antenne -->
                            <rect x="17" y="15" width="11" height="3" fill="#3BB8DB" rx="1"/>
                            <rect x="17" y="15" width="11" height="3" fill="url(#plateforme-gradient)"/>
                            
                            <!-- Antenne parabolique -->
                            <ellipse cx="22.5" cy="10" rx="8" ry="4" fill="#2C3E50"/>
                            <path d="M14.5,10 C14.5,13 18.5,14 22.5,14 C26.5,14 30.5,13 30.5,10" fill="url(#antenne-gradient)"/>
                            <ellipse cx="22.5" cy="10" rx="6" ry="3" fill="#1A2530"/>
                            
                            <!-- Support antenne -->
                            <rect x="21.5" y="12" width="2" height="3" fill="#7F22FE"/>
                            
                            <!-- Antennes secondaires -->
                            <circle cx="15" cy="17" r="2" fill="#FFD700">
                              <animate attributeName="fill" values="#FFD700;#FFA500;#FFD700" dur="1.5s" repeatCount="indefinite"/>
                            </circle>
                            <circle cx="30" cy="17" r="2" fill="#FFD700">
                              <animate attributeName="fill" values="#FFD700;#FFA500;#FFD700" dur="1.5s" repeatCount="indefinite" begin="0.5s"/>
                            </circle>
                            
                            <!-- Effets de signal -->
                            <path d="M22.5,10 Q22.5,5 27,5" stroke="#3BB8DB" stroke-width="1" fill="none" opacity="0.6" stroke-dasharray="2,1">
                              <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite"/>
                            </path>
                            <path d="M22.5,10 Q22.5,5 18,5" stroke="#3BB8DB" stroke-width="1" fill="none" opacity="0.6" stroke-dasharray="2,1">
                              <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" begin="1s"/>
                            </path>
                            
                            <!-- Ondes de signal -->
                            <circle cx="22.5" cy="10" r="12" stroke="rgba(127, 34, 254, 0.3)" stroke-width="1" fill="none">
                              <animate attributeName="r" values="12;15;12" dur="3s" repeatCount="indefinite"/>
                              <animate attributeName="opacity" values="0.3;0;0.3" dur="3s" repeatCount="indefinite"/>
                            </circle>
                            
                            <!-- Éclairage LED sur poteau -->
                            <circle cx="22.5" cy="30" r="1" fill="#00FFAA">
                              <animate attributeName="opacity" values="1;0.3;1" dur="1s" repeatCount="indefinite"/>
                            </circle>
                            <circle cx="22.5" cy="40" r="1" fill="#00FFAA">
                              <animate attributeName="opacity" values="1;0.3;1" dur="1s" repeatCount="indefinite" begin="0.3s"/>
                            </circle>
                            <circle cx="22.5" cy="50" r="1" fill="#00FFAA">
                              <animate attributeName="opacity" values="1;0.3;1" dur="1s" repeatCount="indefinite" begin="0.6s"/>
                            </circle>
                            
                            <!-- Définitions des gradients -->
                            <defs>
                              <linearGradient id="poteau-shine" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" style="stop-color:white;stop-opacity:0.8" />
                                <stop offset="100%" style="stop-color:white;stop-opacity:0" />
                              </linearGradient>
                              
                              <linearGradient id="socle-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" style="stop-color:#666;stop-opacity:1" />
                                <stop offset="100%" style="stop-color:#333;stop-opacity:1" />
                              </linearGradient>
                              
                              <linearGradient id="plateforme-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" style="stop-color:#4DC8E6;stop-opacity:1" />
                                <stop offset="100%" style="stop-color:#3BB8DB;stop-opacity:1" />
                              </linearGradient>
                              
                              <radialGradient id="antenne-gradient" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                                <stop offset="0%" style="stop-color:#34495E;stop-opacity:1" />
                                <stop offset="100%" style="stop-color:#2C3E50;stop-opacity:1" />
                              </radialGradient>
                            </defs>
                          </svg>
                          
                          <!-- Badge flottant "PBO" -->
                          <div class="pbo-badge">
                            <span class="badge-text">PBO</span>
                            <div class="badge-subtitle">À valider</div>
                          </div>
                          
                          <!-- Éclats lumineux -->
                          <div class="sparkles">
                            <div class="sparkle sparkle-1"></div>
                            <div class="sparkle sparkle-2"></div>
                            <div class="sparkle sparkle-3"></div>
                          </div>
                        </div>
                      `;
                      
                      const popup = new mapboxgl.Popup({ 
                          offset: 25,
                          closeButton: true,
                          closeOnClick: false
                      }).setHTML(popupContent);
              
                      const marker = new mapboxgl.Marker({ 
                        element: el, 
                        anchor: 'bottom' 
                      })
                        .setLngLat([lon, lat])
                        .setPopup(new mapboxgl.Popup({ 
                          offset: 30, 
                          className: 'pbo-antenne-popup',
                          maxWidth: '320px'
                        }).setHTML(popupContent))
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
          
          getNumeroDemande(nodename: string) {
          return this.recetteService.getNodename(nodename);
          }

          ngOnDestroy(): void {
            if (this.map) {
              this.map.remove();
            }
          }
}