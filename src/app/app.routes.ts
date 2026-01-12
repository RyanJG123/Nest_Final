import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./cards/cards.component').then(m => m.CardsComponent) },
  { path: 'contact', loadComponent: () => import('./pages/contact/contact.component').then(m => m.ContactComponent) },
  { path: 'singleview/:id', loadComponent: () => import('./single-listview/single-listview.component').then(m => m.SingleListviewComponent) },
  { path: '**', redirectTo: '' }
];
