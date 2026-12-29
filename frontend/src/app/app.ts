import { Component, Injectable, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet, Routes } from '@angular/router';
import { DashboardComponent } from './dashboard';
import { ResourceComponent } from './resource';
import { ScheduleComponent } from './schedule';
@Injectable({providedIn:'root'}) export class ToastService {
 message=''; kind='success'; private timer:ReturnType<typeof setTimeout>|undefined;
 show(message:string,kind='success') { this.message=message; this.kind=kind; clearTimeout(this.timer); this.timer=setTimeout(()=>this.message='',4500); }
}
export const routes:Routes=[
 {path:'',component:DashboardComponent},
 ...(['departments','doctors','patients','availability-slots','appointments'] as const).map(resource=>({path:resource,component:ResourceComponent,data:{resource}})),
 {path:'schedule',component:ScheduleComponent},{path:'**',redirectTo:''}
];
@Component({selector:'app-root',standalone:true,imports:[CommonModule,RouterOutlet,RouterLink,RouterLinkActive],template: `
<div class="app-shell">
 <div class="mobile-scrim" *ngIf="menuOpen" (click)="menuOpen=false"></div>
 <aside class="sidebar" [class.open]="menuOpen">
  <a class="brand" routerLink="/" (click)="menuOpen=false"><span class="brand-mark"><i class="bi bi-plus-lg"></i></span><span>PulseCare<small>HOSPITAL ADMIN</small></span></a>
  <div class="nav-caption">WORKSPACE</div>
  <nav class="side-nav">
   <a *ngFor="let item of nav" [routerLink]="item.path" routerLinkActive="selected" [routerLinkActiveOptions]="{exact:item.path==='/'}" (click)="menuOpen=false"><i [class]="'bi '+item.icon"></i><span>{{item.label}}</span><i class="bi bi-chevron-right nav-arrow"></i></a>
  </nav>
  <div class="sidebar-bottom"><div class="side-support"><span class="support-icon"><i class="bi bi-shield-check"></i></span><div>Administration<small>Outpatient workspace</small></div></div></div>
 </aside>
 <div class="main-area">
  <header class="topbar"><button class="menu-toggle" aria-label="Open navigation" (click)="menuOpen=true"><i class="bi bi-list"></i></button>
   <div class="top-title"><i class="bi bi-building"></i><span>Hospital Administration</span></div>
   <div class="top-right"><span class="top-date"><i class="bi bi-calendar3"></i> {{now | date:'EEE, MMM d, y'}}</span><span class="top-divider"></span><span class="avatar">HA</span><span class="admin-name">Hospital Admin<small>Administration</small></span></div>
  </header>
  <main class="content"><router-outlet></router-outlet></main>
 </div>
 <div *ngIf="toast.message" class="toast-note" [class.failure]="toast.kind==='error'" role="status"><i [class]="'bi '+(toast.kind==='error'?'bi-exclamation-circle':'bi-check-circle')"></i> {{toast.message}}</div>
</div>`})
export class AppComponent {
 toast=inject(ToastService); menuOpen=false; now=new Date();
 nav=[{path:'/',label:'Dashboard',icon:'bi-grid-1x2'},{path:'/departments',label:'Departments',icon:'bi-diagram-3'},
 {path:'/doctors',label:'Doctors',icon:'bi-person-vcard'},{path:'/patients',label:'Patients',icon:'bi-people'},
 {path:'/availability-slots',label:'Availability Slots',icon:'bi-calendar-week'},{path:'/appointments',label:'Appointments',icon:'bi-calendar-check'},
 {path:'/schedule',label:'Daily Schedule',icon:'bi-clock-history'}];
}
