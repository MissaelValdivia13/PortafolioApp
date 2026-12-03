import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage)
  },
  {
    path: 'projects',
    loadComponent: () =>
      import('./features/projects/project-list/project-list.page').then((m) => m.ProjectListPage)
  },
  {
    path: 'projects/:slug',
    loadComponent: () =>
      import('./features/projects/project-detail/project-detail.page').then(
        (m) => m.ProjectDetailPage
      )
  },
  {
    path: '**',
    redirectTo: ''
  }
];