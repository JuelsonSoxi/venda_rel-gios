import { Routes } from '@angular/router';
import { administradorGuard, clienteGuard } from './core/auth.guards';
import { AdminPageComponent } from './features/admin/admin-page.component';
import { AuthPageComponent } from './features/auth/auth-page.component';
import { ClientPageComponent } from './features/client/client-page.component';
import { StorefrontComponent } from './features/storefront/storefront.component';

export const routes: Routes = [
  { path: '', component: StorefrontComponent, title: 'Tempus Luanda — Relógios com carácter' },
  { path: 'colecao', component: StorefrontComponent, title: 'Coleção completa — Tempus Luanda' },
  { path: 'entrar', component: AuthPageComponent, title: 'Entrar — Tempus Luanda' },
  { path: 'registar', component: AuthPageComponent, title: 'Criar conta — Tempus Luanda' },
  { path: 'conta', component: ClientPageComponent, canActivate: [clienteGuard], title: 'A minha conta — Tempus Luanda' },
  { path: 'admin', component: AdminPageComponent, canActivate: [administradorGuard], title: 'Gestão — Tempus Luanda' },
  { path: '**', redirectTo: '' },
];
