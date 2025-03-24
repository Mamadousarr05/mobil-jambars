import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import * as mapboxgl from 'mapbox-gl';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-mapbox',
  templateUrl: './mapbox.component.html',
  styleUrls: ['./mapbox.component.scss'],
})
export class MapboxComponent implements OnInit, AfterViewInit, OnDestroy {
  map!: mapboxgl.Map;
  regionsData: any;
  loading = true;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    (mapboxgl as any).accessToken = 'pk.eyJ1IjoibWNpc3MiLCJhIjoiY2w5ZnR4ZjVvMGp6dTNucnFwaW51dW1veSJ9.QKLe5EHtREISWKRHYd6zIw';
  }

  activeTab = 'touteslesplaques';

  setActiveTab(tabId: string) {
    this.activeTab = tabId;
  }

  ngAfterViewInit(): void {
    this.map = new mapboxgl.Map({
      container: 'map',
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [-14.4524, 14.4974],
      zoom: 6
    });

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
      console.warn("Les données des régions ne sont pas encore chargées.");
      return;
    }

    if (this.map) {
      this.map.remove();
    }

    this.map = new mapboxgl.Map({
      container: 'map',
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [-14.4524, 14.4974],
      zoom: 6
    });

    this.map.on('load', () => {
      this.addRegionsToMap(this.regionsData);
    });

    this.map.on('error', (error: any) => {
      console.error('Error on the map:', error);
    });
  }

  addRegionsToMap(regions: any): void {
    regions.forEach((region: any) => {
      if (!region.region || !region.ring) {
        console.warn(`Données invalides pour la région ${region.region}`);
        return;
      }

      const layerId = region.region;
      const layerBorderId = `${region.region}-border`;
      const labelLayerId = `${region.region}-label`;

      let geometryType: 'Polygon' | 'MultiPolygon' = 'Polygon';
      let coordinates = region.ring;

      if (Array.isArray(region.ring[0][0][0])) {
        geometryType = 'MultiPolygon';
        coordinates = region.ring;
      }

      try {
        this.map.addSource(layerId, {
          type: 'geojson',
          data: {
            type: 'Feature',
            geometry: {
              type: geometryType,
              coordinates: coordinates
            },
            properties: {
              name: region.region
            }
          }
        });

        this.map.addLayer({
          id: layerId,
          type: 'fill',
          source: layerId,
          layout: {},
          paint: {
            'fill-color': '#FFA500',
            'fill-opacity': 0.7
          }
        });

        this.map.addLayer({
          id: layerBorderId,
          type: 'line',
          source: layerId,
          layout: {},
          paint: {
            'line-color': '#000',
            'line-width': 2
          }
        });

        this.map.addLayer({
          id: labelLayerId,
          type: 'symbol',
          source: layerId,
          layout: {
            'text-field': ['get', 'name'],
            'text-size': 12,
            'text-offset': [0, 1],
            'text-anchor': 'top'
          },
          paint: {
            'text-color': '#000000'
          }
        });
      } catch (error) {
        console.error(`Erreur lors de l'ajout de la couche ${layerId}: `, error);
      }
    });
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }
}
