import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { forkJoin, switchMap, tap } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { Serie } from '../../services/models';
import { SerieService } from '../../services/serie.service';
import { UsuarioService } from '../../services/usuario.service';
import { UsuarioSeriesService } from '../../services/usuario-series.service';
import { HeaderComponent } from '../header/header.component';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, HeaderComponent],
  templateUrl: './catalog.component.html',
  styleUrls: ['./catalog.component.css']
})
export class CatalogComponent implements OnInit {
  userId = 0;
  userName = '';
  series: Serie[] = [];
  initials: string[] = [];
  selectedInitial = 'A';
  searchTerm = '';
  searchPrefix = '';
  highlightedSerieId: number | null = null;
  expandedSerieId: number | null = null;
  loading = true;
  message = '';
  errorMessage = '';
  userSeries: Set<number> = new Set();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private serieService: SerieService,
    private usuarioService: UsuarioService,
    private usuarioSeriesService: UsuarioSeriesService
  ) {}

  ngOnInit(): void {
    this.initials = Array.from({ length: 26 }).map((_, i) => String.fromCharCode(65 + i));
    this.route.paramMap
      .pipe(
        tap(params => {
          this.userId = Number(params.get('usuarioId') ?? 0);
          this.errorMessage = '';
          this.message = '';
          this.loadUsuario();
        }),
        switchMap(() => this.serieService.getSeries())
      )
      .subscribe({
        next: series => {
          this.series = series.sort((a, b) => a.titulo.localeCompare(b.titulo));
          this.loading = false;
          this.loadUserSeries();
        },
        error: error => {
          this.errorMessage = error;
          this.loading = false;
        }
      });
  }

  get displayedSeries(): Serie[] {
    if (!this.series || this.series.length === 0) return [];
    if (this.searchPrefix) {
      return this.series.filter(s => {
        const titulo = (s.titulo ?? '').toLowerCase();
        return titulo.startsWith(this.searchPrefix);
      });
    }
    return this.series.filter(s => {
      const titulo = s.titulo ?? '';
      if (!titulo) return false;
      const first = titulo.charAt(0).toUpperCase();
      if (this.selectedInitial === '0-9') {
        return first >= '0' && first <= '9';
      }
      return first === this.selectedInitial;
    });
  }

  setInitial(letter: string): void {
    this.selectedInitial = letter;
    this.searchPrefix = '';
    this.highlightedSerieId = null;
    this.expandedSerieId = null;
  }

  searchByName(): void {
    const term = (this.searchTerm ?? '').trim().toLowerCase();
    if (!term) {
      this.searchPrefix = '';
      this.errorMessage = '';
      return;
    }

    const matchingSeries = this.series.filter(s =>
      (s.titulo ?? '').toLowerCase().startsWith(term)
    );

    if (matchingSeries.length === 0) {
      this.errorMessage = `No se encontró la serie: ${this.searchTerm}`;
      this.message = '';
      this.searchPrefix = '';
      return;
    }

    this.searchPrefix = term;
    const firstChar = term.charAt(0).toUpperCase();
    this.selectedInitial = firstChar >= 'A' && firstChar <= 'Z' ? firstChar : '0-9';
    this.highlightedSerieId = matchingSeries[0].idSerie;
    this.errorMessage = '';

    setTimeout(() => {
      const el = document.getElementById('serie-' + matchingSeries[0].idSerie);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  }

  loadUserSeries(): void {
    if (!this.userId) return;

    this.userSeries.clear();
    forkJoin({
      pendientes: this.usuarioSeriesService.getSeriesPendientes(this.userId),
      empezadas: this.usuarioSeriesService.getSeriesEmpezadas(this.userId),
      terminadas: this.usuarioSeriesService.getSeriesTerminadas(this.userId)
    }).subscribe({
      next: ({ pendientes, empezadas, terminadas }) => {
        pendientes.forEach(s => this.userSeries.add(s.idSerie));
        empezadas.forEach(s => this.userSeries.add(s.idSerie));
        terminadas.forEach(s => this.userSeries.add(s.idSerie));
      },
      error: error => {
        this.errorMessage = error;
      }
    });
  }

  loadUsuario(): void {
    if (!this.userId) {
      return;
    }

    this.usuarioService.getUsuarioById(this.userId).subscribe({
      next: usuario => {
        if (usuario?.nombreUsuario) {
          this.userName = usuario.nombreUsuario;
        }
      },
      error: error => {
        this.errorMessage = error;
      }
    });
  }

  toggleSerieExpanded(serie: Serie): void {
    if (this.expandedSerieId === serie.idSerie) {
      this.expandedSerieId = null;
    } else {
      this.expandedSerieId = serie.idSerie;
    }
  }

  addPending(serie: Serie): void {
    if (!this.userId) {
      this.errorMessage = 'ID de usuario inválido.';
      this.message = '';
      return;
    }

    if (this.isSerieAdded(serie)) {
      this.message = `La serie '${serie.titulo}' ya está en tu lista.`;
      this.errorMessage = '';
      return;
    }

    this.usuarioSeriesService.addSeriePendiente(this.userId, serie.idSerie).subscribe({
      next: () => {
        this.message = `La serie '${serie.titulo}' se ha agregado a pendientes.`;
        this.errorMessage = '';
        this.userSeries.add(serie.idSerie);
      },
      error: error => {
        this.errorMessage = error;
        this.message = '';
      }
    });
  }

  isSerieAdded(serie: Serie): boolean {
    return this.userSeries.has(serie.idSerie);
  }

  getCreadoresFor(serie: Serie): string {
    if (!serie || !serie.creadores) return '';
    return serie.creadores.map(c => c.nombrePersona).join(', ');
  }

  getActoresFor(serie: Serie): string {
    if (!serie || !serie.actores) return '';
    return serie.actores.map(a => a.nombrePersona).join(', ');
  }
}
