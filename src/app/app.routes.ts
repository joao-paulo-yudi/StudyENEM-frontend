import { Routes } from '@angular/router';
import { authGuard, landingGuard, loginGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  // Páginas públicas, abertas sem login e indexáveis: a inicial, as questões oficiais do ENEM e os materiais.
  { path: '', pathMatch: 'full', canActivate: [landingGuard], title: 'EstudEnem — simulados do ENEM com nota TRI e plano de estudos',
    loadComponent: () => import('./features/inicio/inicio.component').then(m => m.InicioComponent) },
  { path: 'enem',        loadComponent: () => import('./features/enem/enem-lista.component').then(m => m.EnemListaComponent) },
  { path: 'enem/:ano',   loadComponent: () => import('./features/enem/enem-lista.component').then(m => m.EnemListaComponent) },
  { path: 'enem/:ano/questao/:slug', loadComponent: () => import('./features/enem/enem-questao.component').then(m => m.EnemQuestaoComponent) },
  // Materiais de estudo da plataforma e a explicação do método: também públicos.
  { path: 'materiais',   loadComponent: () => import('./features/materiais/materiais-lista.component').then(m => m.MateriaisListaComponent) },
  { path: 'materiais/:codigo', loadComponent: () => import('./features/materiais/material.component').then(m => m.MaterialComponent) },
  { path: 'como-funciona', title: 'Como funciona: Learning Analytics, TRI e diagnóstico de habilidades | EstudEnem',
    loadComponent: () => import('./features/como-funciona/como-funciona.component').then(m => m.ComoFuncionaComponent) },
  { path: 'login',       canActivate: [loginGuard], title: 'Entrar', loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent) },
  { path: 'home',        canActivate: [authGuard], title: 'Início', loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent) },
  { path: 'simulado',    canActivate: [authGuard], title: 'Simulado', loadComponent: () => import('./features/simulado/simulado-config.component').then(m => m.SimuladoConfigComponent) },
  { path: 'simulado/run',canActivate: [authGuard], title: 'Simulado', loadComponent: () => import('./features/simulado/simulado-run.component').then(m => m.SimuladoRunComponent) },
  { path: 'resultado/:id',canActivate: [authGuard], title: 'Resultado', loadComponent: () => import('./features/resultado/resultado.component').then(m => m.ResultadoComponent) },
  { path: 'plano',       canActivate: [authGuard], title: 'Plano de estudos', loadComponent: () => import('./features/plano/plano.component').then(m => m.PlanoComponent) },
  { path: 'desempenho',  canActivate: [authGuard], title: 'Desempenho', loadComponent: () => import('./features/desempenho/desempenho.component').then(m => m.DesempenhoComponent) },
  { path: 'questoes',    canActivate: [authGuard], title: 'Banco de questões', loadComponent: () => import('./features/questoes/questoes.component').then(m => m.QuestoesComponent) },
  { path: 'conta',       canActivate: [authGuard], title: 'Conta e privacidade', loadComponent: () => import('./features/conta/conta.component').then(m => m.ContaComponent) },
  // Documentos legais: públicos, abertos também sem login.
  { path: 'legal',       redirectTo: 'legal/privacidade', pathMatch: 'full' },
  { path: 'legal/:doc',  title: 'Documentos legais', loadComponent: () => import('./features/legal/legal.component').then(m => m.LegalComponent) },
  { path: 'privacidade', redirectTo: 'legal/privacidade' },
  { path: 'termos',      redirectTo: 'legal/termos' },
  { path: '**', redirectTo: 'home' }
];
