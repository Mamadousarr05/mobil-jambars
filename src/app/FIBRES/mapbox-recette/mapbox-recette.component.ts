import { HttpClient } from '@angular/common/http';
import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import * as mapboxgl from 'mapbox-gl';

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
  
  constructor(private http: HttpClient) {}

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
        'fill-opacity': 0.4,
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
        }else {
        this.clearMarkers();
        this.addRegionsToMap();
      }
    }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }
}