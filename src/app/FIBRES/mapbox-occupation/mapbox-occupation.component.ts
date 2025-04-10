import { HttpClient } from '@angular/common/http';
import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import * as mapboxgl from 'mapbox-gl';
import { StatistiquedashboardService } from '../services/statistiquedashboard.service';
import { EQLByRegion } from '../models/EqlRegion';

@Component({
  selector: 'app-mapbox-occupation',
  templateUrl: './mapbox-occupation.component.html',
  styleUrls: ['./mapbox-occupation.component.scss'],
})
export class MapboxOccupationComponent implements OnInit, AfterViewInit, OnDestroy {
  map!: mapboxgl.Map;
  regionsData: any;
  kpis: EQLByRegion[] = [];
  loading = true;
  activeTab = 'region';

  constructor(private http: HttpClient, private statistiqueEql: StatistiquedashboardService) {}

  ngOnInit(): void {
    (mapboxgl as any).accessToken =
      'pk.eyJ1IjoibWNpc3MiLCJhIjoiY2w5ZnR4ZjVvMGp6dTNucnFwaW51dW1veSJ9.QKLe5EHtREISWKRHYd6zIw';
    this.getEQLS();
    this.initializeMap(); // Assurez-vous que la carte est initialisée
  }

  setActiveTab(activeTab: string) {
    this.activeTab = activeTab;
  }

  ngAfterViewInit(): void {
    this.map = new mapboxgl.Map({
      container: 'map',
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [-14.4524, 14.4974],
      zoom: 6,
    });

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

    this.map.on('load', () => {
      // Force resize and data loading with multiple checks
      setTimeout(() => {
        this.map.resize();
        if (this.kpis.length) {
          this.fetchRegionsData();
        } else {
          setTimeout(() => {
            if (this.kpis.length) {
              this.fetchRegionsData();
            }
          }, 500);
        }
      }, 200);
      
      // Additional resize after a delay
      setTimeout(() => this.map.resize(), 1000);
    });

    this.map.on('error', (error: any) => {
      console.error('Error on the map:', error);
    });
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }

  getEQLS(): void {
    this.statistiqueEql.getAllEqlByRegion().subscribe(
      (res: any) => {
        this.kpis = res;
        console.log(this.kpis);
        if (this.map?.loaded()) {
          this.fetchRegionsData();
        }
      },
      (error) => {
        console.error('Erreur lors de la récupération des statistiques ', error);
        this.loading = false;
      }
    );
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

  initializeMap(): void {
    if (!this.regionsData || !this.kpis.length) return;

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
      const sourceId = region.region;

      try {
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
            'fill-opacity': 1,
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
          const taux = feature.properties.taux?.toFixed(2) ?? '0';
          console.log(feature.properties);
          new mapboxgl.Popup()
            .setLngLat(e.lngLat)
            .setHTML(`
              <strong>${regionName}</strong>
              <br/>
              <br/>
              <strong>Taux de pénétration </strong>: ${taux}%
              <br/>
              <br/>
              <strong>Nombre d'EQL total</strong>  : ${feature.properties.total_eql}
              <br/>
              <br/>
              <strong>Nombre d'EQL occupées</strong>  : ${feature.properties.brin_occupe}
            `)
            .addTo(this.map);
        });

        this.map.on('mouseenter', sourceId, () => {
          this.map.getCanvas().style.cursor = 'pointer';
        });

        this.map.on('mouseleave', sourceId, () => {
          this.map.getCanvas().style.cursor = '';
        });

      } catch (error) {
        console.error(`Erreur lors de l'ajout de la couche ${region.region}: `, error);
      }
    });
  }
}
