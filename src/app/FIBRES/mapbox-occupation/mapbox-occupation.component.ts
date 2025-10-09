import { HttpClient } from '@angular/common/http';
import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import * as mapboxgl from 'mapbox-gl';
import { StatistiquedashboardService } from '../services/statistiquedashboard.service';
import { EQLByRegion } from '../models/EqlRegion';
import { EQLByDepartement } from '../models/EqlDepartement';
import { EQLByCommune } from '../models/EqlCommune';
import { forkJoin } from 'rxjs';
import { Carte } from '../models/carte';
import { Router } from '@angular/router';




@Component({
  selector: 'app-mapbox-occupation',
  templateUrl: './mapbox-occupation.component.html',
  styleUrls: ['./mapbox-occupation.component.scss'],
})
export class MapboxOccupationComponent implements OnInit, AfterViewInit, OnDestroy {
  map!: mapboxgl.Map;
  regionsData: any;
  departementsData: any;
  communesData: any;
  kpis: EQLByRegion[] = [];
  kpiDepartements: EQLByDepartement[] = [];
  kpiCommunes: EQLByCommune[] = [];
  loading = true;
  activeTab: string | null = 'region';
  latitude: number | null = null;
  longitude: number | null = null;
  mapLoaded = false;
  examplePopup: mapboxgl.Popup | null = null;
  cartes: Carte[] = [];
  markers: mapboxgl.Marker[] = [];
  currentMarker: mapboxgl.Marker | null = null;

  constructor(private http: HttpClient, private statistiqueEql: StatistiquedashboardService, private router:Router) {}

  ngOnInit(): void {
    (mapboxgl as any).accessToken = 'pk.eyJ1IjoibWNpc3MiLCJhIjoiY2w5ZnR4ZjVvMGp6dTNucnFwaW51dW1veSJ9.QKLe5EHtREISWKRHYd6zIw';
    this.getEQLS();
    this.getOccupationDepartements();
    this.getOccupationCommunes();
  //  this.getlibelleEquipement("CAM_H43_CP143B-144");
  }

      setActiveTab(tab: string) {
        if (this.activeTab === tab) {
          this.activeTab = null;
          this.clearMapLayers();
          this.clearMarkers();
          return;
        }
        
        this.activeTab = tab;
        this.clearMapLayers();
        this.clearMarkers();
        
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

      /* this.clearMapLayers();
      this.clearMarkers(); */

      switch (this.activeTab) {
        case 'region':
          if (this.regionsData) {
            this.displayRegionsData();
            const center = this.map.getCenter();
              if (this.map.getZoom() > 12) {
                this.loadPlaquesNearby(center.lng, center.lat);
              } else {
                this.displayRegionsData();
              }
          } else {
            this.fetchRegionsData();
          }
          break;
        case 'departement':
          if (this.departementsData) {
            this.displayDepartementsData();
            const center = this.map.getCenter();
              if (this.map.getZoom() > 12) {
                this.loadPlaquesNearby(center.lng, center.lat);
              } else {
                this.displayDepartementsData();
              }
          } else {
            this.fetchDepartementsData();
          }
          break;
        case 'commune':
          if (this.communesData) {
            this.displayCommunesData();
            const center = this.map.getCenter();
              if (this.map.getZoom() > 12) {
                this.loadPlaquesNearby(center.lng, center.lat);
              } else {
                this.displayCommunesData();
              }

          } else {
            this.fetchCommunesData();
          }
          break;
        case 'vides':
          this.loadPboData().then(() => {
            if (this.communesData) {
              this.displayCommunesPboVides();
           
              const center = this.map.getCenter();
              if (this.map.getZoom() > 12) {
              
                this.loadPboVides(center.lng, center.lat);
              } else {
                
                this.displayCommunesPboVides();
              }
            } else {
              this.fetchCommunesForPboVides();
            }
          });
          break;
      }
    }

    private refreshPboVidesDisplay(): void {
      if (this.activeTab !== 'vides') return;
      
      const currentZoom = this.map.getZoom();
      const center = this.map.getCenter();
 
      this.clearMarkers();
      
      if (currentZoom > 12) {

        this.loadPboVides(center.lng, center.lat);
      } else {
        
        this.displayCommunesPboVides();
      }
    }


    fetchCommunesForPboVides(): void {
      this.http.get('assets/Communes_GeoJSON.json').subscribe(
        (data: any) => {
          this.communesData = data;
          if (this.mapLoaded && this.activeTab === 'vides') {
            this.displayCommunesPboVides();
          }
          this.loading = false;
        },
        (error) => {
          console.error('Erreur lors du chargement des communes:', error);
          this.loading = false;
        }
      );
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

  ngAfterViewInit(): void {
    this.initializeMap();
  }


  checkZoomAndLoadPlaques(): void {
  const currentZoom = this.map.getZoom();
  
  if (currentZoom > 12) { 
    this.removeOccupationOverlays();
    const center = this.map.getCenter();

    if (this.activeTab === 'vides') {
      const center = this.map.getCenter();
      this.loadPboVides(center.lng, center.lat);
    } else {
      this.loadPlaquesNearby(center.lng, center.lat); 
    }

  } else {
    this.clearMarkers();
    if (this.activeTab) {
      this.displayCurrentTab();
    }
  }
}

onMapMoveOrZoom(): void {
  if (this.map.getZoom() > 12) {
    const center = this.map.getCenter();
    
    // CHARGEMENT DIFFÉRENCIÉ SELON L'ONGLET ACTIF
    if (this.activeTab === 'vides') {
      const center = this.map.getCenter();
      this.loadPboVides(center.lng, center.lat); // Recharger les PBO vides lors du déplacement
    } else {
      this.loadPlaquesNearby(center.lng, center.lat);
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
              layer.id.includes('region') || 
              layer.id.includes('departement')) {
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

    initializeMap(): void {
      this.map = new mapboxgl.Map({
        container: 'map',
        style: 'mapbox://styles/mapbox/streets-v11',
        center: [-14.4524, 14.4974], 
        zoom: 6,
      });

      this.addMapControls();

      this.map.on('load', () => {
        this.map.resize();
        this.mapLoaded = true;
        this.setupPopupCloseBehavior();
        this.showExamplePopup();

        this.displayCurrentTab();

        setTimeout(() => {
          const center = this.map.getCenter();
          this.loadPboVides(center.lng, center.lat);
        }, 1000);

        this.map.on('zoomend', () => {
          this.checkZoomAndLoadPlaques();
        });

        this.map.on('moveend', () => {
          this.checkZoomAndLoadPlaques();
        });
      });

      this.map.on('error', (error: any) => {
        console.error('Error on the map:', error);
      });
    }

    showExamplePopup(): void {
    
      const defaultCenter = this.map.getCenter();
      const popupContent = document.createElement('div');
      popupContent.className = 'popup-content';
      popupContent.innerHTML = `
        <p>Veuillez Cliquer sur une région pour voir ses statistiques</p>
      `;
    
      this.examplePopup = new mapboxgl.Popup({
        closeButton: false,
        className: 'example-popup',
        maxWidth: '400px'
      })
        .setLngLat(defaultCenter)
        .setDOMContent(popupContent)
        .addTo(this.map);
    
    // console.log('Popup créé aux coordonnées:', defaultCenter);
    
      setTimeout(() => {
        const popupElement = document.querySelector('.example-popup');
        if (popupElement) {
          popupElement.classList.add('visible');
        // console.log('Animation appliquée');
        }
      }, 50);
    
      // Disparaît après 5 secondes
      setTimeout(() => {
        if (this.examplePopup) {
          const popupElement = document.querySelector('.example-popup');
          if (popupElement) {
            popupElement.classList.remove('visible');
            setTimeout(() => {
              this.examplePopup?.remove();
              this.examplePopup = null;
             // console.log('Popup supprimé');
            }, 300);
          }
        }
      }, 10000);
    }

  getRegionCenter(rings: any): mapboxgl.LngLatLike | null {
    if (!rings || !rings.length) return null;
    
    const outerRing = Array.isArray(rings[0][0][0]) ? rings[0][0] : rings[0];
    
    let lngSum = 0;
    let latSum = 0;
    const count = outerRing.length;
    
    for (const coord of outerRing) {
      lngSum += coord[0];
      latSum += coord[1];
    }
    
    return [lngSum / count, latSum / count];
  }

  addMapControls(): void {
    this.map.addControl(new mapboxgl.NavigationControl(), 'top-left');
    this.map.addControl(new mapboxgl.FullscreenControl(), 'top-left');
  
    this.map.addControl(
      new mapboxgl.ScaleControl({ 
        maxWidth: 80, 
        unit: 'metric' 
      }), 
      'bottom-left'
    );
  
    const geolocate = new mapboxgl.GeolocateControl({
      positionOptions: {
        enableHighAccuracy: true,
      },
      trackUserLocation: false,
      showUserHeading: true,
      fitBoundsOptions: {
        maxZoom: 16,
        duration: 2000 
      }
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

      // Bouton de recherche par Libelle PBO
      const searchLibelleButton = document.createElement('button');
      searchLibelleButton.className = 'mapboxgl-ctrl-icon';
      searchLibelleButton.type = 'button';
      searchLibelleButton.innerHTML = '🧭';
      searchLibelleButton.title = 'Recherche par Libelle d\'équipement';
      searchLibelleButton.onclick = () => this.openSearchLibellePopup();

      // Bouton de recherche par ND
      const searchNDButton = document.createElement('button');
      searchNDButton.className = 'mapboxgl-ctrl-icon';
      searchNDButton.type = 'button';
      searchNDButton.innerHTML = '📞';
      searchNDButton.title = 'Recherche par Numéro ND';
      searchNDButton.onclick = () => this.openSearchNDPopup();

     
      const searchControlsContainer = document.createElement('div');
      searchControlsContainer.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
      searchControlsContainer.appendChild(searchPlaqueButton);

      const searchPositionContainer = document.createElement('div');
      searchPositionContainer.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
      searchPositionContainer.appendChild(searchCoordButton);

      const searchLibelleContainer = document.createElement('div');
      searchLibelleContainer.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
      searchLibelleContainer.appendChild(searchLibelleButton);

      const searchNDContainer = document.createElement('div');
      searchNDContainer.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
      searchNDContainer.appendChild(searchNDButton);
  
      this.map.addControl(geolocate, 'top-right');

      this.map.addControl({
      onAdd: () => searchControlsContainer,
      onRemove: () => {
        searchControlsContainer.parentNode?.removeChild(searchControlsContainer);
      },
    }, 'top-right');

    this.map.addControl({
      onAdd: () => searchPositionContainer,
      onRemove: () => {
        searchPositionContainer.parentNode?.removeChild(searchPositionContainer);
      },
    }, 'top-right');

    this.map.addControl({
      onAdd: () => searchLibelleContainer,
      onRemove: () => {
        searchLibelleContainer.parentNode?.removeChild(searchLibelleContainer);
      },
    }, 'top-right');

    this.map.addControl({
      onAdd: () => searchNDContainer,
      onRemove: () => {
        searchNDContainer.parentNode?.removeChild(searchNDContainer);
      },
    }, 'top-right');

    
  
    geolocate.on('geolocate', (e: any) => {
      const position = e as GeolocationPosition;
    //  this.handleUserLocation(position.coords.longitude, position.coords.latitude);
    });
  
    setTimeout(() => {
      const geolocateBtn = document.querySelector('.mapboxgl-ctrl-geolocate');
      if (geolocateBtn) {
        geolocateBtn.innerHTML = '';
        const icon = document.createElement('i');
        icon.className = 'fas fa-crosshairs';
        geolocateBtn.appendChild(icon);
        geolocateBtn.setAttribute('title', 'Localiser ma position');
      }
    }, 500);
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }

  searchCoordinates(): void {
    if (this.latitude !== null && this.longitude !== null) {
      this.map.flyTo({
        center: [this.longitude, this.latitude],
        essential: true,
        zoom: 10
      });
    } else {
      alert('Please enter valid latitude and longitude values.');
    }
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

  

  loadAllPlaques(): void {
    if (this.map && this.map.getZoom() <= 12) {
      return;
    }

    this.loading = true;
    
    forkJoin([
      this.statistiqueEql.getCartesByOrderType('FTTH_DÉPLOIEMENT_PLAQUES'),
      this.statistiqueEql.getCartesByOrderType('FTTH_DENSIFICATION_PLAQUES'),
      this.statistiqueEql.getCartesByOrderType('FTTH_EXTENSIONS_PLAQUES'),
    ]).subscribe(
      ([deploiement, densification, extensions]: any) => {
        // Combiner toutes les plaques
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
        console.error('Erreur de chargement des plaques:', error);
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

    addMarkersToMap(cartes: Carte[]): void {
      if (!this.map) return;

      cartes.forEach((carte) => {
        if (carte.location?.lon !== undefined && carte.location?.lat !== undefined) {
          const color = this.getColorForOrderType(
            String(carte.ordertype || ''),
            carte.occupation_pbo?.taux_OCCUP__
          );
        
          const popupContent = this.createPopupContent(carte);
          
      
          const el = document.createElement('div');
          el.style.width = '12px';
          el.style.height = '12px';
          el.style.backgroundColor = color;
          el.style.borderRadius = '50%';
          el.style.cursor = 'pointer';

          const marker = new mapboxgl.Marker({ element: el })
            .setLngLat([carte.location.lon, carte.location.lat])
            .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(popupContent))
            .addTo(this.map);

          this.markers.push(marker);

          // Gestion des événements du popup
          marker.getPopup().on('open', () => {
            this.setupPopupEvents(marker, carte);
          });
        }
      });
    }

    setupPopupEvents(marker: mapboxgl.Marker, carte: Carte): void {
      setTimeout(() => {
        const popupElement = marker.getPopup().getElement();
        if (!popupElement) return;

        const showClientsBtn = popupElement.querySelector('#showClientsBtn');
        if (showClientsBtn) {
          showClientsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.showClientsPopup(carte, marker.getLngLat());
          });
        }
      }, 100);

      setTimeout(() => {
        const inspectBtn = document.getElementById('inspectBtn');
        if (inspectBtn) {
          inspectBtn.addEventListener('click', () => {
            this.router.navigate(['/fibres/inspection'], {
            queryParams: {
              lib: carte.libelleequipement,
              lat: carte.location?.lat,
              lon: carte.location?.lon
            }
          });
          });
        }
      }, 0);

    }

     showClientsPopup(carte: Carte, lngLat: mapboxgl.LngLat): void {
        this.markers.forEach(m => {
          const popup = m.getPopup();
          if (popup.isOpen()) popup.remove();
        });

        const popup = new mapboxgl.Popup({ offset: 25, maxWidth: '800px' })
          .setLngLat(lngLat)
          .setHTML(this.createClientsTablePopup(carte))
          .addTo(this.map);

   
        popup.on('open', () => {
          setTimeout(() => {
            const popupElement = popup.getElement();
            if (!popupElement) return;

            const closeBtn = popupElement.querySelector('#closePopupBtn');
            if (closeBtn) {
              closeBtn.addEventListener('click', () => {
                popup.remove();
              });
            }
          }, 100);
        });
      }

    attachPopupEvents(carte: Carte, popup: mapboxgl.Popup): void {
      setTimeout(() => {
        const showClientsBtn = document.getElementById('showClientsBtn');
        if (showClientsBtn) {
          showClientsBtn.addEventListener('click', () => {
    
            popup.remove();
            
    
            const tableContent = this.createClientsTablePopup(carte);
            const newPopupContent = document.createElement('div');
            newPopupContent.innerHTML = tableContent;
            
    
            const newPopup = new mapboxgl.Popup({ offset: 25, maxWidth: '800px' })
              .setDOMContent(newPopupContent)
              .setLngLat(popup.getLngLat())
              .addTo(this.map);
            
         
            setTimeout(() => {
              const closeBtn = document.getElementById('closePopupBtn');
              if (closeBtn) {
                closeBtn.addEventListener('click', () => {
                  newPopup.remove();
                });
              }
            }, 100);
          });
        }
      }, 100);
    }
    
    getColorForOrderType(orderType: string, tauxOccupation?: number): string {
      if (tauxOccupation !== undefined) {
        if (tauxOccupation < 50) {
          return '#138d75'; 
        } else if (tauxOccupation >= 50 && tauxOccupation < 75) {
          return '#f1c40f'; 
        } else if (tauxOccupation >= 75 && tauxOccupation < 100) {
          return '#E67E22'; 
        } else {
          return '#c0392b';
        }
      }

      switch (orderType.toUpperCase()) {
        case 'FTTH_DENSIFICATION_PLAQUES': return '#4600b4';
        case 'FTTH_DÉPLOIEMENT_PLAQUES': return '#4600b4';
        case 'FTTH_EXTENSIONS_PLAQUES': return '#4600b4';
        default: return '#4600b4';
      }
    }

    
    

    createPopupContent(carte: Carte): string {
      return `
        <div style="width: "350px">
       <p><strong style="color: #cf1804;">Equipement PBO :</strong> ${carte.occupation_pbo?.type_EQPT || 'N/A'}</p>
        <p>
          <span style="font-weight: 600;">Libellé : </span>
          <span>${carte.libelleequipement || 'N/A'}</span>
        </p>
       <p style="margin: 4px 0; display: flex; justify-content: space-between; align-items: baseline;">
          <span style="font-weight: 600; white-space: nowrap;">Type :</span>
          <span style="margin-right: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 70%;">${carte.ordertype || '-'}</span>
        </p>
        <p><strong>Programme :</strong> ${carte.programme || 'N/A'}</p>
        <p><strong>Statut PBO :</strong> ${carte.statutpbo || 'N/A'}</p>
        <p><strong>BRIN occupés :</strong> ${carte.occupation_pbo?.nb_BRIN_OCC || '0'}/${carte.occupation_pbo?.total_BRIN || '0'}</p>
        <p><strong>Taux d'occupation :</strong> ${carte.occupation_pbo?.taux_OCCUP__ === 0 ? 0  : (carte.occupation_pbo?.taux_OCCUP__ ? carte.occupation_pbo.taux_OCCUP__ : 'N/A')}% </p>
        <p><strong>Commune :</strong> ${carte.occupation_pbo?.commune || 'N/A'}</p>
        <p><strong>Quartier :</strong> ${carte.occupation_pbo?.quartier || 'N/A'}</p>
        <p>
          <span style="font-weight: 600;">Date Recette : </span>
          <span>${carte.datederecette || 'N/A'}</span>
        </p>
        

        <!-- Boutons super-compacts -->
        <div style="display: flex; gap: 6px; margin-top: 8px;">
          <button id="showClientsBtn" style="flex: 1; padding: 4px; background-color: #f39c12; color: white; border: none; border-radius: 2px; cursor: pointer; font-size: 11px; display: flex; align-items: center; justify-content: center;">
            <svg style="width: 12px; height: 12px; margin-right: 4px; fill: white;" viewBox="0 0 24 24">
              <path d="M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z"/>
            </svg>
            Clients
          </button>
          <button style="flex: 1; padding: 4px; background-color: #cf1804; color: white; border: none; border-radius: 2px; cursor: pointer; font-size: 11px; display: flex; align-items: center; justify-content: center;" id="inspectBtn">
            <svg style="width: 12px; height: 12px; margin-right: 4px; fill: white;" viewBox="0 0 24 24">
              <path d="M12,2L1,12H4V20H20V12H23M12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15Z"/>
            </svg>
            Inspecter
          </button>
        </div>
      </div>
        </div>
      `;
    }

    createClientsTablePopup(carte: Carte): string {
      if (!carte.liste_nd?.nds_etats || carte.liste_nd.nds_etats.length === 0) {
        return `
          <div style="width: 90vw; max-width: 400px; padding: 15px;">
            <h3 style="color: #cf1804; margin: 0 0 15px 0; font-size: 18px;">Aucun client connecté</h3>
        `;
      }

      const clients = carte.liste_nd.nds_etats;
      
      return `
        <div style="width: 90vw; max-width: 95%; padding: 10px; max-height: 70vh; overflow-y: auto;">
         <h3 style="color: #cf1804; margin: 0 0 10px 0; font-size: 18px;">
          Clients connectés au PBO ${carte.libelleequipement?.split('_').slice(2).join('_') || ''}
        </h3>
          
          <div style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
              <thead>
                <tr style="background-color: #f39c12; color: white;">
                  <th style="padding: 8px 6px; text-align: left; font-weight: 500;">ND</th>
                  <th style="padding: 8px 6px; text-align: left; font-weight: 500;">État</th>
                  <th style="padding: 8px 6px; text-align: left; font-weight: 500;">Port</th>
                  <th style="padding: 8px 6px; text-align: left; font-weight: 500;">Coupleur</th>
                </tr>
              </thead>
              <tbody>
                ${clients.map((client, index) => `
                  <tr style="border-bottom: 1px solid #eee; ${index % 2 === 0 ? 'background-color: #f9f9f9;' : ''}">
                    <td style="padding: 8px 6px; word-break: break-all;">${client.nd || 'N/A'}</td>
                    <td style="padding: 8px 6px;">${client.etat || 'N/A'}</td>
                    <td style="padding: 8px 6px;">${client.port_PHYS || 'N/A'}</td>
                    <td style="padding: 8px 6px;">${client.num_BRIN_AM_2 || 'N/A'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
      }

  getEQLS(): void {
    this.statistiqueEql.getAllEqlByRegion().subscribe(
      (res: any) => {
        this.kpis = res;
       // console.log('Régions data:', this.kpis);
        if (this.mapLoaded && this.activeTab === 'region') {
          this.displayRegions();
        }
      },
      (error: any) => {
        console.error('Erreur lors de la récupération des statistiques des régions', error);
        this.loading = false;
      }
    );
  }

  getlibelleEquipement(libelleequipement: string) {
    return this.statistiqueEql.getlibelleEquipement(libelleequipement);
  }

  getSearchND(nd: string): void {
    this.statistiqueEql.getSearchND(nd).subscribe(
      (res: any) => {
        this.cartes = res;
        const lat = this.cartes[0]?.location?.lat;
        const lon = this.cartes[0]?.location?.lon;

        if (lat && lon) {
          this.zoomToEquipementLocation(lat, lon, this.cartes[0]);
        } else {
          alert('Coordonnées non disponibles pour ce ND.');
        }
      },
      (error: any) => {
        console.error('Erreur lors de la récupération du ND', error);
        this.loading = false;
      }
    );
  }


   zoomToEquipementLocation(lat: number, lon: number, equipement: any): void {
    const existingMarker = this.markers.find(marker => 
        marker.getLngLat().lng === lon && 
        marker.getLngLat().lat === lat
    );

    if (existingMarker) {
     
        this.markers.forEach(m => m.getPopup().remove());
        
        
        existingMarker.getPopup()
            .setHTML(this.createPopupContent(equipement))
            .addTo(this.map);
        
      
        existingMarker.getPopup().on('open', () => {
            this.setupPopupEvents(existingMarker, equipement);
        });
   
        existingMarker.getPopup().addTo(this.map);
    } else {
        const color = this.getColorForOrderType(String(equipement.ordertype || ''), equipement.occupation_pbo?.taux_OCCUP__);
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

   
        marker.getPopup().on('open', () => {
            this.setupPopupEvents(marker, equipement);
        });

        this.markers.push(marker);
        marker.getPopup().addTo(this.map);
    }

    this.map.flyTo({
        center: [lon, lat],
        zoom: 20, 
        speed: 1.5
    });
}

 

  getOccupationDepartements(): void {
    this.statistiqueEql.getAllEqlByDepartement().subscribe(
      (res: any) => {
        this.kpiDepartements = res;
        if (this.mapLoaded && this.activeTab === 'departement') {
          this.displayDepartements();
        }
      },
      (error: any) => {
        console.error('Erreur lors de la récupération des statistiques des départements', error);
        this.loading = false;
      }
    );
  }

  getOccupationCommunes(): void {
    this.statistiqueEql.getAllEqlByCommune().subscribe(
      (res: any) => {
        this.kpiCommunes = res;
        if (this.mapLoaded && this.activeTab === 'commune') {
          
        }
      },
      (error: any) => {
        console.error('Erreur lors de la récupération des statistiques des Communes', error);
        this.loading = false;
      }
    );
  }

  displayRegions(): void {
    if (!this.regionsData) {
      this.fetchRegionsData();
    } else {
      this.displayRegionsData();
    }
  }

  displayDepartements(): void {
    if (!this.departementsData) {
      this.fetchDepartementsData();
    } else {
      this.displayDepartementsData();
    }
  }

  displayCommunes(): void {
    if (!this.communesData) {
      this.fetchCommunesData();
    } else {
      this.displayCommunesData();
    }
  }

  fetchRegionsData(): void {
    this.http.get('assets/regions_senegal.json').subscribe(
      (data: any) => {
        this.regionsData = data;
        if (this.mapLoaded && this.activeTab === 'region') {
          this.displayRegionsData();
        }
        this.loading = false;
      },
      (error) => {
        console.error('Erreur lors du chargement des régions:', error);
        this.loading = false;
      }
    );
  }

  fetchDepartementsData(): void {
    this.http.get('assets/features.json').subscribe(
      (data: any) => {
        this.departementsData = data;
        if (this.mapLoaded && this.activeTab === 'departement') {
          this.displayDepartementsData();
        }
        this.loading = false;
      },
      (error) => {
        console.error('Erreur lors du chargement des départements:', error);
        this.loading = false;
      }
    );
  }

  

  fetchCommunesData(): void {
    this.http.get('assets/Communes_GeoJSON.json').subscribe(
      (data: any) => {
        this.communesData = data;
        if (this.mapLoaded && this.activeTab === 'commune') {
         this.displayCommunesData();
        }
        this.loading = false;
      },
      (error) => {
        console.error('Erreur lors du chargement des communes:', error);
        this.loading = false;
      }
    );
  }

  fetchCommunesPbovides(): void {
    this.http.get('assets/Communes_GeoJSON.json').subscribe(
      (data: any) => {
        this.communesData = data;
        if (this.mapLoaded && this.activeTab === 'vides') {
         this.displayCommunesData();
        }
        this.loading = false;
      },
      (error) => {
        console.error('Erreur lors du chargement des communes:', error);
        this.loading = false;
      }
    );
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

      const tauxPenetration = stat ? stat.taux_penetration : 0;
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
              total_eql: stat?.total_eql,
              brin_occupe: stat?.brin_occupe,
              menage: stat?.menage,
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
            'text-field': ['get', 'name'],
            'text-size': 12,
            'text-offset': [0, 1],
            'text-anchor': 'top',
          },
          paint: {
            'text-color': '#000000',
          },
        });

        this.map.on('click', sourceId, (e: any) => {
          const feature = e.features[0];
          const regionName = feature.properties.name;
          const Eqltotal = feature.properties.total_eql ?? 'A Venir';
          const EqlOccupe = feature.properties.brin_occupe ?? 'A Venir';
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
                  <span class="popup-label"><strong>Taux de pénétration:</strong></span>
                  <span class="popup-value">${taux}%</span>
                </div>
                
                <div class="popup-row">
                  <span class="popup-label"><strong>Nombre d'EQL total:</strong></span>
                  <span class="popup-value">${Eqltotal}</span>
                </div>
                <div class="popup-row">
                  <span class="popup-label"><strong>Nombre d'EQL occupées:</strong></span>
                  <span class="popup-value">${EqlOccupe}</span>
                </div>
               <div class="popup-row">
                  <span class="popup-label"><strong>Nombre de ménages:</strong></span>
                  <span class="popup-value">${menage}</span>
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

  displayDepartementsData(): void {
    if (!this.map || !this.map.loaded() || !this.departementsData || !this.kpiDepartements.length) return;

    const features = Array.isArray(this.departementsData) ? 
      this.departementsData : 
      (this.departementsData.features || [this.departementsData]);

    features.forEach((feature: any) => {
      const properties = feature.attributes || feature.properties || {};
      const geometry = feature.geometry || feature;

      if (!geometry || !geometry.rings) return;

      const name = properties.NOM || properties.nom || properties.departement;
      if (!name) return;

      const stat = this.kpiDepartements.find(k =>
        k.departement &&
        this.normalizeRegionName(String(k.departement)) === this.normalizeRegionName(String(name))
      );

      const tauxPenetration = stat ? stat.taux_penetration : 0;
      const fillColor = this.getColorWithOpacity(tauxPenetration ?? 0);
      const sourceId = `departement-${name.replace(/\s+/g, '-')}`;

      try {
        if (this.map.getSource(sourceId)) {
          return;
        }

        let geometryType: 'Polygon' | 'MultiPolygon' = 'Polygon';
        let coordinates = geometry.rings;

        if (Array.isArray(coordinates[0][0][0])) {
          geometryType = 'MultiPolygon';
        }

        this.map.addSource(sourceId, {
          type: 'geojson',
          data: {
            type: 'Feature',
            geometry: {
              type: geometryType,
              coordinates: coordinates
            },
            properties: {
              name: name,
              taux: tauxPenetration,
              total_eql: stat?.total_eql,
              brin_occupe: stat?.brin_occupe,
              menage: stat?.menage,
            }
          }
        });

        this.map.addLayer({
          id: sourceId,
          type: 'fill',
          source: sourceId,
          layout: {},
          paint: {
            'fill-color': fillColor,
            'fill-opacity': 0.8,
          }
        });

        this.map.addLayer({
          id: `${sourceId}-border`,
          type: 'line',
          source: sourceId,
          layout: {},
          paint: {
            'line-color': '#000',
            'line-width': 1
          }
        });

        this.map.addLayer({
          id: `${sourceId}-label`,
          type: 'symbol',
          source: sourceId,
          layout: {
            'text-field': ['get', 'name'],
            'text-size': 10,
            'text-offset': [0, 1],
            'text-anchor': 'top'
          },
          paint: {
            'text-color': '#000000'
          }
        });

        this.map.on('click', sourceId, (e: any) => {
          const feature = e.features[0];
          const name = feature.properties.name;
          const Eqltotal = feature.properties.total_eql ?? 'A Venir';
          const EqlOccupe = feature.properties.brin_occupe ?? 'A Venir';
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
                <h3 style="color: #cf1804;"><strong>${name}</strong></h3>
                <div class="popup-row">
                  <span class="popup-label"><strong>Taux de pénétration:</strong></span>
                  <span class="popup-value">${taux}%</span>
                </div>
                
                <div class="popup-row">
                  <span class="popup-label"><strong>Nombre d'EQL total:</strong></span>
                  <span class="popup-value">${Eqltotal}</span>
                </div>
                <div class="popup-row">
                  <span class="popup-label"><strong>Nombre d'EQL occupées:</strong></span>
                  <span class="popup-value">${EqlOccupe}</span>
                </div>
                <div class="popup-row">
                  <span class="popup-label"><strong>Nombre de ménages:</strong></span>
                  <span class="popup-value">${menage}</span>
                </div>
              </div>`
            )
            .addTo(this.map);

          // Animation d'entrée
          setTimeout(() => {
            const popupElement = document.querySelector('.custom-popup');
            if (popupElement) {
              popupElement.classList.add('visible');
            }
          }, 50);
        });

        this.map.on('mouseenter', sourceId, () => {
          this.map.getCanvas().style.cursor = 'pointer';
        });

        this.map.on('mouseleave', sourceId, () => {
          this.map.getCanvas().style.cursor = '';
        });

      } catch (error) {
        console.warn(`Erreur lors de l'ajout de la couche ${sourceId}:`, error);
      }
    });
  }

  loadPlaquesNearby(lon: number, lat: number): void {
    this.loading = true;
    
    this.statistiqueEql.getPlaquesNearby(lon, lat).subscribe(
      (plaques: Carte[]) => {
        // Ne pas effacer les marqueurs existants, seulement ajouter les nouveaux
        const existingCoords = this.markers.map(m => {
          const lngLat = m.getLngLat();
          return `${lngLat.lng},${lngLat.lat}`;
        });
        
        const newPlaques = plaques.filter(p => {
          const coordStr = `${p.location?.lon},${p.location?.lat}`;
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

 loadPboVides(lon: number , lat: number): void {
  this.loading = true;
  
  this.statistiqueEql.getPlaquesNearby(lon, lat).subscribe(
    (plaques: Carte[] | null) => {
      console.log('Plaques reçues:', plaques); 
      if (!plaques) {
        console.warn('Aucune plaque reçue (null)');
        plaques = []; 
      }
      
      const plaquesVides = plaques.filter(p => {
        const taux_OCCUP = p.occupation_pbo?.taux_OCCUP__;
        console.log('PBO:', p.occupation_pbo?.commune, 'Taux:', taux_OCCUP); 
        return taux_OCCUP === 0;
      });
      
      console.log('Plaques vides filtrées:', plaquesVides); // DEBUG
      
      // Vérifier les doublons
      const existingCoords = this.markers.map(m => {
        const lngLat = m.getLngLat();
        return `${lngLat.lng},${lngLat.lat}`;
      });
      
      const newPlaquesVides = plaquesVides.filter(p => {
        const coordStr = `${p.location?.lon},${p.location?.lat}`;
        return !existingCoords.includes(coordStr);
      });
      
      console.log('Nouvelles plaques vides à ajouter:', newPlaquesVides); // DEBUG
      
      // Ajouter les nouveaux marqueurs
      this.addMarkersToMap(newPlaquesVides);
      
      // Mettre à jour les clusters après chargement des PBO
      this.updatePboVidesClusters();
      
      this.loading = false;
    },
    (error) => {
      console.error('Erreur lors de la récupération des plaques:', error);
      this.loading = false;
    }
  );
}

// Nouvelle méthode pour mettre à jour les clusters
private updatePboVidesClusters(): void {
  if (!this.communesData) return;
  
  const pboVidesParCommune = this.compterPboVidesParCommune();
  
  this.communesData.features.forEach((feature: any) => {
    const properties = feature.properties || {};
    const name = properties.nom_commune;
    
    if (!name) return;
    
    const nbPboVides = pboVidesParCommune.get(this.normalizeRegionName(String(name))) || 0;
    const sourceId = `commune-${name.replace(/\s+/g, '-')}`;
    
    if (this.map.getSource(sourceId)) {
      // Mettre à jour les données avec le nouveau compte
      (this.map.getSource(sourceId) as mapboxgl.GeoJSONSource).setData({
        type: 'Feature',
        geometry: feature.geometry,
        properties: {
          name: name,
          nb_pbo_vides: nbPboVides,
          commune: name
        }
      });
    }
  });
}

    handleUserLocation(lon: number, lat: number): void {
      this.markers = this.markers.filter(marker => {
        const isUserMarker = marker.getLngLat().lng === lon && marker.getLngLat().lat === lat;
        if (isUserMarker) {
          marker.remove();
          return false;
        }
        return true;
      });
    
      this.map.flyTo({
        center: [lon, lat],
        zoom: 16,
        essential: true,
        speed: 1.2,
        curve: 1.42
      });

      const userMarker = new mapboxgl.Marker({
        color: '#4285F4',
        scale: 1.2
      })
        .setLngLat([lon, lat])
        .setPopup(new mapboxgl.Popup().setHTML('<div>Votre position</div>'))
        .addTo(this.map);
      
      this.markers.push(userMarker);

      this.loadPlaquesNearby(lon, lat);
    }
  
  
    /* addRadiusCircle(lon: number, lat: number): void {
      const radiusInMeters = 600;
      
      if (this.map.getSource('user-radius')) {
        this.map.removeLayer('user-radius-fill');
        this.map.removeLayer('user-radius-border');
        this.map.removeSource('user-radius');
      }

      this.map.addSource('user-radius', {
        type: 'geojson',
        data: {
          type: 'Feature',
          geometry: {
            type: 'Polygon',
            coordinates: [this.createCircle(lon, lat, radiusInMeters)]
          },
          properties: {}
        }
      });

      this.map.addLayer({
        id: 'user-radius-fill',
        type: 'fill',
        source: 'user-radius',
        paint: {
          'fill-color': '#4285F4',
          'fill-opacity': 0.1
        }
      });

      this.map.addLayer({
        id: 'user-radius-border',
        type: 'line',
        source: 'user-radius',
        paint: {
          'line-color': '#4285F4',
          'line-width': 2
        }
      });
    } */
      
 /*  createCircle(lon: number, lat: number, radius: number): number[][] {
    const points = 64;
    const coords = [];
    
    for (let i = 0; i < points; i++) {
      const angle = (i / points) * (2 * Math.PI);
      const dx = radius * Math.cos(angle);
      const dy = radius * Math.sin(angle);
      
      coords.push([
        lon + (dx / (111320 * Math.cos(lat * Math.PI/180))),
        lat + (dy / 110540)
      ]);
    }
    
    coords.push(coords[0]);
    return coords;
  } */

  displayCommunesData(): void {
  if (!this.map || !this.map.loaded() || !this.communesData || !this.kpiCommunes.length) return;

  if (this.communesData.type !== "FeatureCollection" || !Array.isArray(this.communesData.features)) {
    console.error("Format de données communes invalide");
    return;
  }

  console.log('🗺️ Affichage optimisé des communes');
  
  const sourceId = 'communes-optimisees';

  const features = this.communesData.features.map((feature: any) => {
    const properties = feature.properties || {};
    const name = properties.nom_commune;
    
    const stat = this.kpiCommunes.find(k => 
      k.commune && this.normalizeRegionName(String(k.commune)) === this.normalizeRegionName(String(name))
    );
    
    const tauxPenetration = stat ? stat.taux_penetration : 0;
    const fillColor = this.getColorWithOpacity(tauxPenetration ?? 0);
    
    return {
      type: 'Feature',
      geometry: feature.geometry,
      properties: {
        name: name,
        taux: tauxPenetration,
        total_eql: stat?.total_eql,
        brin_occupe: stat?.brin_occupe,
        menage: stat?.menage,
        fill_color: fillColor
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
        'fill-opacity': 0.7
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
        'text-field': ['get', 'name'],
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

    // Popup avec les statistiques
        this.map.on('click', sourceId, (e: any) => {
          const feature = e.features[0];
          const communeName = feature.properties.name;
          const Eqltotal = feature.properties.total_eql ?? 'A Venir';
          const EqlOccupe = feature.properties.brin_occupe ?? 'A Venir';
          const taux = feature.properties.taux?.toFixed(2) ?? '0';
          const menage = feature.properties.menage ?? 'N/A';
          
          new mapboxgl.Popup()
            .setLngLat(e.lngLat)
            .setHTML(`<div class="popup-content">
                <h3 style="color: #cf1804;"><strong>${communeName}</strong></h3>
                <div class="popup-row">
                  <span class="popup-label"><strong>Taux de pénétration:</strong></span>
                  <span class="popup-value">${taux}%</span>
                </div>
                
                <div class="popup-row">
                  <span class="popup-label"><strong>Nombre d'EQL total:</strong></span>
                  <span class="popup-value">${Eqltotal}</span>
                </div>
                <div class="popup-row">
                  <span class="popup-label"><strong>Nombre d'EQL occupées:</strong></span>
                  <span class="popup-value">${EqlOccupe}</span>
                </div>
                <div class="popup-row">
                  <span class="popup-label"><strong>Nombre de ménages:</strong></span>
                  <span class="popup-value">${menage}</span>
                </div>
              </div>`)
            .addTo(this.map);
        });
  
      

  console.log('✅ Communes affichées de manière optimisée');
}

    displayCommunesPboVides(): void {
  if (!this.map || !this.map.loaded() || !this.communesData) return;

  if (this.communesData.type !== "FeatureCollection" || !Array.isArray(this.communesData.features)) {
    console.error("Format de données communes invalide");
    return;
  }

  console.log('🗺️ Affichage optimisé des PBO vides');
  
  const center = this.map.getCenter();
  this.loadPboVides(center.lng, center.lat);

  const pboVidesParCommune = this.compterPboVidesParCommune();
  console.log('PBO vides comptés:', pboVidesParCommune);

  const sourceId = 'communes-pbo-vides-optimise';
  
  const features = this.communesData.features.map((feature: any) => {
    const properties = feature.properties || {};
    const name = properties.nom_commune;
    const nbPboVides = pboVidesParCommune.get(this.normalizeRegionName(String(name))) || 0;
    const fillColor = this.getColorForPboVides(nbPboVides);
    
    return {
      type: 'Feature',
      geometry: feature.geometry,
      properties: {
        name: name,
      //  nb_pbo_vides: nbPboVides,
        commune: name,
        fill_color: fillColor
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
        'text-field': ['concat', ['get', 'name'], '\n', ['get', 'nb_pbo_vides'], ' PBO vides'],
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

  this.setupCommuneEvents(sourceId, 'pbo-vides');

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
                <span class="popup-label"><strong>Nombre de PBO vides:</strong></span>
                <span class="popup-value">Zoom requis</span>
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

    private setupZoomBehaviorForPboVides(): void {
      this.map.on('zoom', () => {
        if (this.map.getZoom() > 12) { 
          this.cacherCouchesCommunes();
 
          const center = this.map.getCenter();
          this.loadPboVides(center.lng, center.lat);
        } else {
          this.afficherCouchesCommunes();
          this.clearMarkers();
        }
      });

      if (this.map.getZoom() > 12) {
        const center = this.map.getCenter();
        this.loadPboVides(center.lng, center.lat);
      }
    }

  private compterPboVidesParCommune(): Map<string, number> {
  const compteur = new Map<string, number>();
  
  if (!this.cartes || !Array.isArray(this.cartes)) {
    console.warn('Données PBO non disponibles');
    return compteur;
  }
  
  this.cartes.forEach(carte => {
    if (!carte || !carte.occupation_pbo) return;
    
    const taux_OCCUP = carte.occupation_pbo.taux_OCCUP__;
    if (taux_OCCUP === 0) {
      const commune = carte.occupation_pbo.commune;
      if (commune) {
        const communeNormalisee = this.normalizeRegionName(String(commune));
        const count = compteur.get(communeNormalisee) || 0;
        compteur.set(communeNormalisee, count + 1);
      }
    }
  });
  
  return compteur;
}


  private getColorForPboVides(nbPboVides: number): string {
    if (nbPboVides === 0) return '#FFA07A';
    if (nbPboVides <= 5) return '#f1b65dff'; 
    if (nbPboVides <= 10) return '#ff9800';
    if (nbPboVides <= 20) return '#f44336'; 
    return '#d32f2f'; 
  }

  private getStatutPboVides(nbPboVides: number): string {
    if (nbPboVides === 0) return 'Aucun PBO vide';
    if (nbPboVides <= 5) return 'Faible concentration';
    if (nbPboVides <= 10) return 'Concentration moyenne';
    if (nbPboVides <= 20) return 'Forte concentration';
    return 'Très forte concentration';
  }

  private cacherCouchesCommunes(): void {
    this.communesData.features.forEach((feature: any) => {
      const name = feature.properties?.nom_commune;
      if (name) {
        const sourceId = `commune-${name.replace(/\s+/g, '-')}`;
        ['', '-border', '-label'].forEach(suffix => {
          if (this.map.getLayer(sourceId + suffix)) {
            this.map.setLayoutProperty(sourceId + suffix, 'visibility', 'none');
          }
        });
      }
    });
  }

  private afficherCouchesCommunes(): void {
    this.communesData.features.forEach((feature: any) => {
      const name = feature.properties?.nom_commune;
      if (name) {
        const sourceId = `commune-${name.replace(/\s+/g, '-')}`;
        ['', '-border', '-label'].forEach(suffix => {
          if (this.map.getLayer(sourceId + suffix)) {
            this.map.setLayoutProperty(sourceId + suffix, 'visibility', 'visible');
          }
        });
      }
    });
  }

  

  clearMapLayers(): void {
    if (!this.map || !this.map.getStyle()) return;
  
    const layers = this.map.getStyle().layers;
    if (!layers) return;
  
    for (let layer of layers) {
      if (layer.id.includes('region') || layer.id.includes('departement') || layer.id.includes('commune')) {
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
      getColorWithOpacity(taux: number): string {
        const opacity = Math.max(0, Math.min(taux / 100, 1));
        return `rgba(20, 143, 119, ${opacity.toFixed(2)})`;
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

          // 🧠 Fonction pour afficher les suggestions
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

          // 🔍 Saisie dynamique pour autocomplétion
          localiteInput.addEventListener('input', (e) => {
            const query = (e.target as HTMLInputElement).value.trim();
            updateSuggestions(query);
          });

          // 🔍 Recherche manuelle via bouton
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



              openSearchLibellePopup(): void {
    const popupContent = `
        <div style="font-size: 13px;">
            <p style="margin-bottom: 8px; font-weight: bold; color: #cb4335;">Recherche par Libellé</p>
            <label style="margin-top:8px; font-weight: bold;">Libellé de l'équipement:</label>
            <input id="libelle-input" type="text" style="width: 100%; padding: 4px; margin-top: 4px;" 
                   placeholder="Ex: MBW_R06_CP314-315A" autocomplete="off"/>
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

                this.getlibelleEquipement(searchTerm).subscribe({
                    next: (results) => {
                        console.log('Résultats API reçus :', results);

                        suggestionsList!.innerHTML = '';

                        const exactMatches = results.filter(equipement => {
                            const libelle = (equipement.libelleequipement ?? '').toString().toUpperCase();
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
                                item.textContent = (equipement.libelleequipement ?? '').toString();

                                item.addEventListener('click', () => {
                                    popup.remove();
                                    if (equipement.location?.lat && equipement.location?.lon) {
                                        this.zoomToEquipementLocation(equipement.location.lat, equipement.location.lon, equipement);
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




            searchAndZoomToLibelle(libelleValue: string): void {
              if (!libelleValue || libelleValue.trim() === '') {
                alert('Veuillez saisir un libellé valide.');
                return;
              }

              this.getlibelleEquipement(libelleValue);
            }

            searchAndZoomToND(nd: string): void {
              if (!nd || nd.trim() === '') {
                alert('Veuillez saisir un numéro ND valide.');
                return;
              }

              this.getSearchND(nd);
            }

          openSearchNDPopup(): void {
          const popupContent = `
            <div style="font-size: 13px;">
              <p style="margin-bottom: 8px; font-weight: bold; color: #cb4335;">Recherche par ND</p>
              <label style="margin-top:8px; font-weight: bold;">Numéro ND:</label>
              <input id="libelle-input" type="text" style="width: 100%; padding: 4px; margin-top: 4px;" placeholder="Ex: 338977667"><br/><br/>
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
                const nd = libelleInput.value.trim();
                if (nd) {
                  this.searchAndZoomToND(nd);
                  popup.remove();
                } else {
                  alert('Veuillez saisir un numéro ND.');
                }
              });
            }
          }, 0);
        }
  



        OnInspection(): void {
        this.router.navigateByUrl('/fibres/inspection');
        }
      
 

  
}