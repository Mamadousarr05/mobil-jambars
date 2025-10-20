// dashboard.ts
import { Component, ElementRef, HostListener, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { AuthenticationService } from "src/app/services/_auth/authentication.services";
import { ProcessService } from "src/app/services/process.service";
import { TypeProcessService } from "src/app/services/typeprocess.service";
import { User } from "src/app/_models/user";
import { TypeProcess } from "src/app/_models/type-process";
import {
  ApexNonAxisChartSeries, ApexChart, ApexResponsive, ApexLegend,
  ApexFill, ApexStroke, ApexTooltip, ApexDataLabels, ApexTheme
} from 'ng-apexcharts';
import { AutoCompleteCompleteEvent } from "primeng/autocomplete";
import { ProjetService } from "src/app/services/projet.service";
import { Projet } from "src/app/_models/projet";
import { combineLatest, debounceTime, distinctUntilChanged, map, startWith, Subscription } from "rxjs";
import { ConnectedPosition } from "@angular/cdk/overlay";

export type DonutOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  labels: string[];
  fill: ApexFill;
  stroke: ApexStroke;
  legend: ApexLegend;
  dataLabels: ApexDataLabels;
  tooltip: ApexTooltip;
  theme: ApexTheme;
  responsive: ApexResponsive[];
  colors: string[];
};

type StatItem    = { statut: string; count: number };
type ProcessDash = { type: string; data: StatItem[] };

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
})
export class DashboardComponent implements OnInit {
 projReloadSub?: Subscription;
  acSub?: Subscription; // si tu gardes l’ancienne logique ailleurs
  currentUser!: User;
 showAc = false;         // affiche/masque le panneau
    
  // Data/UI
  activeDash?: ProcessDash;
  loadingActive = true;
  skeletonRows = Array.from({ length: 6 });
  error?: string;
    @ViewChild('pillAc', { read: ElementRef }) pillAc!: ElementRef<HTMLDivElement>;

  allProjets: Array<{ id:number; label:string; key:string; annee?:string; region?:string }> = [];
  filteredProjets: Array<{ id:number; label:string; key:string; annee?:string; region?:string }> = [];
 
  acActiveIndex = -1;           // pour navigation clavier
  acMax = 30;                   // nb max visibles
  panelPos: { top: string; left: string; width: string } = { top: '0px', left: '0px', width: '320px' };
 private prefix2 = new Map<string, number[]>();
  // Donut Apex
  donut?: DonutOptions;
  // Filtres
  filterForm!: FormGroup;
  years: string[] = ["2026","2025","2024","2023","2022"];
  readonly defaultYear = "2025";
  readonly acField = 'label'; 
  typesProcess: TypeProcess[] = [];
  selectedTypeId: number | null = null;
projetsForSelect: Array<{ id: number; label: string }> = [];
  loadingProjets = false;
  // ================= Autocomplete (sans PrimeNG) =================
 
 

  constructor(
    private fb: FormBuilder,
    private auth: AuthenticationService,
    private processService: ProcessService,
    private typeProcessService: TypeProcessService,
    private projetService:ProjetService
  ) {}

  async ngOnInit() {
  this.currentUser = this.auth.getUser();
  this.filterForm = this.fb.nonNullable.group({
    projectYear: [this.defaultYear],
    typeId: [null as number | null],
    projetNom: [null as string | null],
  });

  await this.fetchTypeProcess();

  const def = this.typesProcess.find(t => (t.nom ?? '').toUpperCase().includes('DEPLOI')) ?? this.typesProcess[0];
  this.selectedTypeId = def ? Number(def.id) : 8;
  this.filterForm.patchValue({ typeId: this.selectedTypeId });

  this.setupReactiveProjectFilter(); // 👈 suffit !
  this.loadActive(); // 🔄 charge le dashboard
}


  ngOnDestroy(): void {
    this.projReloadSub?.unsubscribe();
  }

  private async fetchTypeProcess(): Promise<void> {
    return new Promise(resolve => {
      this.typeProcessService.getAll().subscribe({
        next: (apiResponse: any) => {
          const arr = Array.isArray(apiResponse?.data) ? apiResponse.data : [];
          const filtered = arr
            .map((t: any) => ({ id: Number(t.id), nom: t.nom ?? t.libelle ?? `Type ${t.id}` }))
            .filter((t:any) => t.id === 7 || t.id === 8);

          this.typesProcess = filtered.length
            ? filtered
            : [{ id: 7, nom: 'RECHERCHE SITE' }, { id: 8, nom: 'DEPLOIEMENT SITE' }];
          resolve();
        },
        error: () => resolve()
      });
    });
  }

  // ⏱ observe (typeId, projectYear) -> recharge la liste des projets
 
private setupReactiveProjectFilter() {
  const yearCtrl = this.filterForm.get('projectYear')!;
  const typeCtrl = this.filterForm.get('typeId')!;

  const year$ = yearCtrl.valueChanges.pipe(
    distinctUntilChanged(),
    startWith(yearCtrl.value) // 💡 force la première émission avec la valeur actuelle
  );

  const type$ = typeCtrl.valueChanges.pipe(
    distinctUntilChanged(),
    startWith(typeCtrl.value) // 💡 idem pour le type
  );

  this.projReloadSub = combineLatest([year$, type$])
    .pipe(debounceTime(200))
    .subscribe(async ([year, typeId]) => {
      if (!year || !typeId) return;
      this.selectedTypeId = Number(typeId);
      await this.fetchProjetsForCurrentFilters(); // 🔥 recharge immédiat quand année OU type change
    });
}


  /** 🔥 Charge les projets via ProcessService.loadProjet en passant `date=YYYY-01-01` */
  private async fetchProjetsForCurrentFilters(): Promise<void> {
      // this.setProjetControlBusy(true);
    const typeId = Number(this.filterForm.value.typeId ?? this.selectedTypeId ?? 0);
    const year = String(this.filterForm.value.projectYear ?? this.defaultYear);
    const email = this.currentUser?.email;

    if (!email || !typeId || !year) { this.projetsForSelect = []; return; }

    this.loadingProjets = true;
      const params = this.buildParamsForProjet();
       console.log('params',params);

    return new Promise(resolve => {
      this.processService.loadProjet(email, typeId, params).subscribe({
        next: (res: any) => {
          // Attendu: res.data = liste des projets (id/nom)
          const raw = Array.isArray(res?.data) ? res.data : [];
          this.projetsForSelect = raw.map((p: any) => ({
            id: Number(p.idProjet ?? p.id),
            label: p.nomProjet ?? p.name ?? `Projet ${p.id}`
          }));
          this.loadingProjets = false;
          resolve();
        },
        error: () => {
          this.projetsForSelect = [];
          this.loadingProjets = false;
          resolve();
        }
      });
    });
  }

  /** Params pour le dashboard (optionnel: inclure projetId) */
 private buildParamsForDash() {
  const v = this.filterForm.getRawValue();
  const filters: any = {};

  if (v.projetNom) {
    filters["projet.nomProjet"] = { value: (v.projetNom), matchMode: 'equals' };
  }
  if (v.projectYear) {
    filters["projet.annee"] = { value: String(v.projectYear), matchMode: 'equals' };
  }
  if (v.typeId) {
    filters["type.id"] = { value: Number(v.typeId), matchMode: 'equals' };
  }

  return Object.keys(filters).length ? { filters: JSON.stringify(filters) } : {};
}


  private buildParamsForProjet() {
    const v = this.filterForm.getRawValue();
    const filters: any = {};
    
    if (v.projectYear) {
      filters["projet.annee"] = { value: String(v.projectYear), matchMode: 'equals' };
    }
    return Object.keys(filters).length ? { filters: JSON.stringify(filters) } : {};
  }

  private async fetchDash(typeId: number, params?: any): Promise<ProcessDash> {
    return new Promise((resolve, reject) => {
      const email = this.currentUser?.email;
      if (!email || !typeId) return resolve({ type: '—', data: [] });

      this.processService.loadProcessDashboard(email, typeId, params).subscribe({
        next: (res: any) => {
          const ok = res?.data?.type && Array.isArray(res?.data?.data);
          resolve(ok ? { type: res.data.type, data: res.data.data } : { type: '—', data: [] });
        },
        error: reject
      });
    });
  }

  /** Appliquer => recharge le dashboard */
 /** Appliquer => recharge le dashboard */
applyFilters() {
  // ⚡ Force Angular à propager la dernière valeur des <select>
  this.filterForm.updateValueAndValidity({ onlySelf: false, emitEvent: false });

  const { typeId, projectYear, projetNom } = this.filterForm.getRawValue();
  const parsedType = typeId ? Number(typeId) : this.selectedTypeId;
  this.selectedTypeId = parsedType;

  const params = this.buildParamsForDash();
  // console.log('✅ Params envoyés au dashboard:', params);

  this.loadActive(); // recharge le dashboard
}

   applyFiltersProjet() {
    const raw = this.filterForm.value.typeId;
    const typeId = raw === null || raw === '' ? null : Number(raw);
    this.filterForm.patchValue({ typeId });
    this.selectedTypeId = typeId;
    this.fetchProjetsForCurrentFilters();
  }


  clearFilters() {
    this.filterForm.patchValue({
      projectYear: this.defaultYear,
      typeId: this.selectedTypeId ?? null,
      projetId: null,
    });
  }

  async loadActive() {
    this.loadingActive = true;
    try {
      const typeId = Number(this.filterForm.value.typeId ?? this.selectedTypeId ?? 0);
      const params = this.buildParamsForDash();
      console.log('params dash');
      
      const raw = await this.fetchDash(typeId, params);
      this.activeDash = raw?.data?.length ? raw : { type: '—', data: [] };
    } catch {
      this.error = 'Erreur lors du chargement.';
      this.activeDash = { type: '—', data: [] };
    } finally {
      this.updateDonut();
      this.loadingActive = false;
    }
  }
  


  /** Appliquer = le SEUL endroit qui recharge */
  
  private buildParams() {
    const v = this.filterForm.getRawValue();
    const filters: any = {};
    const q = (v.projectQuery ?? '').trim();
    if (q) filters["projet.nomProjet"] = { value: q, matchMode: 'startsWith' };
    if (v.projectYear) filters["projet.annee"] = { value: String(v.projectYear), matchMode: 'equals' };
    return Object.keys(filters).length ? { filters: JSON.stringify(filters) } : {};
  }

  

 
  // ====== Fusion ACQUIS + CLOTURE si type = 7 ======
  private normalizeStatus(raw: string): string {
  const s = (raw || '')
    .toUpperCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (s.includes('CLOTUR')) return 'CLOTURE';
  if (s.includes('NEGOC')) return 'EN NEGOCIATION';
  if (s.includes('ATTENTE') || s.includes('PENDING')) return 'EN ATTENTE';
  if (s.includes('ACQUIS')) return 'ACQUIS';
  if (s.includes('EN COURS')) return 'EN COURS';
  if (s.includes('RECHERCHE')) return 'EN RECHERCHE';
  if (s.includes('DEPLOYE')) return 'DEPLOYE';
 
  if (s.includes('EN CONSTRUCTION')) return 'EN CONSTRUCTION';     // 👈 IMPORTANT: on garde ce libellé
  if (s.includes('ACTIF') || s.includes('OK') || s.includes('DEPLOYE')) return 'ACTIF';
  if (s.includes('INACTIF')) return 'INACTIF';
  if (s.includes('EN SERVICE')) return 'EN SERVICE';
  if (s.includes('RETARD')) return 'RETARD';
  if (s.includes('ECHEC') || s.includes('FAILED')) return 'ECHEC';
  if (s.includes('PLANIF')) return 'PLANIFIE';
  return s;
}

 private STATUS_COLORS: Record<string, string> = {
 
  'EN NEGOCIATION': '#93969bff',
  'EN ATTENTE':     '#60a5fa',
  ACQUIS:         '#16a34a',
  'EN COURS':       '#b8ef20ff',
  'EN RECHERCHE':   '#f59e0b',
 'EN CONSTRUCTION':'#f59e0b',
  'EN SERVICE':     '#16a34a',   // 👈 même teinte qu’ACTIF/amber
 DEPLOYE: '#16a34a',
  PLANIFIE:       '#e92d63ff',
};
colorFor(statut: string): string {
  // si libellé commence par ACQUIS (ex: "ACQUIS (incl. ...)"), forcer vert
  const up = (statut || '').toUpperCase();
  if (up.startsWith('ACQUIS')) return this.STATUS_COLORS['ACQUIS'];
  return this.STATUS_COLORS[this.normalizeStatus(statut)] ?? '#10b981';
}


 get mergedSortedData(): StatItem[] {
  const src = this.activeDash?.data ?? [];
  const typeId = Number(this.filterForm.value.typeId ?? this.selectedTypeId ?? 0);

  // === Type 7: ACQUIS = ACQUIS + CLOTURE ===
  if (typeId === 7) {
    const labelMerged = 'ACQUIS';  // tu peux mettre 'ACQUIS (incl. CLOTURÉ)' si tu veux l’expliciter
    const agg: Record<string, number> = {};
    for (const it of src) {
      const key = this.normalizeStatus(it.statut);
      const k = (key === 'ACQUIS' || key === 'CLOTURE') ? labelMerged : key;
      agg[k] = (agg[k] ?? 0) + (Number(it.count) || 0);
    }
    const merged = Object.keys(agg).map(k => ({ statut: k, count: agg[k] }));
    return this.sortedData({ type: this.activeDash?.type ?? '—', data: merged });
  }

  // === Type 8: EN SERVICE = EN SERVICE + CLOTURE ===
  if (typeId === 8) {
    const labelMerged = 'EN SERVICE';
    const agg: Record<string, number> = {};
    for (const it of src) {
      const key = this.normalizeStatus(it.statut);
      const isServiceOrCloture = (key === 'EN SERVICE' || key === 'CLOTURE');
      const k = isServiceOrCloture ? labelMerged : key;
      agg[k] = (agg[k] ?? 0) + (Number(it.count) || 0);
    }
    const merged = Object.keys(agg).map(k => ({ statut: k, count: agg[k] }));
    return this.sortedData({ type: this.activeDash?.type ?? '—', data: merged });
  }

  // autres types (au cas où)
  return this.sortedData({ type: this.activeDash?.type ?? '—', data: src });
}


  getTotalMerged(): number {
    return this.mergedSortedData.reduce((s, i) => s + (i?.count ?? 0), 0);
  }

  private weight(statut: string): number {
    const s = (statut || '').toUpperCase();
    if (s.includes('ACTIF') || s.includes('CLOTUR') || s.includes('DEPLOY') || s.includes('OK') ) return 1;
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
  percentOfFromArray(arr: StatItem[], count: number): number {
    const tot = arr.reduce((s, i) => s + (i?.count ?? 0), 0);
    return tot > 0 ? Math.round((count * 100) / tot) : 0;
  }
  barWidthFromArray(arr: StatItem[], count: number): string {
    return this.percentOfFromArray(arr, count) + '%';
  }
  isTinyFromArray(arr: StatItem[], count: number): boolean {
    return this.percentOfFromArray(arr, count) < 12;
  }

  // ===== Donut Apex (option moderne) =====
  private updateDonut() {
    const arr = this.mergedSortedData;
    const labels = arr.map(x => x.statut);
    const series = arr.map(x => x.count);
    const colors = arr.map(x => this.colorFor(x.statut));

    this.donut = {
      series,
      labels,
      colors,
      chart: { type: 'donut', height: 260, animations: { enabled: true } },
      fill: { type: 'solid' },
      stroke: { width: 0 },
      legend: { position: 'bottom', markers: { shape: 'circle' } },
      dataLabels: {
        enabled: true,
        dropShadow: { enabled: false },
        formatter: (val: any) => `${Math.round(Number(val))}%`
      },
      tooltip: { y: { formatter: (val: number) => `${val}` } },
      theme: { mode: 'light' },
      responsive: [{ breakpoint: 420, options: { chart: { height: 220 } } }]
    };
  }


 

 


 

  // Navigation clavier sur l’autocomplete
  

  // clic global pour fermer
  @HostListener('document:click', ['$event'])
  closeOnOutsideClick(ev: MouseEvent) {
    const target = ev.target as HTMLElement;
    if (!target.closest('.pill-ac')) this.showAc = false;
  }








   // ---------- chargement projets + index ----------
  
  

  // ---------- Autocomplete ----------
  

  private positionAcPanel() {
    try {
      const r = this.pillAc?.nativeElement.getBoundingClientRect();
      if (!r) return;
      this.panelPos = {
        top: `${r.bottom + 6}px`,
        left: `${r.left}px`,
        width: `${r.width}px`
      };
    } catch {}
  }

 

  @HostListener('window:resize') onRes() { if (this.showAc) this.positionAcPanel(); }
  @HostListener('window:scroll') onScr() { if (this.showAc) this.positionAcPanel(); }






  // positions pour CDK (bas-gauche de l’input -> haut-gauche du panel, puis fallback)
  overlayPositions: ConnectedPosition[] = [
    { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 6 },
    { originX: 'start', originY: 'top',    overlayX: 'start', overlayY: 'bottom', offsetY: -6 },
  ];



    // 🎯 Observes changes on (typeId, year) to refresh project list
 

  // Index pour filtrage rapide

  // ====== HOOKS / AUTOCOMPLETE ======
  onOverlayAttach() {
    // optionnel: scroll sur l’élément actif, etc.
  }

  

  onAcKey(e: KeyboardEvent) {
    if (!this.showAc || !this.filteredProjets.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); this.acActiveIndex = Math.min(this.acActiveIndex + 1, this.filteredProjets.length - 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); this.acActiveIndex = Math.max(this.acActiveIndex - 1, 0); }
    else if (e.key === 'Enter')   { e.preventDefault(); const p = this.filteredProjets[this.acActiveIndex]; if (p) this.pickProjet(p); }
    else if (e.key === 'Escape')  { this.showAc = false; }
  }

  pickProjet(p: {id:number; label:string}) {
    this.filterForm.patchValue({ projectQuery: p.label });
    this.showAc = false;
    this.acActiveIndex = -1;
  }

  clearProjectQuery() {
    this.filterForm.patchValue({ projectQuery: '' });
    this.filteredProjets = [];
    this.showAc = false;
    this.acActiveIndex = -1;
  }

  highlight(label: string): string {
    const q = String(this.filterForm?.value?.projectQuery ?? '').trim();
    if (!q) return label;
    const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig');
    return label.replace(re, (m) => `<mark>${m}</mark>`);
  }

  // ------- filtrage local ultra-rapide -------
  private normalize(s: string) {
    return (s || '').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
  }

 

  

}
