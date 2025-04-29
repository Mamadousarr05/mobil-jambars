import { HttpClient } from '@angular/common/http';
import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import * as mapboxgl from 'mapbox-gl';
import { StatistiquedashboardService } from '../services/statistiquedashboard.service';
import { EQLByRegion } from '../models/EqlRegion';
import { EQLByDepartement } from '../models/EqlDepartement';

@Component({
  selector: 'app-mapbox-occupation',
  templateUrl: './mapbox-occupation.component.html',
  styleUrls: ['./mapbox-occupation.component.scss'],
})
export class MapboxOccupationComponent implements OnInit, AfterViewInit, OnDestroy {
  map!: mapboxgl.Map;
  regionsData: any;
  departementsData: any;
  kpis: EQLByRegion[] = [];
  kpiDepartements: EQLByDepartement[] = [];
  loading = true;
  activeTab = 'region';
  latitude: number | null = null;
  longitude: number | null = null;
  mapLoaded = false;
  examplePopup: mapboxgl.Popup | null = null;

  constructor(private http: HttpClient, private statistiqueEql: StatistiquedashboardService) {}

  ngOnInit(): void {
    (mapboxgl as any).accessToken = 'pk.eyJ1IjoibWNpc3MiLCJhIjoiY2w5ZnR4ZjVvMGp6dTNucnFwaW51dW1veSJ9.QKLe5EHtREISWKRHYd6zIw';
    this.getEQLS();
    this.getOccupationDepartements();
  }

  setActiveTab(activeTab: string) {
    this.activeTab = activeTab;
    this.clearMapLayers();

    if (activeTab === 'region') {
      this.displayRegions();
    } else if (activeTab === 'departement') {
      this.displayDepartements();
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
  
    this.addMapControls();
  
    this.map.on('load', () => {
      this.map.resize();
      this.mapLoaded = true;
      this.setupPopupCloseBehavior();
      this.showExamplePopup();
 
      this.displayRegions();
    });
  
    this.map.on('error', (error: any) => {
      console.error('Error on the map:', error);
    });
  }

  showExamplePopup(): void {
    console.log('Tentative d\'affichage du popup exemple');
    
    const defaultCenter = this.map.getCenter();
    
    const popupContent = document.createElement('div');
    popupContent.className = 'popup-content';
    popupContent.innerHTML = `
      <h4 style="color: #cf1804;">Statistique Détaillé des taux d'occupation sur les régions</h4>
      <p>Veuillez Cliquez sur une région pour voir ses statistiques</p>
    `;
  
    this.examplePopup = new mapboxgl.Popup({
      closeButton: false,
      className: 'example-popup',
      maxWidth: '300px'
    })
      .setLngLat(defaultCenter)
      .setDOMContent(popupContent)
      .addTo(this.map);
  
    console.log('Popup créé aux coordonnées:', defaultCenter);
  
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
            console.log('Popup supprimé');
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
    this.map.addControl(new mapboxgl.ScaleControl({ maxWidth: 80, unit: 'metric' }), 'bottom-left');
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

  getEQLS(): void {
    this.statistiqueEql.getAllEqlByRegion().subscribe(
      (res: any) => {
        this.kpis = res;
        console.log('Régions data:', this.kpis);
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
              brin_occupe: stat?.brin_occupe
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
          const Eqltotal = feature.properties.total_eql ?? 'En Cours de deploiement';
          const EqlOccupe = feature.properties.brin_occupe ?? 'En Cours de deploiement';
          const taux = feature.properties.taux?.toFixed(2) ?? '0';
          
          const popup = new mapboxgl.Popup({
            className: 'custom-popup',
            closeButton: true,
            closeOnClick: false
          })
            .setLngLat(e.lngLat)
            .setHTML(
              `<div class="popup-content">
                <h3 style="color: #cf1804;">${regionName}</h3>
                <div class="popup-row">
                  <span class="popup-label">Taux de pénétration:</span>
                  <span class="popup-value">${taux}%</span>
                </div>
                <div class="popup-row">
                  <span class="popup-label">Nombre d'EQL total:</span>
                  <span class="popup-value">${Eqltotal}</span>
                </div>
                <div class="popup-row">
                  <span class="popup-label">Nombre d'EQL occupées:</span>
                  <span class="popup-value">${EqlOccupe}</span>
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
              brin_occupe: stat?.brin_occupe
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
          const Eqltotal = feature.properties.total_eql ?? 'En Cours';
          const EqlOccupe = feature.properties.brin_occupe ?? 'En Cours';
          const taux = feature.properties.taux?.toFixed(2) ?? '0';
          
          const popup = new mapboxgl.Popup({
            className: 'custom-popup',
            closeButton: true,
            closeOnClick: false
          })
            .setLngLat(e.lngLat)
            .setHTML(
              `<div class="popup-content">
                <h3 style="color: #cf1804;">${name}</h3>
                <div class="popup-row">
                  <span class="popup-label">Taux de pénétration:</span>
                  <span class="popup-value">${taux}%</span>
                </div>
                <div class="popup-row">
                  <span class="popup-label">Nombre d'EQL total:</span>
                  <span class="popup-value">${Eqltotal}</span>
                </div>
                <div class="popup-row">
                  <span class="popup-label">Nombre d'EQL occupées:</span>
                  <span class="popup-value">${EqlOccupe}</span>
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

  clearMapLayers(): void {
    if (!this.map || !this.map.getStyle()) return;

    const layers = this.map.getStyle().layers;
    if (!layers) return;

    for (let layer of layers) {
      if (layer.id.includes('region') || layer.id.includes('departement')) {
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
      .replace(/[\s\-]/g, '');
  }

  setupPopupCloseBehavior(): void {
    this.map.on('click', (e) => {
      // Vérifie si le clic est sur un élément de la carte qui ne devrait pas fermer le popup
      const target = e.originalEvent.target as HTMLElement;
      const isPopupContent = target.closest('.mapboxgl-popup-content');
      const isCloseButton = target.closest('.mapboxgl-popup-close-button');
      
      if (!isPopupContent && !isCloseButton) {
        // Ferme tous les popups
        document.querySelectorAll('.mapboxgl-popup').forEach(popup => {
          (popup as HTMLElement).classList.remove('visible');
          setTimeout(() => {
            popup.remove();
          }, 300);
        });
      }
    });
  }
}