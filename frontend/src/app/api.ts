import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
export type Row = Record<string, any>;
export interface DashboardData { date:string; stats:Record<string,number>; today:Row[]; upcoming:Row[]; recentPatients:Row[]; availability:Row[]; distribution:Record<string,number>; }
export type Resource = 'departments'|'doctors'|'patients'|'availability-slots'|'appointments';
export class RestService {
 protected http=inject(HttpClient);
 constructor(protected path:Resource) {}
 list(filters:Record<string,string>={}) { return this.http.get<Row[]>('/api/'+this.path,{params:new HttpParams({fromObject:filters})}); }
 get(id:number) { return this.http.get<Row>('/api/'+this.path+'/'+id); }
 save(body:Row,id?:number) { return id?this.http.put<Row>('/api/'+this.path+'/'+id,body):this.http.post<Row>('/api/'+this.path,body); }
 delete(id:number) { return this.http.delete<void>('/api/'+this.path+'/'+id); }
}
@Injectable({providedIn:'root'}) export class DepartmentService extends RestService { constructor(){super('departments');} }
@Injectable({providedIn:'root'}) export class DoctorService extends RestService { constructor(){super('doctors');} }
@Injectable({providedIn:'root'}) export class PatientService extends RestService { constructor(){super('patients');} }
@Injectable({providedIn:'root'}) export class AvailabilitySlotService extends RestService { constructor(){super('availability-slots');} }
@Injectable({providedIn:'root'}) export class AppointmentService extends RestService {
 constructor(){super('appointments');}
 transition(id:number,action:'cancel'|'complete') { return this.http.post<Row>('/api/appointments/'+id+'/'+action,{}); }
 dashboard() { return this.http.get<DashboardData>('/api/dashboard'); }
}
@Injectable({providedIn:'root'}) export class ApiRegistry {
 private services:Record<Resource,RestService> = {
  departments:inject(DepartmentService),doctors:inject(DoctorService),patients:inject(PatientService),
  'availability-slots':inject(AvailabilitySlotService),appointments:inject(AppointmentService)
 };
 get(resource:Resource) { return this.services[resource]; }
}
export function todayLocal() { const d=new Date(); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); }
export function errorText(e:any):string { return e?.error?.message || (e?.status===0?'Cannot reach the hospital API. Check that the backend is running.':'The operation could not be completed.'); }
