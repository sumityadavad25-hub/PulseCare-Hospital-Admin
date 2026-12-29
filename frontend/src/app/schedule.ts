import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiRegistry, Row, errorText, todayLocal } from './api';
@Component({selector:'app-schedule',standalone:true,imports:[CommonModule,FormsModule,RouterLink],template:`
<div class="page-heading"><div><div class="eyebrow">WORKSPACE / SCHEDULE</div><h1>Daily Schedule</h1><p>Review outpatient visits by date and doctor.</p></div>
 <a class="btn btn-primary" routerLink="/appointments" [queryParams]="{new:'1'}"><i class="bi bi-plus-lg"></i> Book appointment</a></div>
<section class="panel"><div class="list-toolbar"><div><label class="form-label">Schedule date</label><input class="form-control" type="date" [(ngModel)]="date" (ngModelChange)="load()"></div>
 <div><label class="form-label">Doctor</label><select class="form-select" [(ngModel)]="doctorId" (ngModelChange)="load()"><option value="">All doctors</option><option *ngFor="let d of doctors" [value]="d.id">{{d.fullName}}</option></select></div></div>
 <div *ngIf="loading" class="state-panel"><span class="spinner-border spinner-border-sm"></span> Loading schedule…</div>
 <div *ngIf="error" class="alert alert-danger m-3">{{error}} <button class="btn btn-sm btn-outline-danger" (click)="load()">Retry</button></div>
 <div class="table-wrap" *ngIf="!loading&&!error"><table class="table admin-table"><thead><tr><th>Time</th><th>Patient</th><th>Doctor</th><th>Appointment</th><th>Status</th></tr></thead>
 <tbody><tr *ngFor="let a of rows"><td><strong>{{a.startTime | slice:0:5}} – {{a.endTime | slice:0:5}}</strong></td><td>{{a.patientName}}</td><td>{{a.doctorName}}</td><td>{{a.number}}</td><td><span class="status" [class]="'status '+a.status.toLowerCase()">{{a.status}}</span></td></tr></tbody></table>
 <div class="empty-state" *ngIf="!rows.length"><i class="bi bi-calendar2"></i><div>No appointments for this selection.</div></div></div></section>`})
export class ScheduleComponent implements OnInit {
 private api=inject(ApiRegistry); date=todayLocal();doctorId='';doctors:Row[]=[];rows:Row[]=[];loading=false;error='';
 ngOnInit(){this.api.get('doctors').list().subscribe({next:r=>this.doctors=r,error:e=>this.error=errorText(e)});this.load();}
 load(){if(!this.date)return;this.loading=true;this.error='';const filters:Record<string,string>={date:this.date};if(this.doctorId)filters['doctorId']=this.doctorId;
  this.api.get('appointments').list(filters).subscribe({next:r=>{this.rows=r.sort((a,b)=>a.startTime.localeCompare(b.startTime));this.loading=false;},error:e=>{this.error=errorText(e);this.loading=false;}});}
}
