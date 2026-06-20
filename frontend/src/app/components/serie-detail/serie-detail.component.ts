import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { Serie, Temporada, Visualizacion } from '../../services/models';
import { SerieService } from '../../services/serie.service';
import { UsuarioService } from '../../services/usuario.service';
import { UsuarioSeriesService } from '../../services/usuario-series.service';
import { HeaderComponent } from '../header/header.component';
import { environment } from '../../../environments/environment';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-serie-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, HeaderComponent],
  templateUrl: './serie-detail.component.html',
  styleUrls: ['./serie-detail.component.css']
})
export class SerieDetailComponent implements OnInit {
  userId = environment.userId;
  userName = '';
  serie: Serie | null = null;
  temporadaActual: Temporada | null = null;
  temporadaIndex = 0;
  expandedCapituloKey: string | null = null;
  loading = true;
  errorMessage = '';
  visualizaciones: Visualizacion[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private serieService: SerieService,
    private usuarioService: UsuarioService,
    private usuarioSeriesService: UsuarioSeriesService
  ) {}

  ngOnInit(): void {
    this.loadUsuario();
    this.route.paramMap.subscribe(params => {
      const serieId = Number(params.get('serieId') ?? 0);
      if (serieId > 0) {
        this.loadSerie(serieId);
      }
    });
  }

  loadUsuario(): void {
    if (!this.userId) return;

    this.usuarioService.getUsuarioById(this.userId).subscribe({
      next: usuario => {
        if (usuario?.nombreUsuario) {
          this.userName = usuario.nombreUsuario;
        }
      },
      error: () => {
        this.userName = 'Usuario';
      }
    });
  }

  loadSerie(serieId: number): void {
    this.loading = true;
    this.errorMessage = '';

    if (!this.userId) {
      this.serieService.getSerieById(serieId).subscribe({
        next: serie => {
          this.serie = serie;
          if (serie.temporadas && serie.temporadas.length > 0) {
            this.temporadaIndex = 0;
            this.temporadaActual = serie.temporadas[0];
          }
          this.loading = false;
        },
        error: error => {
          this.errorMessage = error;
          this.loading = false;
        }
      });
    } else {
      forkJoin({
        serie: this.serieService.getSerieById(serieId),
        progreso: this.usuarioSeriesService.getProgresoSerie(this.userId, serieId)
      }).subscribe({
        next: ({ serie, progreso }) => {
          this.serie = serie;
          this.visualizaciones = progreso?.visualizaciones ?? [];
          
          if (serie.temporadas && serie.temporadas.length > 0) {
            this.determinarTemporadaInicial();
          }
          this.loading = false;
        },
        error: error => {
          this.errorMessage = error;
          this.loading = false;
        }
      });
    }
  }

  determinarTemporadaInicial(): void {
    if (!this.serie?.temporadas || this.visualizaciones.length === 0) {
      this.temporadaIndex = 0;
      this.temporadaActual = this.serie?.temporadas?.[0] ?? null;
      return;
    }

    // Si hay visualizaciones, encuentra la temporada del último capítulo visto
    const ultimoVisto = this.visualizaciones.reduce((max, vis) => {
      if (vis.numeroTemp > max.numeroTemp || (vis.numeroTemp === max.numeroTemp && vis.numeroCap > max.numeroCap)) {
        return vis;
      }
      return max;
    });

    const idx = this.serie.temporadas.findIndex(t => t.numeroTemp === ultimoVisto.numeroTemp);
    this.temporadaIndex = idx >= 0 ? idx : 0;
    this.temporadaActual = this.serie.temporadas[this.temporadaIndex] ?? null;
  }

  irTemporadaAnterior(): void {
    if (this.temporadaIndex > 0) {
      this.temporadaIndex--;
      this.temporadaActual = this.serie?.temporadas?.[this.temporadaIndex] ?? null;
      this.expandedCapituloKey = null;
    }
  }

  irTemporadaSiguiente(): void {
    if (this.serie?.temporadas && this.temporadaIndex < this.serie.temporadas.length - 1) {
      this.temporadaIndex++;
      this.temporadaActual = this.serie.temporadas[this.temporadaIndex];
      this.expandedCapituloKey = null;
    }
  }

  toggleCapituloDescripcion(temp: number, cap: number): void {
    const key = `${temp}-${cap}`;
    this.expandedCapituloKey = this.expandedCapituloKey === key ? null : key;
  }

  isCapituloExpanded(temp: number, cap: number): boolean {
    return this.expandedCapituloKey === `${temp}-${cap}`;
  }

  marcarCapituloVisto(temp: number, cap: number): void {
    if (!this.serie) return;
    // Always call backend endpoint which toggles the visualizacion
    this.usuarioSeriesService.marcarCapituloVisto(this.userId, this.serie.idSerie, temp, cap).subscribe({
      next: () => {
        // Refresh progreso from server to keep UI consistent
        this.usuarioSeriesService.getProgresoSerie(this.userId, this.serie!.idSerie).subscribe({
          next: progreso => {
            this.visualizaciones = progreso?.visualizaciones ?? [];
          },
          error: err => {
            this.errorMessage = err;
          }
        });
      },
      error: error => {
        this.errorMessage = error;
      }
    });
  }

  isCapituloVisto(temp: number, cap: number): boolean {
    return this.visualizaciones.some(vis => vis.numeroTemp === temp && vis.numeroCap === cap);
  }

  getCreadores(): string {
    if (!this.serie || !this.serie.creadores) return '';
    return this.serie.creadores.map(c => c.nombrePersona).join(', ');
  }

  getActores(): string {
    if (!this.serie || !this.serie.actores) return '';
    return this.serie.actores.map(a => a.nombrePersona).join(', ');
  }

  volver(): void {
    this.router.navigate(['/']);
  }

  irCatalogo(): void {
    this.router.navigate(['/catalogo', this.userId]);
  }
}
