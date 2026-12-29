import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AppointmentService, DashboardData, errorText } from './api';
@Component({selector:'app-dashboard',standalone:true,imports:[CommonModule,RouterLink],template:`
<div class="page-heading"><div><div class="eyebrow">WORKSPACE OVERVIEW</div><h1>Dashboard</h1><p>Hospital activity and outpatient appointments at a glance.</p></div>
 <button class="btn btn-outline-primary" (click)="load()"><i class="bi bi-arrow-clockwise"></i> Refresh</button></div>
<div *ngIf="loading" class="state-panel"><span class="spinner-border spinner-border-sm"></span> Loading dashboard…</div>
<div *ngIf="error" class="alert alert-danger">{{error}} <button class="btn btn-sm btn-outline-danger" (click)="load()">Retry</button></div>
<ng-container *ngIf="data && !loading">
 <section class="welcome-banner"><div class="banner-copy"><span class="banner-tag"><i class="bi bi-activity"></i> HOSPITAL WORKSPACE</span>
  <h2>Care starts with a clear schedule.</h2><p>Manage appointments, monitor availability and keep patient administration moving.</p>
  <a class="btn btn-primary" routerLink="/appointments" [queryParams]="{new:'1'}"><i class="bi bi-plus-lg"></i> Book appointment</a>
 </div>
 <svg class="banner-art" viewBox="0 0 270 180" aria-hidden="true">
  <circle cx="150" cy="88" r="78" fill="#c6e6f2" opacity=".65"/><circle cx="150" cy="88" r="60" fill="none" stroke="#a1d7e4" stroke-width="1.5" stroke-dasharray="4 5"/>
  <g transform="rotate(-9 128 88)"><rect x="78" y="38" width="96" height="114" rx="13" fill="#80b5ce" opacity=".45" transform="translate(5 5)"/><rect x="78" y="38" width="96" height="114" rx="13" fill="white" stroke="#9bcddd" stroke-width="1.5"/><path d="M78 53q0-15 15-15h66q15 0 15 15v14H78z" fill="#3c88b4"/><path d="M99 32v17m54-17v17" stroke="#285c86" stroke-width="6" stroke-linecap="round"/><g fill="#b9dce9"><rect x="93" y="79" width="15" height="13" rx="3"/><rect x="118" y="79" width="15" height="13" rx="3"/><rect x="143" y="79" width="15" height="13" rx="3"/><rect x="93" y="102" width="15" height="13" rx="3"/><rect x="118" y="102" width="15" height="13" rx="3"/></g></g>
  <g transform="rotate(8 190 116)"><rect x="164" y="88" width="55" height="55" rx="15" fill="#187e86"/><path d="M191 100v30m-15-15h30" stroke="white" stroke-width="8" stroke-linecap="round"/></g>
  <g fill="#69a9bf"><circle cx="58" cy="60" r="4"/><circle cx="224" cy="56" r="3"/><circle cx="62" cy="130" r="3"/></g>
 </svg></section>
 <div class="section-line"><h2>Hospital overview</h2><span>Live database totals</span></div>
 <section class="stats-grid">
  <a *ngFor="let stat of statItems" class="stat-card" [routerLink]="stat.link"><span class="stat-icon" [class]=" 'stat-icon '+stat.color"><i [class]="'bi '+stat.icon"></i></span>
   <div><span class="stat-label">{{stat.label}}</span><strong>{{data.stats[stat.key]}}</strong></div></a>
 </section>
 <div class="dashboard-grid">
  <section class="panel appointments-panel"><div class="panel-head"><div><h2>Today's appointments</h2><p>Patient visits scheduled for today</p></div><a routerLink="/schedule" class="text-link">Schedule <i class="bi bi-arrow-right"></i></a></div>
   <div class="table-wrap"><table class="table admin-table"><thead><tr><th>Patient</th><th>Doctor</th><th>Time</th><th>Status</th></tr></thead><tbody>
    <tr *ngFor="let a of data.today"><td><strong>{{a.patientName}}</strong><small>{{a.number}}</small></td><td>{{a.doctorName}}</td><td>{{a.startTime | slice:0:5}}</td><td><span class="status" [class]=" 'status '+a.status.toLowerCase()">{{a.status}}</span></td></tr>
   </tbody></table><div *ngIf="!data.today.length" class="empty-state">No appointments scheduled for today.</div></div>
  </section>
  <section class="panel"><div class="panel-head"><div><h2>Doctor availability</h2><p>Available slots in the next 7 days</p></div><a class="text-link" routerLink="/availability-slots">View all <i class="bi bi-arrow-right"></i></a></div>
   <div class="availability-row" *ngFor="let d of data.availability | slice:0:5"><span class="initials">{{d.doctorName | slice:0:1}}</span><div><strong>{{d.doctorName}}</strong><small>{{d.departmentName}}</small></div><span class="slot-count">{{d.available}} slots</span></div>
   <div *ngIf="!data.availability.length" class="empty-state">No active doctors registered.</div>
  </section>
  <section class="panel"><div class="panel-head"><div><h2>Upcoming appointments</h2><p>Booked visits ahead</p></div><a class="text-link" routerLink="/appointments">View all <i class="bi bi-arrow-right"></i></a></div>
   <div class="simple-row" *ngFor="let a of data.upcoming | slice:0:4"><div><strong>{{a.patientName}}</strong><small>{{a.doctorName}}</small></div><span>{{a.date}} · {{a.startTime | slice:0:5}}</span></div>
   <div *ngIf="!data.upcoming.length" class="empty-state">No upcoming appointments.</div>
  </section>
  <section class="panel"><div class="panel-head"><div><h2>Appointment status</h2><p>Distribution across all visits</p></div></div>
   <div class="distribution" *ngFor="let key of statuses"><div><strong>{{key}}</strong><span>{{data.distribution[key]}}</span></div><div class="progress"><div class="progress-bar" [class]=" 'progress-bar '+key.toLowerCase()" [style.width.%]="percentage(key)"></div></div></div>
  </section>
  <section class="panel"><div class="panel-head"><div><h2>Recent patients</h2><p>Latest registrations</p></div><a class="text-link" routerLink="/patients">View all <i class="bi bi-arrow-right"></i></a></div>
   <div class="simple-row" *ngFor="let p of data.recentPatients"><div><strong>{{p.fullName}}</strong><small>{{p.code}}</small></div><span class="status booked">Registered</span></div><div *ngIf="!data.recentPatients.length" class="empty-state">No patients registered yet.</div>
  </section>
  <section class="panel"><div class="panel-head"><div><h2>Quick actions</h2><p>Common administration tasks</p></div></div>
   <div class="quick-actions"><a routerLink="/patients" [queryParams]="{new:'1'}"><i class="bi bi-person-plus"></i> Register patient</a><a routerLink="/availability-slots" [queryParams]="{new:'1'}"><i class="bi bi-calendar-plus"></i> Create slot</a><a routerLink="/doctors" [queryParams]="{new:'1'}"><i class="bi bi-person-vcard"></i> Add doctor</a><a routerLink="/schedule"><i class="bi bi-clock-history"></i> Daily schedule</a></div>
  </section>
 </div>
</ng-container>`})
export class DashboardComponent implements OnInit {
 private api=inject(AppointmentService); data:DashboardData|null=null; loading=false; error=''; statuses=['BOOKED','COMPLETED','CANCELLED'];
 statItems=[
 {key:'departments',label:'Departments',icon:'bi-diagram-3',color:'blue',link:'/departments'},
 {key:'doctors',label:'Doctors',icon:'bi-person-vcard',color:'teal',link:'/doctors'},
 {key:'patients',label:'Registered patients',icon:'bi-people',color:'violet',link:'/patients'},
 {key:'appointments',label:'Total appointments',icon:'bi-calendar-check',color:'amber',link:'/appointments'},
 {key:'today',label:"Today's appointments",icon:'bi-calendar3',color:'blue',link:'/schedule'},
 {key:'available',label:'Available slots',icon:'bi-calendar-plus',color:'teal',link:'/availability-slots'},
 {key:'booked',label:'Booked slots',icon:'bi-calendar2-check',color:'violet',link:'/availability-slots'},
 {key:'cancelled',label:'Cancelled visits',icon:'bi-calendar-x',color:'rose',link:'/appointments'}];
 ngOnInit(){this.load();}
 load(){this.loading=true;this.error='';this.api.dashboard().subscribe({next:d=>{this.data=d;this.loading=false;},error:e=>{this.error=errorText(e);this.loading=false;}});}
 percentage(key:string){return this.data?.stats['appointments']?100*this.data.distribution[key]/this.data.stats['appointments']:0;}
}
