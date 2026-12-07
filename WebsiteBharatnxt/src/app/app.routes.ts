import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';
import { HomeComponent } from './home/home.component';
import { AboutusComponent } from './aboutus/aboutus.component';
import { ContactusComponent } from './contactus/contactus.component';
import { DynamicPageComponent } from './cms/public/dynamic-page/dynamic-page.component';
import { adminAuthGuard } from './cms/core/guards/admin-auth.guard';
import { PrivatelimitedComponent } from './privatelimited/privatelimited.component';
import { RofComponent } from './rof/rof.component';
import { OnepersoncompanyComponent } from './onepersoncompany/onepersoncompany.component';
import { LimitedliabilitypartnershipComponent } from './limitedliabilitypartnership/limitedliabilitypartnership.component';
import { SliderComponent } from './slider/slider.component';
import { NidhiCompanyComponent } from "./nidhi-company/nidhi-company.component";
import { Rg1280Component } from './rg1280/rg1280.component';
import { Section8ngoComponent } from './section8ngo/section8ngo.component';

//All Second Services 
import { StartupindiacertificateComponent } from './startupindiacertificate/startupindiacertificate.component';
import { GstcertificateComponent } from './gstcertificate/gstcertificate.component';
import { GemcertificateComponent } from './gemcertificate/gemcertificate.component';
import { TaxexemptioncertificateComponent } from './taxexemptioncertificate/taxexemptioncertificate.component';
import { TrademarkregistrationComponent } from './trademarkregistration/trademarkregistration.component';

import { NsicregistrationComponent } from './nsicregistration/nsicregistration.component';
import { FssailicenseComponent } from './fssailicense/fssailicense.component';
import { IsocertificationComponent } from './isocertification/isocertification.component';
import { GedregistrationComponent } from './gedregistration/gedregistration.component';
import { IeccodeComponent } from './ieccode/ieccode.component';

export const routes: Routes = [
  {
    path: 'admin/login',
    loadComponent: () =>
      import('./cms/admin/admin-login/admin-login.component').then((m) => m.AdminLoginComponent),
  },
  {
    path: 'admin',
    canActivate: [adminAuthGuard],
    loadComponent: () =>
      import('./cms/admin/admin-layout/admin-layout.component').then((m) => m.AdminLayoutComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./cms/admin/dashboard/admin-dashboard.component').then((m) => m.AdminDashboardComponent),
      },
      {
        path: 'pages',
        loadComponent: () =>
          import('./cms/admin/pages/admin-pages.component').then((m) => m.AdminPagesComponent),
      },
      {
        path: 'builder/:id',
        loadComponent: () =>
          import('./cms/admin/builder/admin-page-builder.component').then((m) => m.AdminPageBuilderComponent),
      },
      {
        path: 'pages/:id/versions',
        loadComponent: () =>
          import('./cms/admin/versions/admin-versions.component').then((m) => m.AdminVersionsComponent),
      },
      {
        path: 'templates',
        loadComponent: () =>
          import('./cms/admin/templates/admin-templates.component').then((m) => m.AdminTemplatesComponent),
      },
      {
        path: 'media',
        loadComponent: () =>
          import('./cms/admin/media/admin-media.component').then((m) => m.AdminMediaComponent),
      },
      {
        path: 'menus',
        loadComponent: () =>
          import('./cms/admin/menus/admin-menus.component').then((m) => m.AdminMenusComponent),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./cms/admin/settings/admin-settings.component').then((m) => m.AdminSettingsComponent),
      },
    ],
  },
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: '',
        component: DynamicPageComponent,
        data: { slug: 'home' },
      },
      {
        path: 'static-home',
        component: HomeComponent,
      },
      {
        path: 'aboutus',
        component: DynamicPageComponent,
        data: { slug: 'aboutus' },
      },
      {
        path: 'static-aboutus',
        component: AboutusComponent,
      },
      {
        path: 'contactus',
        component: ContactusComponent,
      },

      {
        path: 'privatelimited',
        component: PrivatelimitedComponent,
      },

      {
        path: 'rof',
        component: RofComponent,
      },

      {
        path: 'limitedliabilitypartnership',
        component: LimitedliabilitypartnershipComponent,
      },
      {
        path: 'onepersoncompany',
        component: OnepersoncompanyComponent,
      },
      {
        path: 'slider',
        component: SliderComponent,
      },
      {
        path: 'nidhi-company',
        component: NidhiCompanyComponent,
      },
      {
        path: 'rg1280',
        component: Rg1280Component
      },
      {
        path: 'section8ngo',
        component: Section8ngoComponent
      },



      //All Second Services 
      {
        path: 'startupindiacertificate',
        component: StartupindiacertificateComponent
      },

      {
        path: 'gstcertificate',
        component: GstcertificateComponent
      },

      {
        path: 'gemcertificate',
        component: GemcertificateComponent
      },

      {
        path: 'taxexemptioncertificate',
        component: TaxexemptioncertificateComponent
      },

      {
        path: 'trademarkregistration',
        component: TrademarkregistrationComponent
      },

      {
        path: 'fssailicense',
        component: FssailicenseComponent
      },

      {
        path: 'ieccode',
        component: IeccodeComponent
      },

      {
        path: 'nsicregistration',
        component: NsicregistrationComponent
      },

      {
        path: 'isocertification',
        component: IsocertificationComponent
      },

      {
        path: 'gedregistration',
        component: GedregistrationComponent
      },
      {
        path: 'p/:slug',
        component: DynamicPageComponent
      },
      {
        path: ':slug',
        component: DynamicPageComponent
      },

    ],
  },
];
