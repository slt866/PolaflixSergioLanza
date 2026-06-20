import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Serie } from '../../services/models';
import { SerieService } from '../../services/serie.service';
import { UsuarioService } from '../../services/usuario.service';
import { UsuarioSeriesService } from '../../services/usuario-series.service';
import { HeaderComponent } from '../header/header.component';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, HeaderComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  userName = '';
  userId = environment.userId;
  
  seriesPendientes: Serie[] = [];
  seriesEmpezadas: Serie[] = [];
  seriesTerminadas: Serie[] = [];
  
  loading = true;
  errorMessage = '';

  constructor(
    private serieService: SerieService,
    private usuarioService: UsuarioService,
    private usuarioSeriesService: UsuarioSeriesService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUsuario();
    this.loadAllSeries();
    this.usuarioSeriesService.progresoChanged$.subscribe(() => this.loadAllSeries());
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

  loadAllSeries(): void {
    if (!this.userId) {
      this.loading = false;
      this.errorMessage = 'Usuario no válido.';
      return;
    }

    this.loading = true;
    forkJoin({
      pendientes: this.usuarioSeriesService.getSeriesPendientes(this.userId),
      empezadas: this.usuarioSeriesService.getSeriesEmpezadas(this.userId),
      terminadas: this.usuarioSeriesService.getSeriesTerminadas(this.userId)
    }).subscribe({
      next: ({ pendientes, empezadas, terminadas }) => {
        this.seriesPendientes = pendientes;
        this.seriesEmpezadas = empezadas;
        this.seriesTerminadas = terminadas;
        this.loading = false;
        this.errorMessage = '';
      },
      error: error => {
        this.errorMessage = error;
        this.loading = false;
      }
    });
  }

  viewSerieDetail(serie: Serie): void {
    this.router.navigate(['/serie', serie.idSerie]);
  }

  isSerieInPendientes(serie: Serie): boolean {
    return this.seriesPendientes.some(s => s.idSerie === serie.idSerie);
  }

  isSerieInEmpezadas(serie: Serie): boolean {
    return this.seriesEmpezadas.some(s => s.idSerie === serie.idSerie);
  }

  isSerieInTerminadas(serie: Serie): boolean {
    return this.seriesTerminadas.some(s => s.idSerie === serie.idSerie);
  }
}
