import { HttpClient } from '@angular/common/http';
import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import * as mapboxgl from 'mapbox-gl';
import { Incident } from '../models/incident';
import { StatistiquedashboardService } from '../services/statistiquedashboard.service';

@Component({
  selector: 'app-mapbox-incident',
  templateUrl: './mapbox-incident.component.html',
  styleUrls: ['./mapbox-incident.component.scss'],
})
export class MapboxIncidentComponent implements OnInit, OnDestroy, AfterViewInit {
  map!: mapboxgl.Map;
  regionsData: any;
  loading = true;
  activeTab = 'touteslesincidents';
  cartes: Incident[] = [];
  markers: mapboxgl.Marker[] = [];
  currentMarker?: mapboxgl.Marker;

  constructor(
    private http: HttpClient,
    private carteService: StatistiquedashboardService
  ) {}

  ngOnInit(): void {
    (mapboxgl as any).accessToken =
      'pk.eyJ1IjoibWNpc3MiLCJhIjoiY2w5ZnR4ZjVvMGp6dTNucnFwaW51dW1veSJ9.QKLe5EHtREISWKRHYd6zIw';
  }

  setActiveTab(activeTab: string) {
    this.activeTab = activeTab;
    if (this.map) {
      const center = this.map.getCenter();
      this.loadPlaquesIncident(center.lng, center.lat);
    }
  }

  ngAfterViewInit(): void {
    this.initializeMap();
  }

  initializeMap(): void {
     this.map = new mapboxgl.Map({
      container: 'map',
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [-14.4524, 14.4974],
      zoom: 6,
    });

    const searchLibelleButton = document.createElement('button');
    searchLibelleButton.className = 'mapboxgl-ctrl-icon';
    searchLibelleButton.type = 'button';
    searchLibelleButton.innerHTML = '🧭';
    searchLibelleButton.title = 'Recherche par PBO';
    searchLibelleButton.onclick = () => this.openSearchLibellePopup();

    // Bouton de recherche par ND
      const searchNDButton = document.createElement('button');
      searchNDButton.className = 'mapboxgl-ctrl-icon';
      searchNDButton.type = 'button';
      searchNDButton.innerHTML = '📞';
      searchNDButton.title = 'Recherche par Numéro ND';
      searchNDButton.onclick = () => this.openSearchNDPopup();

      // Bouton de recherche par Localité
      const searchLocaliteButton = document.createElement('button');
      searchLocaliteButton.className = 'mapboxgl-ctrl-icon';
      searchLocaliteButton.type = 'button';
      searchLocaliteButton.innerHTML = '🔍';
      searchLocaliteButton.title = 'Recherche de Localité';
      searchLocaliteButton.onclick = () => this.openSearchLocalitePopup();

      // Bouton de recherche par plaque
      const searchPlaqueButton = document.createElement('button');
      searchPlaqueButton.className = 'mapboxgl-ctrl-icon';
      searchPlaqueButton.type = 'button';
      searchPlaqueButton.innerHTML = '📡';
      searchPlaqueButton.title = 'Recherche par Plaque';
      searchPlaqueButton.onclick = () => this.openSearchPlaquePopup();


      const searchLibelleContainer = document.createElement('div');
      searchLibelleContainer.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
      searchLibelleContainer.appendChild(searchLibelleButton);

      const searchNDContainer = document.createElement('div');
      searchNDContainer.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
      searchNDContainer.appendChild(searchNDButton);

      const searchLocaliteContainer = document.createElement('div');
      searchLocaliteContainer.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
      searchLocaliteContainer.appendChild(searchLocaliteButton);
      
      const searchPlaqueContainer = document.createElement('div');
      searchPlaqueContainer.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
      searchPlaqueContainer.appendChild(searchPlaqueButton);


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
      onAdd: () => searchLibelleContainer,
      onRemove: () => {
        searchLibelleContainer.parentNode?.removeChild(searchLibelleContainer);
      },
    }, 'top-left');

    this.map.addControl({
      onAdd: () => searchNDContainer,
      onRemove: () => {
        searchNDContainer.parentNode?.removeChild(searchNDContainer);
      },
    }, 'top-left');

    this.map.addControl({
      onAdd: () => searchLocaliteContainer,
      onRemove: () => {
        searchLocaliteContainer.parentNode?.removeChild(searchLocaliteContainer);
      },
    }, 'top-left');

    this.map.addControl({
      onAdd: () => searchPlaqueContainer,
      onRemove: () => {
        searchPlaqueContainer.parentNode?.removeChild(searchPlaqueContainer);
      },
    }, 'top-left');

    this.map.on('load', () => {
      this.fetchRegionsData();
      const center = this.map.getCenter();
      this.loadPlaquesIncident(center.lng, center.lat);
    });

    this.map.on('error', (error: any) => {
      console.error('Error on the map:', error);
    });

     this.setupPopupCloseBehavior();
  }

  fetchRegionsData(): void {
    this.http.get('assets/regions_senegal.json').subscribe(
      (data: any) => {
        this.regionsData = data;
        this.addRegionsBorders(data);
        this.addSenegalBorder(data);
        this.loading = false;
      },
      (error) => {
        console.error('Erreur lors du chargement du fichier JSON des régions:', error);
        this.loading = false;
      }
    );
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
      paint: {
        'line-color': '#c0392b',
        
      },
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
        'line-color': '#c0392b',
        'line-width': 7,
      },
    });
  }

      loadPlaquesIncident(lon: number, lat: number): void {
        this.loading = true;
        this.carteService.getPlaquesIncidents(lat, lon).subscribe(
          (plaques: Incident[]) => {
            console.log('Plaques reçues:', plaques);

            this.clearMarkers();

            const validPlaques = plaques.filter(plaque => 
              plaque.carte?.location?.lon && 
              plaque.carte?.location?.lat &&
              !isNaN(plaque.carte.location.lon) && 
              !isNaN(plaque.carte.location.lat)
            );

            this.cartes = validPlaques;
            this.addMarkersToMap(validPlaques);
            this.addPlaqueRings(validPlaques); // Ajoutez cette ligne
            this.loading = false;
          },
          (error) => {
            console.error('Erreur lors de la récupération des plaques:', error);
            this.loading = false;
          }
        );
      }

      clearMarkers(): void {
        this.markers.forEach(marker => marker.remove());
        this.markers = [];
        
       /*  
        if (this.map) {
          if (this.map.getLayer('plaques-ring-fill')) {
            this.map.removeLayer('plaques-ring-fill');
          }
          if (this.map.getLayer('plaques-ring-border')) {
            this.map.removeLayer('plaques-ring-border');
          }
          if (this.map.getSource('plaques-ring')) {
            this.map.removeSource('plaques-ring');
          }
        } */
      }

      
      addMarkersToMap(cartes: Incident[]): void {
          if (!this.map) return;

          cartes.forEach((carte) => {
              const lon = carte.carte?.location?.lon;
              const lat = carte.carte?.location?.lat;
              
              if (lon !== undefined && lat !== undefined && !isNaN(lon) && !isNaN(lat)) {
                  const color = carte.etat_incident?.toLowerCase() === 'resolue' ? '#16a085' : '#c0392b';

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
                      .setLngLat([lon, lat])
                      .setPopup(popup)
                      .addTo(this.map);

                  // Gestion du clic sur le bouton PBO
                  marker.getElement().addEventListener('click', () => {
                      setTimeout(() => {
                          const showPboBtn = document.getElementById('showPboBtn');
                          if (showPboBtn) {
                              showPboBtn.addEventListener('click', (e) => {
                                  e.stopPropagation();
                                  // Fermer le popup actuel
                                  popup.remove();
                                  // Ouvrir le nouveau popup PBO
                                  const pboPopupContent = this.createPboTablePopup(carte);
                                  new mapboxgl.Popup({ closeOnClick: true })
                                      .setLngLat([lon, lat])
                                      .setHTML(pboPopupContent)
                                      .addTo(this.map);
                              });
                          }
                      }, 100);
                  });

                  this.markers.push(marker);
              }
          });
      }
    createPopupContent(carte: Incident): string {
    return `
      <div style="width: 350px">
        <p><strong style="color: #cf1804;">Numéro ND :</strong> ${carte.nd_ || 'N/A'}</p>
        <p><strong>Plaque :</strong> ${carte.plaque || 'N/A'}</p>
        <p><strong>PBO :</strong> ${carte.pbo || 'N/A'}</p>
        <p><strong>Cause :</strong> ${carte.cause_incident || 'N/A'}</p>
        <p><strong>État Incident :</strong> ${carte.etat_incident || 'N/A'}</p>
        <p><strong>Fournisseur :</strong> ${carte.fournisseur || 'N/A'}</p>
        <p><strong>État Ligne :</strong> ${carte.etat_ligne || 'N/A'}</p>
        <p><strong>Date :</strong> ${carte.date_heure_alarme || 'N/A'}</p>
          <div style="display: flex; gap: 2px; margin-top: 8px;">
            <button id="showClientsBtn" style="width: 110px; padding: 4px; background-color: #f39c12; color: white; border: none; border-radius: 2px; cursor: pointer; font-size: 11px; display: flex; align-items: center; justify-content: center;">
              <svg style="width: 12px; height: 12px; margin-right: 4px; fill: white;" viewBox="0 0 24 24">
                <path d="M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z"/>
              </svg>
              Clients
            </button>
            <button id="showPboBtn" style="width: 110px; padding: 4px; background-color: #cf1804; color: white; border: none; border-radius: 2px; cursor: pointer; font-size: 11px; display: flex; align-items: center; justify-content: center;">
              <svg style="width: 12px; height: 12px; margin-right: 4px; fill: white;" viewBox="0 0 24 24">
                <path d="M12,2L1,12H4V20H20V12H23M12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15Z"/>
              </svg>
              PBO
            </button>
          </div>
        </div>
      </div>
    `;
}

    setupPopupCloseBehavior(): void {
    this.map.on('click', (e) => {
        const target = e.originalEvent.target as HTMLElement;
        const isPopupContent = target.closest('.mapboxgl-popup-content');
        const isCloseButton = target.closest('.mapboxgl-popup-close-button');
        
        if (!isPopupContent && !isCloseButton) {
            // Fermer tous les popups
            document.querySelectorAll('.mapboxgl-popup').forEach(popup => {
                (popup as HTMLElement).remove();
            });
        }
    });
}

       openSearchLibellePopup(): void {
        const popupContent = `
          <div style="font-size: 13px;">
            <p style="margin-bottom: 8px; font-weight: bold; color: #cb4335;">Recherche par pbo</p>
            <label style="margin-top:8px; font-weight: bold;">PBO de l'équipement:</label>
            <input id="libelle-input" type="text" style="width: 100%; padding: 4px; margin-top: 4px;" placeholder="Ex: CP314-315A" autocomplete="off"/>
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
            this.getlibelleEquipementSuggestions(value).subscribe({
              next: (results) => {
                suggestionsList!.innerHTML = '';
                
                if (!results || results.length === 0) {
                  const noResultsItem = document.createElement('li');
                  noResultsItem.textContent = 'Aucun résultat trouvé';
                  noResultsItem.style.padding = '8px';
                  noResultsItem.style.color = '#999';
                  suggestionsList!.appendChild(noResultsItem);
                  return;
                }

                results.forEach(equipement => {
                  if (!equipement) return;
                  
                  const item = document.createElement('li');
                  item.style.cursor = 'pointer';
                  item.style.padding = '6px 4px';
                  item.style.borderBottom = '1px solid #eee';
                  item.textContent = String(equipement.pbo || equipement.fo_LIBELLE_EQPT_1_AV || 'PBO inconnu');
                  
                  item.addEventListener('mouseenter', () => {
                    item.style.backgroundColor = '#f5f5f5';
                  });
                  
                  item.addEventListener('mouseleave', () => {
                    item.style.backgroundColor = '';
                  });

                  item.addEventListener('click', () => {
                    popup.remove();
                    console.log('Équipement sélectionné:', equipement);

                    // Méthode robuste pour récupérer les coordonnées
                    const getCoords = (eq: any) => {
                      return eq?.carte?.location || 
                             eq?.location || 
                             eq?.geometry?.coordinates;
                    };

                    const location = getCoords(equipement);
                    
                    if (location) {
                      let lat, lon;
                      
              
                      if (location.lat && location.lon) {
                        lat = parseFloat(location.lat);
                        lon = parseFloat(location.lon);
                      } else if (Array.isArray(location)) {
                        [lon, lat] = location.map(parseFloat);
                      } else {
                        console.error('Format de coordonnées non reconnu:', location);
                        alert('Format de coordonnées non supporté');
                        return;
                      }

                      console.log('Coordonnées extraites:', { lat, lon });

                      if (!isNaN(lat) && !isNaN(lon)) {
                        this.zoomToEquipementLocation(lat, lon, equipement);
                      } else {
                        alert('Les coordonnées sont invalides');
                      }
                    } else {
                      alert('Aucune information de localisation disponible');
                      console.error('Localisation manquante pour:', equipement);
                    }
                  });

                  suggestionsList!.appendChild(item);
                });
              },
              error: (err) => {
                console.error('Erreur lors de la recherche:', err);
                suggestionsList!.innerHTML = '';
                const errorItem = document.createElement('li');
                errorItem.textContent = 'Erreur lors de la recherche';
                errorItem.style.color = 'red';
                suggestionsList!.appendChild(errorItem);
              }
            });
          } else {
            suggestionsList!.innerHTML = '';
          }
        }, 300);
      });
    }, 0);
}



       searchAndZoomToLibelle(pbo: string): void {
          if (!pbo || pbo.trim() === '') {
            alert('Veuillez saisir un libellé valide.');
            return;
          }

          this.getlibelleEquipement(pbo);
       }

        searchAndZoomToND(nd: string): void {
          if (!nd || nd.trim() === '') {
            alert('Veuillez saisir un numéro ND valide.');
            return;
          }

          this.getSearchND(nd);
        }


      getlibelleEquipement(pbo: string): void {
        this.loading = true;
        this.carteService.getSearchPboIncident(pbo).subscribe(
          (res: any) => {
            this.loading = false;
            console.log('Réponse API complète:', res);

            if (!res) {
              alert('Erreur: Réponse vide du serveur');
              return;
            }
            const equipements = Array.isArray(res) ? res : [res];
            
            if (equipements.length === 0) {
              alert(`Aucun équipement trouvé pour le PBO: ${pbo}`);
              return;
            }

            const equipement = equipements[0];
            console.log('Équipement trouvé:', equipement);

            const getCoordinates = (data: any) => {
              
              const loc = data?.carte?.location || data?.location || data?.geometry?.coordinates;
              
              if (loc?.lat && loc?.lon) return { lat: loc.lat, lon: loc.lon };
              if (loc?.latitude && loc?.longitude) return { lat: loc.latitude, lon: loc.longitude };
              if (Array.isArray(loc)) return { lat: loc[1], lon: loc[0] };
              if (data?.latitude && data?.longitude) return { lat: data.latitude, lon: data.longitude };
              
              return null;
            };

            const coords = getCoordinates(equipement);
            
            if (!coords) {
              console.error('Aucune coordonnée trouvable dans:', equipement);
              alert('Coordonnées introuvables dans les données reçues');
              return;
            }

            const lat = parseFloat(coords.lat);
            const lon = parseFloat(coords.lon);

            if (isNaN(lat) || isNaN(lon)) {
              console.error('Coordonnées invalides:', coords);
              alert('Les coordonnées reçues sont invalides');
              return;
            }

            this.zoomToEquipementLocation(lat, lon, equipement);
          },
          (error: any) => {
            this.loading = false;
            console.error('Erreur API:', error);
            alert(`Erreur lors de la recherche du PBO: ${error.message || 'Voir console'}`);
          }
        );
      }

      getlibelleEquipementSuggestions(pbo: string) {
        return this.carteService.getSearchPboIncident(pbo);
      }

      getplaqueEquipementSuggestions(plaque: string) {
        return this.carteService.getPlaqueIncident(plaque);
      }

      getSearchND(nd: string): void {
        this.carteService.getNDIncident(nd).subscribe(
          (res: any) => {
            console.log('Réponse complète de l\'API pour ND:', res);
            if (!res) {
              alert('Aucune réponse du serveur pour ce ND');
              return;
            }
            const equipements = Array.isArray(res) ? res : [res];
            
            if (equipements.length === 0) {
              alert('Aucun équipement trouvé pour ce ND');
              return;
            }

            const equipement = equipements[0];
            console.log('Équipement trouvé pour ND:', equipement);

            const location = equipement?.carte?.location || 
                            equipement?.Carte?.location ||
                            equipement?.location;

            if (!location) {
              console.error('Structure de localisation introuvable pour ND', equipement);
              alert('Données de localisation manquantes pour ce ND');
              return;
            }

            let lat, lon;
            
            if (location.lat && location.lon) {
              lat = parseFloat(location.lat);
              lon = parseFloat(location.lon);
            } else if (location.latitude && location.longitude) {
              lat = parseFloat(location.latitude);
              lon = parseFloat(location.longitude);
            } else if (Array.isArray(location)) {
              lon = parseFloat(location[0]);
              lat = parseFloat(location[1]);
            } else {
              console.error('Format de coordonnées non reconnu pour ND', location);
              alert('Format des coordonnées non supporté');
              return;
            }

            if (isNaN(lat) || isNaN(lon)) {
              console.error('Coordonnées invalides pour ND', {lat, lon});
              alert('Coordonnées géographiques invalides');
              return;
            }

            this.zoomToEquipementLocation(lat, lon, equipement);
          },
          (error: any) => {
            console.error('Erreur API lors de la recherche par ND:', error);
            alert(`Erreur lors de la recherche du ND ${nd}`);
            this.loading = false;
          }
        );
      }

      zoomToEquipementLocation(lat: number, lon: number, equipement: any): void {
        const color = equipement.etat_incident?.toLowerCase() === 'resolue' ? '#16a085' : '#c0392b';
        const popupContent = this.createPopupContent(equipement);

        const el = document.createElement('div');
        el.style.width = '15px';
        el.style.height = '15px';
        el.style.backgroundColor = color;
        el.style.borderRadius = '50%';
        el.style.border = '2px solid white';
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

        if (equipement.ring?.location) {
          this.addPlaqueRings([equipement]);
        }

        setTimeout(() => {
          const showPboBtn = document.getElementById('showPboBtn');
          if (showPboBtn) {
              showPboBtn.addEventListener('click', (e) => {
                  e.stopPropagation();
                  // Fermer le popup actuel
                  popup.remove();
                  // Ouvrir le nouveau popup PBO
                  const pboPopupContent = this.createPboTablePopup(equipement);
                  new mapboxgl.Popup({ closeOnClick: true })
                      .setLngLat([lon, lat])
                      .setHTML(pboPopupContent)
                      .addTo(this.map);
              });
          }
      }, 100);

        this.map.flyTo({
          center: [lon, lat],
          zoom: 18,
          essential: true
        });
      }

      zoomToPlaqueLocation(lat: number, lon: number, equipement: any): void {
        const color = equipement.etat_incident?.toLowerCase() === 'resolue' ? '#16a085' : '#c0392b';
        const popupContent = this.createPopupContent(equipement);

        const el = document.createElement('div');
        el.style.width = '15px';
        el.style.height = '15px';
        el.style.backgroundColor = color;
        el.style.borderRadius = '50%';
        el.style.border = '2px solid white';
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

        if (equipement.ring?.location) {
            this.addPlaqueRings([equipement]); // Ajoute seulement le nouveau ring
        }

    setTimeout(() => {
          const showPboBtn = document.getElementById('showPboBtn');
          if (showPboBtn) {
              showPboBtn.addEventListener('click', (e) => {
                  e.stopPropagation();
                  // Fermer le popup actuel
                  popup.remove();
                  // Ouvrir le nouveau popup PBO
                  const pboPopupContent = this.createPboTablePopup(equipement);
                  new mapboxgl.Popup({ closeOnClick: true })
                      .setLngLat([lon, lat])
                      .setHTML(pboPopupContent)
                      .addTo(this.map);
              });
          }
      }, 100);

    this.map.flyTo({
      center: [lon, lat],
      zoom: 14,
      essential: true
    });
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

              addPlaqueRings(plaques: Incident[]): void {
                if (this.map.getLayer('plaques-ring-fill')) {
                  this.map.removeLayer('plaques-ring-fill');
                }
                if (this.map.getLayer('plaques-ring-border')) {
                  this.map.removeLayer('plaques-ring-border');
                }
                if (this.map.getSource('plaques-ring')) {
                  this.map.removeSource('plaques-ring');
                }


                const plaquesWithRing = plaques.filter(plaque => plaque.ring?.location);

                if (plaquesWithRing.length === 0) return;

                const features = plaquesWithRing.map(plaque => ({
                  type: "Feature" as const,
                  geometry: {
                    type: "Polygon" as const,
                    coordinates: [plaque.ring?.location as number[][]]
                  },
                  properties: {
                    plaque: plaque.plaque,
                    pbo: plaque.pbo
                  }
                }));

                this.map.addSource('plaques-ring', {
                  type: 'geojson',
                  data: {
                    type: 'FeatureCollection',
                    features: features
                  }
                });

                this.map.addLayer({
                  id: 'plaques-ring-fill',
                  type: 'fill',
                  source: 'plaques-ring',
                  paint: {
                    'fill-color': '#00ff00',
                    'fill-opacity': 0.1
                  }
                });

                this.map.addLayer({
                  id: 'plaques-ring-border',
                  type: 'line',
                  source: 'plaques-ring',
                  paint: {
                    'line-color': '#00ff00',
                    'line-width': 2
                  }
                });
              }

              createPboTablePopup(carte: Incident): string {
                const plaqueOcc = carte.plaque_occ ?? '';
                const hasPlaqueOcc = plaqueOcc.trim() !== '';
                const plaqueOccBase = hasPlaqueOcc ? plaqueOcc.split('__')[0] : '';
                const matchingPbo = this.cartes.filter(c => 
                    c.plaque_occ && c.plaque_occ.startsWith(plaqueOccBase)
                );

                return `
                    <div style="width: 90vw; max-width: 95%; padding: 10px; max-height: 70vh; overflow-y: auto;">
                        
                        <div style="overflow-x: auto;">
                            <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
                                <thead>
                                    <tr style="background-color: #f39c12; color: white;">
                                  
                                        
                                        <th style="padding: 8px 6px; text-align: left; font-weight: 500;">PBO</th>
                                        <th style="padding: 8px 6px; text-align: left; font-weight: 500;">État Incident</th>
                                        
                                    </tr>
                                </thead>
                                <tbody>
                                    ${matchingPbo.map((pbo, index) => {
                                        let coupleur = '';
                                        const plaqueOccCoupleur = pbo.plaque_occ_coupleur ?? '';
                                        if (plaqueOccCoupleur) {
                                            const parts = plaqueOccCoupleur.split('__');
                                            if (parts.length > 1) {
                                                coupleur = parts[parts.length - 1].replace(/\D/g, '');
                                            }
                                        }
                                        
                                        return `
                                            <tr style="border-bottom: 1px solid #eee; ${index % 2 === 0 ? 'background-color: #f9f9f9;' : ''}">
                                          
                                               
                                                <td style="padding: 8px 6px;">${pbo.pbo || 'N/A'}</td>
                                                <td style="padding: 8px 6px; color: ${pbo.etat_incident === 'resolue' ? '#16a085' : '#c0392b'}">
                                                    ${pbo.etat_incident || 'N/A'}
                                                </td>
                                            
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                        
                        <div style="margin-top: 10px; font-size: 12px; color: #666; text-align: right;">
                            Total: ${matchingPbo.length} PBO trouvés
                        </div>
                    </div>
                `;
          }


          openSearchLocalitePopup(): void {
                const popupContent = `
                  <div style="font-size: 13px;">
                    <p style="margin-bottom: 8px; font-weight: bold; color: #cb4335;">Recherche de localité</p>
                    <label style="margin-top:8px; font-weight: bold;">Nom de la localité:</label>
                    <input id="localite-input" type="text" style="width: 100%; padding: 4px; margin-top: 4px;" placeholder="Ex: Ouakam"><br/><br/>
                    <button id="search-localite-btn" style="width: 100%; padding: 6px; background-color: #f39c12; color: white; border: none;">Rechercher</button>
                  </div>
                `;
          
                const popup = new mapboxgl.Popup({ closeOnClick: true })
                  .setLngLat(this.map.getCenter())
                  .setHTML(popupContent)
                  .addTo(this.map);
          
                setTimeout(() => {
                  const localiteInput = document.getElementById('localite-input') as HTMLInputElement;
                  const searchBtn = document.getElementById('search-localite-btn');
          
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
                        
                        if (!response.ok) {
                            throw new Error('Erreur lors de la recherche de la localité');
                        }
          
                        const data = await response.json();
                        
                        if (data.features.length === 0) {
                            alert(`Aucun résultat trouvé pour "${localiteName}" au Sénégal`);
                            return;
                        }
          
                        const feature = data.features[0];
                        const [lon, lat] = feature.center;
          
                        if (!this.isWithinSenegalBounds([lon, lat])) {
                            alert(`Le résultat trouvé n'est pas dans les limites du Sénégal`);
                            return;
                        }
          
                        let zoomLevel = 16;
                        if (feature.place_type.includes('region')) {
                            zoomLevel = 16;
                        } else if (feature.place_type.includes('district') || feature.place_type.includes('locality')) {
                            zoomLevel = 16;
                        } else if (feature.place_type.includes('neighborhood')) {
                            zoomLevel = 16;
                        }
          
                        this.map.flyTo({
                            center: [lon, lat],
                            zoom: zoomLevel,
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
                                    <span style="color: #666;">${feature.place_name}</span><br/>
                                  
                                </div>
                            `))
                            .addTo(this.map);
                        this.currentMarker.togglePopup();
          
                    } catch (error) {
                        console.error('Erreur:', error);
                        alert('Une erreur est survenue lors de la recherche');
                    }
                }
          
                isWithinSenegalBounds(coords: [number, number]): boolean {
                    const senegalBounds = {
                        minLon: -17.8,
                        maxLon: -11.0,
                        minLat: 12.0,
                        maxLat: 16.8
                    };
                    
                    const [lon, lat] = coords;
                    return lon >= senegalBounds.minLon && 
                           lon <= senegalBounds.maxLon && 
                           lat >= senegalBounds.minLat && 
                           lat <= senegalBounds.maxLat;
                         }

               
                         
                openSearchPlaquePopup(): void {
    const popupContent = `
      <div style="font-size: 13px;">
        <p style="margin-bottom: 8px; font-weight: bold; color: #cb4335;">Recherche par Plaque</p>
        <label style="margin-top:8px; font-weight: bold;">Plaque de l'équipement:</label>
        <input id="libelle-input" type="text" style="width: 100%; padding: 4px; margin-top: 4px;" placeholder="Ex: O_THS_A03" autocomplete="off"/>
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
            this.getplaqueEquipementSuggestions(value).subscribe({
              next: (results) => {
                suggestionsList!.innerHTML = '';
                
                if (!results || results.length === 0) {
                  const noResultsItem = document.createElement('li');
                  noResultsItem.textContent = 'Aucun résultat trouvé';
                  noResultsItem.style.padding = '8px';
                  noResultsItem.style.color = '#999';
                  suggestionsList!.appendChild(noResultsItem);
                  return;
                }

                results.forEach(equipement => {
                  if (!equipement) return;
                  
                  const item = document.createElement('li');
                  item.style.cursor = 'pointer';
                  item.style.padding = '6px 4px';
                  item.style.borderBottom = '1px solid #eee';
                  item.textContent = String(equipement.plaque || 'Plaque inconnue');
                  
                  item.addEventListener('mouseenter', () => {
                    item.style.backgroundColor = '#f5f5f5';
                  });
                  
                  item.addEventListener('mouseleave', () => {
                    item.style.backgroundColor = '';
                  });

                  item.addEventListener('click', () => {
                    popup.remove();
                    console.log('Équipement sélectionné:', equipement);

                    // Vérifier si l'équipement a un ring
                    if (equipement.ring?.location) {
                      // Calculer le centre du ring pour le zoom
                      const ringCoords = equipement.ring.location;
                      let sumLat = 0, sumLon = 0;
                      
                      ringCoords.forEach(coord => {
                        sumLon += coord[0];
                        sumLat += coord[1];
                      });
                      
                      const centerLat = sumLat / ringCoords.length;
                      const centerLon = sumLon / ringCoords.length;
                      
                      // Zoomer vers le centre du ring
                      this.zoomToPlaqueLocation(centerLat, centerLon, equipement);
                    } else {
                      // Si pas de ring, utiliser la logique de localisation existante
                      const getCoords = (eq: any) => {
                        return eq?.carte?.location || 
                              eq?.location || 
                              eq?.geometry?.coordinates;
                      };

                      const location = getCoords(equipement);
                      
                      if (location) {
                        let lat, lon;
                        
                        if (location.lat && location.lon) {
                          lat = parseFloat(location.lat);
                          lon = parseFloat(location.lon);
                        } else if (Array.isArray(location)) {
                          [lon, lat] = location.map(parseFloat);
                        } else {
                          console.error('Format de coordonnées non reconnu:', location);
                          alert('Format de coordonnées non supporté');
                          return;
                        }

                        if (!isNaN(lat) && !isNaN(lon)) {
                          this.zoomToPlaqueLocation(lat, lon, equipement);
                        } else {
                          alert('Les coordonnées sont invalides');
                        }
                      } else {
                        alert('Aucune information de localisation disponible');
                        console.error('Localisation manquante pour:', equipement);
                      }
                    }
                  });

                  suggestionsList!.appendChild(item);
                });
              },
              error: (err) => {
                console.error('Erreur lors de la recherche:', err);
                suggestionsList!.innerHTML = '';
                const errorItem = document.createElement('li');
                errorItem.textContent = 'Erreur lors de la recherche';
                errorItem.style.color = 'red';
                suggestionsList!.appendChild(errorItem);
              }
            });
          } else {
            suggestionsList!.innerHTML = '';
          }
        }, 300);
      });
    }, 0);
}


  

  

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
    this.clearMarkers();
  }
}