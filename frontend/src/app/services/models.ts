export interface ApiResponse<T> {
  status: number;
  message: string;
  data: T;
  errorCode?: string;
  timestamp?: string;
}

export interface Capitulo {
  idCap: number;
  numeroCap: number;
  titulo: string;
  descripcion: string;
}

export interface Temporada {
  idTemp: number;
  numeroTemp: number;
  titulo: string;
  capitulos?: Capitulo[];
  numeroCapitulos?: number;
}

export interface Persona {
  idPersona: number;
  nombrePersona: string;
}

export interface Serie {
  idSerie: number;
  titulo: string;
  sinopsis: string;
  tipo: string;
  numeroTemporadas?: number;
  creadores?: Persona[];
  actores?: Persona[];
  temporadas?: Temporada[];
}

export interface Usuario {
  idUsuario: number;
  nombreUsuario: string;
  cuentaBancaria: string;
}

export interface Visualizacion {
  idVisualizacion: number;
  numeroTemp: number;
  numeroCap: number;
}

export interface ProgresoSerie {
  idProgreso: number;
  serie: Serie;
  ultimaTempVista: number;
  ultimoCapVisto: number;
  visualizaciones: Visualizacion[];
}
