import { Component, OnInit } from '@angular/core';
import { AuthenticationService } from 'src/app/services/_auth/authentication.services';
import { ProcessService } from 'src/app/services/process.service';
import {
  ApexAxisChartSeries, ApexChart, ApexXAxis, ApexStroke, ApexLegend,
  ApexGrid, ApexMarkers, ApexTooltip, ApexPlotOptions, ApexDataLabels, ApexYAxis
} from 'ng-apexcharts';


type Tab = 'sites' | 'projets' | 'process';

@Component({
  selector: 'app-dashboard-tabs',
  templateUrl: './dashboard-tabs.component.html',
  styleUrls: ['./dashboard-tabs.component.scss']
})
export class DashboardTabsComponent implements OnInit{
    constructor(
    private authService: AuthenticationService,
    private processService: ProcessService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getUser?.() ?? null;
    this.loadProcessesDashboard();
  }
  activeTab: Tab = 'process'; // onglet par défaut

 setTab(t: Tab) {
    this.activeTab = t;
    if (t === 'process' && !this.processeDashboard.length) this.loadProcessesDashboard();
  }

  //LA PARTIE PROCESS

  currentUser: any;
  isLoading = false;
  filterKeyword = '';
  processeDashboard: any[] = [];
  loadingCards = Array(4).fill(0);



 

  // ---------- PROCESS HELPERS ----------
  getDashboardParams(): any {
    const k = this.filterKeyword?.trim();
    if (!k) return {};
    return { filters: JSON.stringify({ 'projet.nomProjet': { value: k, matchMode: 'startsWith' } }) };
  }

  loadProcessesDashboard(): void {
    this.isLoading = true;
    const params = this.getDashboardParams();
    const email = this.currentUser?.email || '';

    this.processService.loadProcessDashboard(email, params).subscribe({
      next: (res: any) => {
        const data = res?.data ?? [];
        // garde seulement certains types et ordonne
        const filtered = data.filter((g: any) =>
          ['RECHERCHE SITE', 'DEPLOIEMENT SITE', 'EXTENSION SITE', 'REHABILITATION'].includes(g.type?.toUpperCase?.())
        );
        this.processeDashboard = this.sortProcesses(filtered);
        this.isLoading = false;
        this.processeDashboard = this.sortProcesses(filtered);
this.buildRegionOpts();
this.buildTrendOpts();

      },
      error: () => { this.isLoading = false; }
    });
  }

  sortProcesses(processes: any[]): any[] {
    const order = ['DEPLOIEMENT SITE', 'EXTENSION SITE', 'RECHERCHE SITE', 'REHABILITATION'];
    return order.map(t => processes.find(p => p?.type?.toUpperCase() === t)).filter(Boolean) as any[];
  }

  getTotalProcess(list: any[]): number {
    return (list || []).reduce((acc, x) => acc + (+x.count || 0), 0);
  }

  getFormattedStatus(processType: any): { statut: string; count: number }[] {
    const wanted = ['en attente', 'en cours', 'cloture', 'en retard'];
    const map = new Map<string, number>();
    (processType?.data || []).forEach((d: any) => map.set(String(d.statut).toLowerCase(), +d.count || 0));
    return wanted.map(s => ({ statut: s, count: map.get(s) || 0 }));
  }

  // Icônes Prime (pour <i class="pi ...">)
  getIconByType(type: string): string {
    switch ((type || '').toLowerCase()) {
      case 'inspection': return 'pi pi-search';
      case 'deploiement site': return 'pi pi-sitemap';
      case 'extension energie': return 'pi pi-bolt';
      case 'resiliation': return 'pi pi-times-circle';
      case 'recherche site': return 'pi pi-map-marker';
      case 'rehabilitation': return 'pi pi-wrench';
      case 'extension site': return 'pi pi-plus-circle';
      default: return 'pi pi-tags';
    }
  }

  // Couleurs segments (hex) pour la stacked bar + puces
  getStatusColorHex(statut: string): string {
    switch ((statut || '').toLowerCase()) {
      case 'en attente': return '#F59E0B'; // amber-500
      case 'en cours':   return '#3bf65aff'; // blue-500
      case 'cloture':    return '#10B981'; // emerald-500
      case 'en retard':  return '#EF4444'; // red-500
      default: return '#64748B'; // slate-500
    }
  }

  // Style pills detail
  getStatusPillClass(statut: string): string {
    switch ((statut || '').toLowerCase()) {
      case 'en attente': return 'bg-white/20 text-white outline outline-1 outline-amber-200/40';
      case 'en cours':   return 'bg-white/20 text-white outline outline-1 outline-blue-200/40';
      case 'cloture':    return 'bg-white/20 text-white outline outline-1 outline-emerald-200/40';
      case 'en retard':  return 'bg-white/20 text-white outline outline-1 outline-red-200/40';
      default: return 'bg-white/20 text-white';
    }
  }

  // Dégradé par type de process
  getProcessGradient(type: string): string {
    switch ((type || '').toLowerCase()) {
      case 'recherche site':  return 'linear-gradient(135deg,#22c55e,#16a34a)';
      case 'deploiement site':return 'linear-gradient(135deg,#3b82f6,#1d4ed8)';
      case 'extension energie':return 'linear-gradient(135deg,#f59e0b,#b45309)';
      case 'rehabilitation':  return 'linear-gradient(135deg,#8b5cf6,#6d28d9)';
      case 'extension site':  return 'linear-gradient(135deg,#f97316,#c2410c)';
      case 'resiliation':     return 'linear-gradient(135deg,#ef4444,#b91c1c)';
      default:                return 'linear-gradient(135deg,#6b7280,#374151)';
    }
  }
  // Affichage choisi
processDisplay: 'cards' | 'trend' | 'regions' = 'cards';

// --- options Apex ---
trendOpts!: {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  stroke: ApexStroke;
  legend: ApexLegend;
  grid: ApexGrid;
  markers: ApexMarkers;
  tooltip: ApexTooltip;
  colors: string[];
  yaxis?: ApexYAxis;
};

regionOpts!: {
  series: ApexAxisChartSeries;          // séries = statuts
  chart: ApexChart;
  xaxis: ApexXAxis;                      // catégories = types de process
  legend: ApexLegend;
  grid: ApexGrid;
  plotOptions: ApexPlotOptions;
  dataLabels: ApexDataLabels;
  colors: string[];
  yaxis?: ApexYAxis;
};

// palette status
private statusColor(statut: string): string {
  switch ((statut || '').toLowerCase()) {
    case 'en attente': return '#F59E0B';
    case 'en cours':   return '#3B82F6';
    case 'cloture':    return '#10B981';
    case 'en retard':  return '#EF4444';
    default:           return '#64748B';
  }
}

onDisplayChange() {
  if (this.processDisplay === 'trend')  this.buildTrendOpts();
  if (this.processDisplay === 'regions') this.buildRegionOpts();
}

// appelle-les après loadProcessesDashboard()
private buildRegionOpts() {
  const processes = this.processeDashboard || [];
  const labels = processes.map((p: any) => p.type);
  const statuses = ['en attente','en cours','cloture','en retard'];

  const series: ApexAxisChartSeries = statuses.map(st => ({
    name: st[0].toUpperCase() + st.slice(1),
    data: processes.map((p: any) => {
      const row = this.getFormattedStatus(p).find(x => x.statut === st);
      return row ? row.count : 0;
    })
  }));

  this.regionOpts = {
    series,
    chart: { type: 'bar', height: 260, stacked: true, toolbar: { show: false } },
    xaxis: { categories: labels, labels: { style: { colors: '#64748B' } } },
    legend: { position: 'bottom' },
    grid: { borderColor: '#eef2f7' },
    plotOptions: { bar: { horizontal: true, borderRadius: 6, barHeight: '40%' } },
    dataLabels: { enabled: false },
    colors: statuses.map(s => this.statusColor(s)),
  };
}

private buildTrendOpts() {
  const days = 14;
  const labels = Array.from({ length: days }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (days - 1 - i));
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  });

  const palette = ['#10B981','#3B82F6','#F59E0B','#EF4444','#8B5CF6','#14B8A6'];

  const series: ApexAxisChartSeries = (this.processeDashboard || []).map((p: any, idx: number) => {
    const total = this.getTotalProcess(p.data) || 1;
    const base = Math.max(1, Math.round(total / days));
    let acc = base;
    const values = labels.map((_, i) => {
      acc = Math.max(0, Math.round(base + Math.sin(i / 2 + idx) * base * 0.3));
      return acc;
    });
    return { name: p.type, data: values };
  });

  this.trendOpts = {
    series,
    chart: { type: 'line', height: 260, toolbar: { show: false } },
    xaxis: { categories: labels, labels: { style: { colors: '#64748B' } } },
    stroke: { curve: 'smooth', width: 2 },
    legend: { position: 'bottom' },
    grid: { borderColor: '#eef2f7' },
    markers: { size: 2 },
    tooltip: { shared: true, intersect: false },
    colors: palette
  };
}

}
