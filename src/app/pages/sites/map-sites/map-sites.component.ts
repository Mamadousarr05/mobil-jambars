import { Component, OnInit, OnDestroy } from '@angular/core';
import * as mapboxgl from 'mapbox-gl';
import { Geolocation } from '@capacitor/geolocation';
import { SiteService } from 'src/app/services/site.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-map-sites',
  templateUrl: './map-sites.component.html',
  styleUrls: ['./map-sites.component.scss'],
})
export class MapSitesComponent implements OnInit, OnDestroy {
  map!: mapboxgl.Map;
  userLocation: [number, number] | null = null;
  sites: any[] = [];
  page = 0;
  pageSize = 10;

  constructor(private siteService: SiteService, private router: Router) {}

  async ngOnInit() {
    (mapboxgl as any).accessToken = 'pk.eyJ1IjoibWNpc3MiLCJhIjoiY2w5ZnR4ZjVvMGp6dTNucnFwaW51dW1veSJ9.QKLe5EHtREISWKRHYd6zIw';
    await this.getCurrentLocation();
    this.initMap();
 if (!(window as any)['__mapboxDirectionEventRegistered']) {
  window.addEventListener('site-directions', (event: any) => {
    const site = this.decodeDetail(event.detail);
    if (site) this.handleDirections(site);
  });
  (window as any)['__mapboxDirectionEventRegistered'] = true;
}


  }
 handleDirections(site: any) {
  if (!this.userLocation) {
    alert("Position utilisateur non disponible");
    return;
  }

  const [userLon, userLat] = this.userLocation;
  const origin = `${userLat},${userLon}`;
  const destination = `${site.latitude},${site.longitude}`;
  const googleMapsURL = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`;

  // Tu peux aussi afficher une petite confirmation si tu veux ici
  window.open(googleMapsURL, '_blank');
}


  ngOnDestroy(): void {
    if (this.map) this.map.remove();
  }

  async getCurrentLocation(): Promise<void> {
    try {
      const position = await Geolocation.getCurrentPosition({
        timeout: 10000,
        enableHighAccuracy: true,
      });
      const { latitude, longitude } = position.coords;
      this.userLocation = [longitude, latitude];
    } catch (error) {
      console.warn('Erreur géolocalisation :', error);
      this.userLocation = [-17.44, 14.69]; // Sénégal par défaut
    }
  }

  initMap() {
    this.map = new mapboxgl.Map({
      container: 'map',
      style: 'mapbox://styles/mapbox/streets-v11',
      center: this.userLocation ?? [-14.5, 14.5],
      zoom: 6.2,
    });

    this.map.on('load', () => {
      if (this.userLocation) {
        this.addUserMarker();
        this.loadSitesProches(); // ✅ NOUVELLE MÉTHODE
      }
    });
  }

  addUserMarker() {
    new mapboxgl.Marker({ color: 'blue' })
      .setLngLat(this.userLocation!)
      .setPopup(new mapboxgl.Popup().setText('Vous êtes ici'))
      .addTo(this.map);
  }

  loadSitesProches() {
    if (!this.userLocation) return;

    const [longitude, latitude] = this.userLocation;
    this.siteService.getSitesbyProximite(this.page, this.pageSize, { latitude, longitude }).subscribe(
      (res: any) => {
        const newSites = res.content || [];
        this.sites = newSites;
         console.log('les sites',res);
        
        this.addSiteMarkers(newSites);
        this.highlightNearestSite();
      },
      (error) => console.error('Erreur récupération sites proches', error)
    );
  }

  addSiteMarkers(sites: any[]) {
    sites.forEach(site => {
  const encoded = this.encodeDetail(site);
const popupContent = `
  <div style="font-family: 'Poppins', sans-serif; max-width: 230px;">
    <strong style="color: #ff8000; font-size: 15px;">${site.nomSite}</strong><br/>
    <small><strong>Localité :</strong> ${site.localite?.nom || 'Non défini'}</small><br/>
    <small><strong>Latitude :</strong> ${site.latitude}</small><br/>
    <small><strong>Longitude :</strong> ${site.longitude}</small><br/><br/>

    <button onclick="window.dispatchEvent(new CustomEvent('site-detail', { detail: '${site.idSite}' }))"
            style="background:#ff8000;color:white;border:none;padding:6px 10px;border-radius:5px;cursor:pointer;margin-bottom:5px;width:100%;">
      Voir détails
    </button>

    <button onclick="window.dispatchEvent(new CustomEvent('site-directions', { detail: '${encoded}' }))"
            style="background:#007bff;color:white;border:none;padding:6px 10px;border-radius:5px;cursor:pointer;width:100%;">
      🧭 Itinéraire
    </button>
  </div>
`;



      new mapboxgl.Marker({ color: 'orange' })
        .setLngLat([site.longitude, site.latitude])
        .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(popupContent))
        .addTo(this.map);
    });

    if (!(window as any)['__mapboxDetailEventRegistered']) {
      window.addEventListener('site-detail', (event: any) => {
        this.goToSiteDetail(event.detail);
      });
      (window as any)['__mapboxDetailEventRegistered'] = true;
    }
  }

  highlightNearestSite() {
  if (!this.userLocation || this.sites.length === 0) return;

  const nearest = this.sites.reduce((prev, curr) => {
    const prevDist = this.getDistance(this.userLocation!, [prev.longitude, prev.latitude]);
    const currDist = this.getDistance(this.userLocation!, [curr.longitude, curr.latitude]);
    return currDist < prevDist ? curr : prev;
  });

 const encodedNearest = this.encodeDetail(nearest);
const popupHTML = `
  <div style="font-family:'Poppins',sans-serif;max-width:230px;">
    <div style="font-weight:bold;color:#ff8000;font-size:15px;margin-bottom:5px;">
      📍 Site le plus proche :
      <div>${nearest.nomSite}</div>
    </div>
    <button onclick="window.dispatchEvent(new CustomEvent('site-detail', { detail: '${nearest.idSite}' }))"
      style="background-color:#ff8000;color:white;border:none;padding:6px 10px;border-radius:6px;margin-bottom:5px;width:100%;cursor:pointer;">
      Voir détails
    </button>
    <button onclick="window.dispatchEvent(new CustomEvent('site-directions', { detail: '${encodedNearest}' }))"
      style="background-color:#333;color:white;border:none;padding:6px 10px;border-radius:6px;width:100%;cursor:pointer;">
      🔀 Itinéraire
    </button>
  </div>
`;


  new mapboxgl.Marker({ color: 'red' })
    .setLngLat([nearest.longitude, nearest.latitude])
    .setPopup(new mapboxgl.Popup().setHTML(popupHTML))
    .addTo(this.map)
    .togglePopup();

  if (!(window as any)['__mapboxItineraryRegistered']) {
    window.addEventListener('site-detail', (event: any) => {
      this.goToSiteDetail(event.detail);
    });

    window.addEventListener('site-itinerary', (event: any) => {
      const [lon, lat] = event.detail;
      const [userLon, userLat] = this.userLocation!;
      const googleMapsURL = `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLon}&destination=${lat},${lon}`;
      window.open(googleMapsURL, '_blank');
    });
    (window as any)['__mapboxItineraryRegistered'] = true;
  }
}

  getDistance([lon1, lat1]: [number, number], [lon2, lat2]: [number, number]) {
    const toRad = (val: number) => val * Math.PI / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 +
              Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
              Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  goToSiteDetail(siteId: string) {
    this.router.navigate(['/site-detail', siteId]);
  }

  private encodeDetail(obj: any): string {
  // On ne garde que les champs utiles pour éviter un JSON énorme
  const slim = {
    idSite: obj.idSite,
    nomSite: obj.nomSite ?? '',
    latitude: obj.latitude,
    longitude: obj.longitude,
  };
  return encodeURIComponent(JSON.stringify(slim));
}

private decodeDetail(detail: string): any {
  try { return JSON.parse(decodeURIComponent(detail)); }
  catch { return null; }
}

}
