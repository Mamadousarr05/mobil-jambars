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
    searchLibelleButton.title = 'Recherche par libelle d\'équipement ou par ND';
    searchLibelleButton.onclick = () => this.openSearchLibellePopup();

    const searchLibelleContainer = document.createElement('div');
      searchLibelleContainer.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
      searchLibelleContainer.appendChild(searchLibelleButton);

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

            this.markers.push(marker);
          }
        });
      }

      createPopupContent(carte: Incident): string {
        return `
          <div style="width: 350px">
            <p><strong style="color: #cf1804;">Numéro ND :</strong> ${carte.nd_ || 'N/A'}</p>
            <p><strong>PBO :</strong> ${carte.pbo || 'N/A'}</p>
            <p><strong>Cause :</strong> ${carte.cause_incident || 'N/A'}</p>
            <p><strong>État Incident :</strong> ${carte.etat_incident || 'N/A'}</p>
            <p><strong>Fournisseur :</strong> ${carte.fournisseur || 'N/A'}</p>
            <p><strong>État Ligne :</strong> ${carte.etat_ligne || 'N/A'}</p>
            <p><strong>Date :</strong> ${carte.date_heure_alarme || 'N/A'}</p>
          </div>
        `;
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

       openSearchLibellePopup(): void {
        const popupContent = `
          <div style="font-size: 13px;">
            <p style="margin-bottom: 8px; font-weight: bold; color: #cb4335;">Recherche par PBO ou par ND</p>
            <label style="margin-top:8px; font-weight: bold;">PBO :</label>
            <input id="libelle-input" type="text" style="width: 100%; padding: 4px; margin-top: 4px;" placeholder="Ex: CP314-315A"><br/><br/>

            <label style="margin-top:8px; font-weight: bold;">Numéro ND:</label>
            <input id="nd-input" type="text" style="width: 100%; padding: 4px; margin-top: 4px;" placeholder="Ex: 338978897"><br/><br/>
            <button id="search-libelle-btn" style="width: 100%; padding: 6px; background-color: #f39c12; color: white; border: none;">Rechercher</button>
          </div>
        `;

        const popup = new mapboxgl.Popup({ closeOnClick: true })
          .setLngLat(this.map.getCenter())
          .setHTML(popupContent)
          .addTo(this.map);

        setTimeout(() => {
          const libelleInput = document.getElementById('libelle-input') as HTMLInputElement;
          const ndInput = document.getElementById('nd-input') as HTMLInputElement;
          const searchBtn = document.getElementById('search-libelle-btn');

          const performSearch = () => {
            const libelleValue = libelleInput.value.trim();
            const ndValue = ndInput.value.trim();

            if (libelleValue) {
              this.searchAndZoomToLibelle(libelleValue);
              popup.remove();
            } else if (ndValue) {
              this.searchAndZoomToND(ndValue);
              popup.remove();
            } else {
              alert('Veuillez saisir un libellé d\'équipement ou un numéro ND.');
            }
          };

          if (searchBtn) {
            searchBtn.addEventListener('click', performSearch);
          }

          if (libelleInput) {
            libelleInput.addEventListener('keypress', (e) => {
              if (e.key === 'Enter') {
                performSearch();
              }
            });
          }

          if (ndInput) {
            ndInput.addEventListener('keypress', (e) => {
              if (e.key === 'Enter') {
                performSearch();
              }
            });
          }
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


        getlibelleEquipement(PBO: string): void {
        this.carteService.getSearchPboIncident(PBO).subscribe(
          (res: any) => {
            
            
            if (!res) {
              alert('Aucune réponse du serveur');
              return;
            }
            const equipements = Array.isArray(res) ? res : [res];
            
            if (equipements.length === 0) {
              alert('Aucun équipement trouvé pour ce PBO');
              return;
            }

            const equipement = equipements[0];
            console.log('Équipement trouvé:', equipement);

            const location = equipement?.carte?.location || 
                            equipement?.location || 
                            equipement?.geometry?.coordinates;

            if (!location) {
              console.error('Structure de localisation introuvable', equipement);
              alert('Structure des données inattendue');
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
              console.error('Format de coordonnées non reconnu', location);
              alert('Format de coordonnées non supporté');
              return;
            }

            if (isNaN(lat) || isNaN(lon)) {
              console.error('Coordonnées invalides', {lat, lon});
              alert('Coordonnées géographiques invalides');
              return;
            }

            this.zoomToEquipementLocation(lat, lon, equipement);
          },
          (error: any) => {
            console.error('Erreur API:', error);
            alert('Erreur lors de la communication avec le serveur');
            this.loading = false;
          }
        );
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

        this.map.flyTo({
          center: [lon, lat],
          zoom: 18,
          essential: true
        });
      }



  

  

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
    this.clearMarkers();
  }
}