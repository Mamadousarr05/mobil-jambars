import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import * as mapboxgl from 'mapbox-gl';
import { HttpClient } from '@angular/common/http';
import { NurRegion, Region, RegionDetails } from '../models/nur_regions';
import { NurRegionsService } from '../nurServices/nur-regions-service';


@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss']
})
export class MapComponent implements OnInit, AfterViewInit, OnDestroy {
  map!: mapboxgl.Map;
  regionsData: any;
  nurData: NurRegion | undefined;
  activeFilter: 'all' | 'nur2g' | 'nur3g' | 'nur4g' | 'nur5g' = 'all';
  loading = true;

  constructor(private http: HttpClient, private nurRegionsService: NurRegionsService) {}

  ngOnInit(): void {
    (mapboxgl as any).accessToken = 'pk.eyJ1IjoibWNpc3MiLCJhIjoiY2w5ZnR4ZjVvMGp6dTNucnFwaW51dW1veSJ9.QKLe5EHtREISWKRHYd6zIw';
  }

  ngAfterViewInit(): void {
    this.map = new mapboxgl.Map({
      container: 'map',
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [-14.4524, 14.4974],
      zoom: 6
    });

    this.map.on('load', () => {
      this.fetchRegionsAndNURData();
    });

    this.map.on('error', (error: any) => {
      console.error('Error on the map:', error);
    });
  }

  private interpolateColor(color1: number[], color2: number[], factor: number): string {
    const result = color1.map((color, index) => {
      return Math.round(color + factor * (color2[index] - color1[index]));
    });
    return `rgb(${result[0]}, ${result[1]}, ${result[2]})`;
  }

  getColor(nurValue: number, isTotal: boolean = false): string {
    const startColor = [255, 200, 100]; // RGB for Orange
    const endColor = [255, 0, 0];     // RGB for Red
  
    // Normalize nurValue if it's for total percentage (0 to 100% range)
    const normalizedValue = isTotal ? Math.max(0, Math.min(1, nurValue / 100)) : Math.max(0, Math.min(1, nurValue));
  
    // Interpolate color between startColor and endColor
    const interpolatedColor = this.interpolateColor(startColor, endColor, normalizedValue);
    
    return interpolatedColor;
  }
  
  
  fetchRegionsAndNURData(): void {
    this.http.get('assets/regions_senegal.json').subscribe(
      (data: any) => {
        this.regionsData = data;

        const todayDate = new Date().toISOString().split('T')[0];
        this.nurRegionsService.getDailyData(todayDate).subscribe(
          (nurData: any) => {
            this.nurData = nurData;

            if (this.nurData && this.nurData.hourly && this.nurData.hourly.regions && this.regionsData) {
              this.initializeMap();
            } else {
              console.warn('Les données NUR ou regions sont indéfinies ou vides.');
            }
            this.loading = false;
          },
          (error) => {
            console.error('Erreur lors du chargement des données NUR depuis le service:', error);
            this.loading = false;
          }
        );
      },
      (error) => {
        console.error('Erreur lors du chargement du fichier JSON des régions:', error);
        this.loading = false;
      }
    );
  }

  initializeMap(): void {
    if (!this.nurData || !this.nurData.hourly || !this.nurData.hourly.regions || !this.regionsData) {
      console.warn("La carte n'est pas prête à être initialisée car les données sont encore en cours de chargement.");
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
      this.addRegionsToMap(this.regionsData, this.nurData!);
      this.updateMapVisibility();
    });

    this.map.on('error', (error: any) => {
      console.error('Error on the map:', error);
    });
  }

  addRegionsToMap(regions: any, nurData: NurRegion): void {
    if (!nurData || !nurData.hourly || !nurData.hourly.regions || nurData.hourly.regions.length === 0) {
      console.warn('Les données NUR ou regions sont indéfinies ou vides.');
      return;
    }

    nurData.hourly.regions.forEach((region: Region) => {
      if (!region.region || !region.region.name) {
        console.warn(`La région ne possède pas de données valides.`);
        return;
      }

      const layerId = region.region.name;
      const layerBorderId = `${region.region.name}-border`;
      const labelLayerId = `${region.region.name}-label`;

      const regionData = regions.find((r: any) => 
        r.region && r.region.toLowerCase() === region.region.name.toLowerCase()
      );
      
      if (!regionData || !regionData.ring) {
        console.warn(`Aucune donnée de coordonnées trouvée pour la région ${region.region.name}`);
        return;
      }

      let geometryType: 'Polygon' | 'MultiPolygon' = 'Polygon';
      let coordinates = regionData.ring;

      if (Array.isArray(regionData.ring[0][0][0])) {
        geometryType = 'MultiPolygon';
        coordinates = regionData.ring;
      }

      let nurValue: number;
      switch (this.activeFilter) {
        case 'nur2g':
          nurValue = region.nur2g;
          break;
        case 'nur3g':
          nurValue = region.nur3g;
          break;
        case 'nur4g':
          nurValue = region.nur4g;
          break;
        case 'nur5g':
          nurValue = region.nur5g;
          break;
        case 'all':
        default:
          nurValue = (region.nur2g + region.nur3g + region.nur4g + region.nur5g) / 4;
          break;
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
              name: region.region.name,
              nur2g: region.nur2g,
              nur3g: region.nur3g,
              nur4g: region.nur4g,
              nur5g: region.nur5g
            }
          }
        });

        this.map.addLayer({
          id: layerId,
          type: 'fill',
          source: layerId,
          layout: {},
          paint: {
            'fill-color': this.getColor(nurValue),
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

        this.addPopupForRegion(region.region.name);

      } catch (error) {
        console.error(`Erreur lors de l'ajout de la couche ${layerId}: `, error);
      }
    });
  }
  addPopupForRegion(regionName: string): void {
    this.map.on('click', regionName, (e: any) => {
      // Get all the NUR values for the selected region
      const nurValues = [
        this.getNURValueForRegion(this.nurData!, e.features[0].properties.name, 'nur2g'),
        this.getNURValueForRegion(this.nurData!, e.features[0].properties.name, 'nur3g'),
        this.getNURValueForRegion(this.nurData!, e.features[0].properties.name, 'nur4g'),
        this.getNURValueForRegion(this.nurData!, e.features[0].properties.name, 'nur5g')
      ];

      // Calculate the total NUR across all regions
      const totalNURAllRegions = this.nurData!.hourly.regions.reduce((sum, region) => {
        return sum + 
          this.getNURValueForRegion(this.nurData!, region.region.name, 'nur2g') +
          this.getNURValueForRegion(this.nurData!, region.region.name, 'nur3g') +
          this.getNURValueForRegion(this.nurData!, region.region.name, 'nur4g') +
          this.getNURValueForRegion(this.nurData!, region.region.name, 'nur5g');
      }, 0);

      // Calculate the total NUR for the selected region
      const totalNURSelectedRegion = nurValues.reduce((sum, value) => sum + value, 0);

      // Calculate the average NUR as a percentage and format to 1 decimal place
      const averageNURPercentage = ((totalNURSelectedRegion / totalNURAllRegions) * 100).toFixed(1);

      let popupContent = `<h3>${e.features[0].properties.name}</h3>`;

      switch (this.activeFilter) {
        case 'nur2g':
          popupContent += `<p>NUR 2G: ${nurValues[0].toFixed(1)}</p>`;
          break;
        case 'nur3g':
          popupContent += `<p>NUR 3G: ${nurValues[1].toFixed(1)}</p>`;
          break;
        case 'nur4g':
          popupContent += `<p>NUR 4G: ${nurValues[2].toFixed(1)}</p>`;
          break;
        case 'nur5g':
          popupContent += `<p>NUR 5G: ${nurValues[3].toFixed(1)}</p>`;
          break;
        case 'all':
        default:
          popupContent += `
            <p>NUR 2G: ${nurValues[0].toFixed(1)}</p>
            <p>NUR 3G: ${nurValues[1].toFixed(1)}</p>
            <p>NUR 4G: ${nurValues[2].toFixed(1)}</p>
            <p>NUR 5G: ${nurValues[3].toFixed(1)}</p>
            <p>Total: ${totalNURSelectedRegion.toFixed(1)}</p>
            <p>Moyenne: ${averageNURPercentage}%</p>
          `;
          break;
      }

      new mapboxgl.Popup()
        .setLngLat(e.lngLat)
        .setHTML(popupContent)
        .addTo(this.map);
    });
  }

  getNURValueForRegion(nurData: NurRegion, regionName: string, nurType: 'nur2g' | 'nur3g' | 'nur4g' | 'nur5g'): number {
    if (!nurData || !nurData.hourly || !nurData.hourly.regions) {
      return 0;
    }

    const nurRegion = nurData.hourly.regions.find(
      (region) => region.region.name.toLowerCase() === regionName.toLowerCase()
    );
    return nurRegion && nurRegion[nurType] !== undefined ? nurRegion[nurType] : 0;
  }

  setActiveFilter(filter: 'all' | 'nur2g' | 'nur3g' | 'nur4g' | 'nur5g'): void {
    this.activeFilter = filter;
    if (this.map && this.nurData) {
      // Réinitialiser la carte avec le nouveau filtre
      this.initializeMap();
    }
  }

  updateMapVisibility(): void {
    if (!this.nurData || !this.nurData.hourly || !this.nurData.hourly.regions) {
      return;
    }

    this.nurData.hourly.regions.forEach((region: Region) => {
      const layerId = region.region.name;
      const layerBorderId = `${region.region.name}-border`;
      const labelLayerId = `${region.region.name}-label`;

      let nurValue = 0;
      switch (this.activeFilter) {
        case 'nur2g':
          nurValue = region.nur2g;
          break;
        case 'nur3g':
          nurValue = region.nur3g;
          break;
        case 'nur4g':
          nurValue = region.nur4g;
          break;
        case 'nur5g':
          nurValue = region.nur5g;
          break;
        case 'all':
          nurValue = (region.nur2g + region.nur3g + region.nur4g + region.nur5g) / 4;
          break;
      }

      const visibility = nurValue > 0 ? 'visible' : 'none';

      if (this.map.getLayer(layerId)) {
        this.map.setLayoutProperty(layerId, 'visibility', visibility);
        this.map.setLayoutProperty(layerBorderId, 'visibility', visibility);
        this.map.setLayoutProperty(labelLayerId, 'visibility', visibility);
        
        if (visibility === 'visible') {
          this.map.setPaintProperty(layerId, 'fill-color', this.getColor(nurValue));
        }
      }
    });
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }
}