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
        const color = '#c0392b';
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
        <p><strong>Fournisseur :</strong> ${carte.fournisseur || 'N/A'}</p>
        <p><strong>État :</strong> ${carte.etat_ligne || 'N/A'}</p>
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

  

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
    this.clearMarkers();
  }
}