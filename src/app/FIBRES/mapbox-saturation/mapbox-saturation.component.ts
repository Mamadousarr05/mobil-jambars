import { HttpClient } from '@angular/common/http';
import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import * as mapboxgl from 'mapbox-gl';

@Component({
  selector: 'app-mapbox-saturation',
  templateUrl: './mapbox-saturation.component.html',
  styleUrls: ['./mapbox-saturation.component.scss'],
})
export class MapboxSaturationComponent  implements OnInit, AfterViewInit, OnDestroy {

 map!: mapboxgl.Map;
  regionsData: any;
  loading = true;
  activeTab = 'touteslesclients';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    (mapboxgl as any).accessToken =
      'pk.eyJ1IjoibWNpc3MiLCJhIjoiY2w5ZnR4ZjVvMGp6dTNucnFwaW51dW1veSJ9.QKLe5EHtREISWKRHYd6zIw';
  }

  setActiveTab(tabId: string) {
    this.activeTab = tabId;
  }

  ngAfterViewInit(): void {
    this.map = new mapboxgl.Map({
      container: 'map',
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [-14.4524, 14.4974],
      zoom: 6,
    });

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

}
