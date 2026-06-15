import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { CatalogComponent } from './components/catalog/catalog.component';
import { SerieDetailComponent } from './components/serie-detail/serie-detail.component';

export const ROUTES: Routes = [
  { path: '', component: HomeComponent },
  { path: 'catalogo/:usuarioId', component: CatalogComponent },
  { path: 'serie/:serieId', component: SerieDetailComponent },
  { path: '**', redirectTo: '' }
];
