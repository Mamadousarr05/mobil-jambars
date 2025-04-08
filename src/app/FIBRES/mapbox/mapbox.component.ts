import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import * as mapboxgl from 'mapbox-gl';
import { HttpClient } from '@angular/common/http';
import { Carte } from '../models/carte';
import { StatistiquedashboardService } from '../services/statistiquedashboard.service';
import { forkJoin } from 'rxjs';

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

  constructor(
    private http: HttpClient, 
    private carteService: StatistiquedashboardService
  ) {}

  ngOnInit(): void {
    (mapboxgl as any).accessToken = 'pk.eyJ1IjoibWNpc3MiLCJhIjoiY2w5ZnR4ZjVvMGp6dTNucnFwaW51dW1veSJ9.QKLe5EHtREISWKRHYd6zIw';
    this.setActiveTab('touteslesplaques');
  }

  setActiveTab(activeTab: string) {
    this.activeTab = activeTab;
  
    if (this.activeTab === 'touteslesplaques') {
      this.getAllPlaquesCombined();
    } else {
      let orderType = '';
      if (this.activeTab === 'densification') orderType = 'FTTH_DENSIFICATION_PLAQUES';
      if (this.activeTab === 'deploiement') orderType = 'FTTH_DÉPLOIEMENT_PLAQUES';
      if (this.activeTab === 'extension') orderType = 'FTTH_EXTENSIONS_PLAQUES';
  
      if (orderType) this.getCartesByOrderType(orderType);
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
    this.setupMapEvents();
  }

  addMapControls(): void {
    this.map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right');
    this.map.addControl(
      new mapboxgl.GeolocateControl({
        positionOptions: { enableHighAccuracy: true },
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
  }

  setupMapEvents(): void {
    this.map.on('load', () => {
      // Force resize and data loading with multiple checks
      setTimeout(() => {
        this.map.resize();
        if (this.regionsData) {
          this.fetchRegionsData();
        } else {
          setTimeout(() => {
            if (this.regionsData) {
              this.fetchRegionsData();
            }
          }, 500);
        }
      }, 200);
      
      // Additional resize after a delay
      setTimeout(() => this.map.resize(), 1000);
    });

    this.map.on('error', (error: any) => {
      console.error('Map error:', error);
    });
  }

  fetchRegionsData(): void {
    this.http.get('assets/regions_senegal.json').subscribe(
      (data: any) => {
        this.regionsData = data;
        this.addRegionsBorders();
        this.addSenegalBorder();
        this.loading = false;
      },
      (error) => {
        console.error('Error loading regions data:', error);
        this.loading = false;
      }
    );
  }

  addRegionsBorders(): void {
    this.map.addSource('regions-borders', {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: this.regionsData.map((region: any) => ({
          type: 'Feature',
          geometry: { type: 'Polygon', coordinates: region.ring },
          properties: { name: region.region },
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

  addSenegalBorder(): void {
    const senegalBorder = this.regionsData.find((region: any) => region.region === 'Senegal');

    if (senegalBorder?.ring) {
      this.map.addSource('senegal-border', {
        type: 'geojson',
        data: {
          type: 'Feature',
          geometry: { type: 'Polygon', coordinates: senegalBorder.ring },
          properties: { name: 'Sénégal' },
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
  }

  getAllPlaquesCombined(): void {
    this.loading = true;
    
    forkJoin([
      this.carteService.getCartesByOrderType('FTTH_DENSIFICATION_PLAQUES'),
      this.carteService.getCartesByOrderType('FTTH_DÉPLOIEMENT_PLAQUES'),
      this.carteService.getCartesByOrderType('FTTH_EXTENSIONS_PLAQUES')
    ]).subscribe(
      ([densification, deploiement, extension]) => {
        this.cartes = [
          ...(Array.isArray(densification) ? densification : []),
          ...(Array.isArray(deploiement) ? deploiement : []),
          ...(Array.isArray(extension) ? extension : [])
        ];
        this.clearMarkers();
        this.addMarkersToMap(this.cartes);
        this.loading = false;
      },
      (error) => {
        console.error('Error fetching plaques:', error);
        this.loading = false;
      }
    );
  }

  getCartesByOrderType(ordertype: string): void {
    this.loading = true;
    this.carteService.getCartesByOrderType(ordertype).subscribe(
      (res: any) => {
        this.cartes = res;
        this.clearMarkers();
        this.addMarkersToMap(this.cartes);
        this.loading = false;
      },
      (error) => {
        console.error(`Error fetching ${ordertype}:`, error);
        this.loading = false;
      }
    );
  }

  addMarkersToMap(cartes: Carte[]): void {
    if (!this.map) return;

    cartes.forEach((carte) => {
      if (carte.location?.lon !== undefined && carte.location?.lat !== undefined) {
        const color = this.getColorForOrderType((carte.ordertype || '').toString());
        const popupContent = this.createPopupContent(carte);

        const marker = new mapboxgl.Marker({ color })
          .setLngLat([carte.location.lon, carte.location.lat])
          .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(popupContent))
          .addTo(this.map);

        this.markers.push(marker);
      }
    });
  }

  getColorForOrderType(orderType: string): string {
    switch(orderType) {
      case 'FTTH_DENSIFICATION_PLAQUES': return '#e74c3c'; 
      case 'FTTH_DÉPLOIEMENT_PLAQUES': return '#1abc9c';  
      case 'FTTH_EXTENSIONS_PLAQUES': return '#f39c12';   
      default: return '#FF0000';                          
    }
  }

  createPopupContent(carte: Carte): string {
    return `
      <div>
        <p><strong>Plaque:</strong> ${carte.plaque}</p>
        <p><strong>Type:</strong> ${carte.ordertype}</p>
        <p><strong>Code:</strong> ${carte.codeequipement}</p>
        <p><strong>Équipement:</strong> ${carte.typedéquipement}</p>
      </div>
    `;
  }

  clearMarkers(): void {
    this.markers.forEach(marker => marker.remove());
    this.markers = [];
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }
}