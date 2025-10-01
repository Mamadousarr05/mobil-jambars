// ... imports existants

import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { AutoCompleteCompleteEvent } from "primeng/autocomplete";
import { User } from "src/app/_models/user";
import { AuthenticationService } from "src/app/services/_auth/authentication.services";
import { ProcessService } from "src/app/services/process.service";

type StatItem = { statut: string; count: number };
type ProcessDash = { type: string; data: StatItem[] };

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
})
export class DashboardComponent implements OnInit {
  currentUser!: User;

  filteredProjets: any[] = [];
  filterForm!: FormGroup;

  loading = true;
  error?: string;

  // Les 2 blocs de données
  recherche?: ProcessDash;
  deploiement?: ProcessDash;

  constructor(
    private fb: FormBuilder,
    private auth: AuthenticationService,
    private processService: ProcessService,
  ) {}

  ngOnInit(): void {
    this.currentUser = this.auth.getUser();

    this.filterForm = this.fb.nonNullable.group({
      region: 'ALL',
      projectId: 'ALL',
      dateRange: [] as any[],
    });

    // on charge Recherche par défaut
    this.loadRecherche();
    // si tu veux charger les 2 dès le départ, décommente :
     this.loadDeploiement();
  }

  // -------------------- API --------------------
  private buildParams() {
    const v = this.filterForm.getRawValue();
    const [start, end] = (v.dateRange || []) as Date[];
    return {
      region: v.region !== 'ALL' ? v.region : undefined,
      projectId: v.projectId !== 'ALL' ? v.projectId : undefined,
      dateFrom: start ? start.toISOString().slice(0, 10) : undefined,
      dateTo: end ? end.toISOString().slice(0, 10) : undefined,
    };
  }

  private async fetchDash(typeId: number, _params: any): Promise<ProcessDash> {
    return new Promise((resolve, reject) => {
      this.processService
        .loadProcessDashboard(this.currentUser.email, typeId)
        .subscribe({
          next: (res: any) => {
            const ok = res?.data?.type && Array.isArray(res?.data?.data);
            if (ok) {
              resolve({ type: res.data.type, data: res.data.data });
            } else {
              // Fallback sûr pour éviter “rien ne s’affiche”
              resolve({
                type: typeId === 7 ? 'RECHERCHE' : 'DEPLOYMENT',
                data: [
                  { statut: 'Actifs', count: 0 },
                  { statut: 'Inactifs', count: 0 },
                ],
              });
            }
          },
          error: reject,
        });
    });
  }

  // flags déjà présents ? garde-les, sinon ajoute-les :
loadingRecherche = true;
loadingDeploiement = true;

// pour dessiner 6 lignes de skel
skeletonRows = Array.from({ length: 6 });

// mets bien les flags dans tes loaders existants :
async loadRecherche() {
  this.loadingRecherche = true;
  try {
    const params = this.buildParams();
    const data = await this.fetchDash(7, params);
    this.recherche = data?.data?.length ? data : { type: 'RECHERCHE', data: [] };
  } finally {
    this.loadingRecherche = false;
  }
}

async loadDeploiement() {
  this.loadingDeploiement = true;
  try {
    const params = this.buildParams();
    const data = await this.fetchDash(8, params);
    this.deploiement = data?.data?.length ? data : { type: 'DEPLOYMENT', data: [] };
  } finally {
    this.loadingDeploiement = false;
  }
}


  // -------------------- Utils d’affichage “format carte” --------------------
  getTotal(pd?: ProcessDash): number {
    return (pd?.data ?? []).reduce((s, i) => s + (i?.count ?? 0), 0);
  }

  percent(pd: ProcessDash | undefined, count: number): number {
    const tot = this.getTotal(pd);
    return tot > 0 ? Math.round((count * 100) / tot) : 0;
  }

  private weight(statut: string): number {
    const s = (statut || '').toUpperCase();
    if (s.includes('ACTIF') || s.includes('CLOTUR') || s.includes('DEPLOY') || s.includes('OK') || s.includes('EN SERVICE')) return 1;
    if (s.includes('ATTENTE') || s.includes('NEGO') || s.includes('PENDING') || s.includes('PLANIF')) return 2;
    if (s.includes('INACTIF') || s.includes('ECHEC') || s.includes('FAILED') || s.includes('RETARD') || s.includes('ABANDON')) return 3;
    return 4;
  }

  sortedData(pd?: ProcessDash): StatItem[] {
    return [...(pd?.data ?? [])].sort((a, b) => {
      const wa = this.weight(a.statut), wb = this.weight(b.statut);
      return wa === wb ? b.count - a.count : wa - wb;
    });
  }

 

  // Filtre projet (inchangé)
  // filterProjet(event: AutoCompleteCompleteEvent): void {
  //   const query = event.query ?? '';
  //   if (typeof query === 'string' && query.trim().length >= 3) {
  //     this.projetService.autocomplete(query.trim()).subscribe({
  //       next: (apiResponse: any) => {
  //         this.filteredProjets = Array.isArray(apiResponse?.data) ? apiResponse.data : [];
  //       },
  //       error: (err) => console.error('Erreur lors du filtrage des projets', err),
  //     });
  //   } else {
  //     this.filteredProjets = [];
  //   }
  // }

  projectLabel(p: any): string {
    if (!p) return '';
    return p.name ?? p.label ?? p.libelle ?? p.title ?? String(p);
  }

  // largeur de la barre (0–100%)
progressWidth(pd: ProcessDash | undefined, count: number): string {
  const tot = this.getTotal(pd);
  const pct = tot > 0 ? Math.round((count * 100) / tot) : 0;
  return pct + '%';
}

// couleur de la barre selon le statut




// % entier (0–100)


// couleur de barre selon le statut
// % entier (0–100)


// palette stable par statut (hash simple → index palette)
private palette = [
  '#F59E0B', // amber
  '#0EA5E9', // sky
  '#10B981', // emerald
  '#EF4444', // red
  '#8B5CF6', // violet
  '#14B8A6', // teal
  '#FB7185', '#84CC16', '#06B6D4', '#F97316'
];

private hash(s: string): number {
  let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}






// % entier et largeur
percentOf(pd: ProcessDash | undefined, count: number): number {
  const tot = (pd?.data ?? []).reduce((s, i) => s + (i?.count ?? 0), 0);
  return tot > 0 ? Math.round((count * 100) / tot) : 0;
}
barWidth(pd: ProcessDash | undefined, count: number): string {
  return this.percentOf(pd, count) + '%';
}
isTiny(pd: ProcessDash | undefined, count: number): boolean {
  return this.percentOf(pd, count) < 12; // <12% => texte au-dessus
}

// --- Normalisation & mapping statuts → couleurs fixes ---
private normalizeStatus(raw: string): string {
  const s = (raw || '')
    .toUpperCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // enlève accents
    .replace(/\s+/g, ' ')
    .trim();

  // alias → clé canonique
  if (s.includes('CLOTUR')) return 'CLOTURE';
  if (s.includes('NEGOC')) return 'EN_NEGOCIATION';
  if (s.includes('ATTENTE') || s.includes('PENDING')) return 'EN_ATTENTE';
  if (s.includes('ACQUIS')) return 'ACQUIS';
  if (s.includes('EN COURS')) return 'EN_COURS';
  if (s.includes('RECHERCHE')) return 'EN_RECHERCHE';
  if (s.includes('GELE') || s.includes('GEL')) return 'GELE';
  if (s.includes('ACTIF') || s.includes('EN SERVICE') || s.includes('OK') || s.includes('DEPLOY')) return 'ACTIF';
  if (s.includes('INACTIF')) return 'INACTIF';
  if (s.includes('RETARD')) return 'RETARD';
  if (s.includes('ECHEC') || s.includes('FAILED')) return 'ECHEC';
  if (s.includes('PLANIF')) return 'PLANIFIE';
  return s; // fallback
}

// palette fixe (hex Tailwind-like)
private STATUS_COLORS: Record<string, string> = {
  CLOTURE:       '#F59E0B', // amber-500
  EN_NEGOCIATION:'#d00ee9ff', // sky-500
  EN_ATTENTE:    '#EF4444', // sky-400
  ACQUIS:        '#16A34A', // amber-500 (même que CLOTURE)
  EN_COURS:      '#F59E0B', // emerald-500
  EN_RECHERCHE:  '#dde80dff', // green-600
  GELE:          '#9CA3AF', // gray-400
  ACTIF:         '#F59E0B', // amber-500
  INACTIF:       '#EF4444', // red-500
  RETARD:        '#EF4444', // red-500
  ECHEC:         '#EF4444', // red-500
  PLANIFIE:      '#60A5FA', // blue-400
};

// couleur finale pour un libellé donné
colorFor(statut: string): string {
  const key = this.normalizeStatus(statut);
  return this.STATUS_COLORS[key] ?? '#10B981'; // défaut: vert
}

// (facultatif) titre
titleOf(pd?: ProcessDash): string {
  return (pd?.type || '').toUpperCase() || '—';
}

}
