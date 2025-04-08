import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import * as mapboxgl from 'mapbox-gl';
import { HttpClient } from '@angular/common/http';
import { Carte } from '../models/carte';
import { StatistiquedashboardService } from '../services/statistiquedashboard.service';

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

  constructor(private http: HttpClient, private carteService: StatistiquedashboardService) { }

  ngOnInit(): void {
    (mapboxgl as any).accessToken =
      'pk.eyJ1IjoibWNpc3MiLCJhIjoiY2w5ZnR4ZjVvMGp6dTNucnFwaW51dW1veSJ9.QKLe5EHtREISWKRHYd6zIw';
    this.setActiveTab('touteslesplaques');
  }

  setActiveTab(activeTab: string) {
    this.activeTab = activeTab;
  
    if (this.activeTab === 'touteslesplaques') {
      // Récupérer toutes les plaques sans filtre
      this.getAllcartes();
    } else {
      let orderType = '';
  
      if (this.activeTab === 'densification') orderType = 'FTTH_DENSIFICATION_PLAQUES';
      if (this.activeTab === 'deploiement') orderType = 'FTTH_DÉPLOIEMENT_PLAQUES';
      if (this.activeTab === 'extension') orderType = 'FTTH_EXTENSIONS_PLAQUES';
  
      if (orderType) this.getCartesByOrderType(orderType);
    }
  }

  ngAfterViewInit(): void {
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
    });

    this.map.on('error', (error: any) => {
      console.error('Error on the map:', error);
    });
  }

  fetchRegionsData(): void {
    this.http.get('assets/regions_senegal.json').subscribe(
      (data: any) => {
        this.regionsData = data;
        this.initializeMap();
        this.loading = false;
      },
      (error) => {
        console.error('Erreur lors du chargement du fichier JSON des régions:', error);
        this.loading = false;
      }
    );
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
      this.addRegionsBorders(this.regionsData);
      this.addSenegalBorder(this.regionsData);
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

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }

  getAllcartes(): void {
    this.carteService.getAllCartes().subscribe(
      (res: any) => {
        this.cartes = res;
        console.log('Cartes:', this.cartes);
        this.clearMarkers();
        this.addMarkersToMap(this.cartes);
      },
      (error) => {
        console.error('Erreur lors de la récupération des statistiques ', error);
        this.loading = false;
      }
    );
  }

  getCartesByOrderType(ordertype: string): void {
    this.carteService.getCartesByOrderType(ordertype).subscribe(
      (res: any) => {
        this.cartes = res;
        this.clearMarkers();
        this.addMarkersToMap(this.cartes);
      },
      (error) => {
        console.error(`Erreur lors de la récupération des cartes pour ${ordertype}`, error);
      }
    );
  }

  addMarkersToMap(cartes: Carte[]): void {
    cartes.forEach((carte) => {
      if (carte.location && carte.location.lon !== undefined && carte.location.lat !== undefined) {
        const el = document.createElement('div');
        el.className = 'marker';
  
        let markerColor = 'red';
        if (carte.ordertype === 'FTTH_DENSIFICATION_PLAQUES') {
          markerColor = 'yellow';
        } else if (carte.ordertype === 'FTTH_DÉPLOIEMENT_PLAQUES') {
          markerColor = 'green';
        } else if (carte.ordertype === 'FTTH_EXTENSIONS_PLAQUES') {
          markerColor = 'orange';
        }
  
        
        const mapboxMarkerIcon = new mapboxgl.Marker({ color: markerColor })
          .setLngLat([carte.location.lon, carte.location.lat])
          .addTo(this.map);
  

        const popupContent = `
          <div>
            <h3>Informations sur l'équipement</h3>
            <p><strong>Code Équipement:</strong> ${carte.codeequipement}</p>
            <p><strong>Type d'équipement:</strong> ${carte.typedéquipement}</p>
            <p><strong>Plaque:</strong> ${carte.plaque}</p>
          </div>
        `;
  
  
        const popup = new mapboxgl.Popup({ offset: 25 })
          .setHTML(popupContent); 
  
        mapboxMarkerIcon.setPopup(popup);
  
        this.markers.push(mapboxMarkerIcon);
      }
    });
  }
  
  

  clearMarkers(): void {
    this.markers.forEach((marker) => marker.remove());
    this.markers = [];
  }
}
