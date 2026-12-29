import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormsModule, ReactiveFormsModule, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Observable } from 'rxjs';
import { ApiRegistry, AppointmentService, Resource, Row, errorText, todayLocal } from './api';
import { ToastService } from './app';
type Field={key:string;label:string;type?:string;required?:boolean;options?:string[];max?:number};
type Column={key:string;label:string};
const config:Record<Resource,{title:string;singular:string;icon:string;description:string;fields:Field[];columns:Column[]}>={
 departments:{title:'Departments',singular:'department',icon:'bi-diagram-3',description:'Organize hospital departments and locations.',
 fields:[{key:'name',label:'Department name',required:true,max:120},{key:'code',label:'Department code',required:true,max:30},{key:'location',label:'Location',required:true,max:120},{key:'active',label:'Active',type:'checkbox'}],
 columns:[{key:'name',label:'Department'},{key:'code',label:'Code'},{key:'location',label:'Location'},{key:'active',label:'Status'}]},
 doctors:{title:'Doctors',singular:'doctor',icon:'bi-person-vcard',description:'Manage the doctor directory and department assignments.',
 fields:[{key:'code',label:'Doctor code',required:true,max:30},{key:'fullName',label:'Full name',required:true,max:120},{key:'qualification',label:'Qualification',required:true,max:120},{key:'phone',label:'Phone',type:'tel',required:true},{key:'email',label:'Email',type:'email',required:true},{key:'departmentId',label:'Department',type:'select',required:true},{key:'active',label:'Active',type:'checkbox'}],
 columns:[{key:'fullName',label:'Doctor'},{key:'code',label:'Code'},{key:'departmentName',label:'Department'},{key:'qualification',label:'Qualification'},{key:'active',label:'Status'}]},
 patients:{title:'Patients',singular:'patient',icon:'bi-people',description:'Register patients and review their appointment history.',
 fields:[{key:'code',label:'Patient code',required:true,max:30},{key:'fullName',label:'Full name',required:true,max:120},{key:'dateOfBirth',label:'Date of birth',type:'date',required:true},{key:'gender',label:'Gender',type:'select',required:true,options:['Male','Female','Other','Prefer not to say']},{key:'phone',label:'Phone',type:'tel',required:true},{key:'email',label:'Email',type:'email',required:true},{key:'address',label:'Address',required:true,max:300},{key:'active',label:'Active',type:'checkbox'}],
 columns:[{key:'fullName',label:'Patient'},{key:'code',label:'Code'},{key:'dateOfBirth',label:'Date of birth'},{key:'phone',label:'Phone'},{key:'active',label:'Status'}]},
 'availability-slots':{title:'Availability Slots',singular:'availability slot',icon:'bi-calendar-week',description:'Plan doctor availability and manage time slots.',
 fields:[{key:'doctorId',label:'Doctor',type:'select',required:true},{key:'date',label:'Date',type:'date',required:true},{key:'startTime',label:'Start time',type:'time',required:true},{key:'endTime',label:'End time',type:'time',required:true},{key:'status',label:'Status',type:'select',required:true,options:['AVAILABLE','UNAVAILABLE']}],
 columns:[{key:'doctorName',label:'Doctor'},{key:'date',label:'Date'},{key:'startTime',label:'Start'},{key:'endTime',label:'End'},{key:'status',label:'Status'}]},
 appointments:{title:'Appointments',singular:'appointment',icon:'bi-calendar-check',description:'Book, reschedule and manage outpatient visits.',
 fields:[{key:'patientId',label:'Patient',type:'select',required:true},{key:'departmentId',label:'Department',type:'select',required:true},{key:'doctorId',label:'Doctor',type:'select',required:true},{key:'date',label:'Appointment date',type:'date',required:true},{key:'slotId',label:'Available time slot',type:'select',required:true},{key:'reason',label:'Reason for visit',type:'textarea',required:true,max:250}],
 columns:[{key:'number',label:'Appointment'},{key:'patientName',label:'Patient'},{key:'doctorName',label:'Doctor'},{key:'date',label:'Date'},{key:'startTime',label:'Time'},{key:'status',label:'Status'}]}
};
@Component({selector:'app-resource',standalone:true,imports:[CommonModule,FormsModule,ReactiveFormsModule],template:`
<div class="page-heading"><div><div class="eyebrow">ADMINISTRATION / {{cfg.title | uppercase}}</div><h1>{{cfg.title}}</h1><p>{{cfg.description}}</p></div>
 <button class="btn btn-primary" (click)="open()"><i class="bi bi-plus-lg"></i> {{resource==='appointments'?'Book appointment':'Add '+cfg.singular}}</button></div>
<section class="panel list-panel">
 <div class="list-toolbar"><div class="search-box"><i class="bi bi-search"></i><input aria-label="Search records" placeholder="Search {{cfg.title.toLowerCase()}}…" [(ngModel)]="search" (ngModelChange)="page=1"></div>
  <select *ngIf="resource==='doctors'" class="form-select filter-select" aria-label="Filter department" [(ngModel)]="departmentFilter" (ngModelChange)="page=1"><option value="">All departments</option><option *ngFor="let d of refs.departments" [value]="d.id">{{d.name}}</option></select>
  <select *ngIf="resource==='appointments'||resource==='availability-slots'" class="form-select filter-select" aria-label="Filter doctor" [(ngModel)]="doctorFilter" (ngModelChange)="page=1"><option value="">All doctors</option><option *ngFor="let d of refs.doctors" [value]="d.id">{{d.fullName}}</option></select>
  <select *ngIf="resource==='appointments'" class="form-select filter-select" aria-label="Filter patient" [(ngModel)]="patientFilter" (ngModelChange)="page=1"><option value="">All patients</option><option *ngFor="let p of refs.patients" [value]="p.id">{{p.fullName}}</option></select>
  <input *ngIf="resource==='appointments'||resource==='availability-slots'" class="form-control filter-select" type="date" aria-label="Filter date" [(ngModel)]="dateFilter" (ngModelChange)="page=1">
  <select *ngIf="resource==='appointments'||resource==='availability-slots'" class="form-select filter-select" aria-label="Filter status" [(ngModel)]="statusFilter" (ngModelChange)="page=1"><option value="">All statuses</option><option *ngFor="let s of statusOptions" [value]="s">{{s}}</option></select>
  <button class="btn btn-outline-primary" aria-label="Refresh records" (click)="load()"><i class="bi bi-arrow-clockwise"></i></button>
 </div>
 <div *ngIf="loading" class="state-panel"><span class="spinner-border spinner-border-sm"></span> Loading records…</div>
 <div *ngIf="error" class="alert alert-danger m-3">{{error}} <button class="btn btn-sm btn-outline-danger" (click)="load()">Retry</button></div>
 <div class="table-wrap" *ngIf="!loading && !error"><table class="table admin-table"><thead><tr><th *ngFor="let c of cfg.columns">{{c.label}}</th><th class="text-end">Actions</th></tr></thead>
  <tbody><tr *ngFor="let row of visible"><td *ngFor="let c of cfg.columns;let first=first">
   <span *ngIf="c.key==='status'||c.key==='active';else value" class="status" [class]=" 'status '+badge(row[c.key])">{{c.key==='active'?(row.active?'Active':'Inactive'):row.status}}</span>
   <ng-template #value><strong *ngIf="first;else plain">{{format(row[c.key],c.key)}}</strong><ng-template #plain>{{format(row[c.key],c.key)}}</ng-template></ng-template>
  </td><td><div class="row-actions">
   <button class="icon-button" title="View details" aria-label="View details" (click)="details(row)"><i class="bi bi-eye"></i></button>
   <button *ngIf="canEdit(row)" class="icon-button" title="Edit" aria-label="Edit" (click)="open(row)"><i class="bi bi-pencil"></i></button>
   <button *ngIf="resource==='appointments' && row.status==='BOOKED'" class="icon-button" title="Mark completed" aria-label="Mark completed" (click)="confirm(row,'complete')"><i class="bi bi-check2-circle"></i></button>
   <button *ngIf="resource!=='appointments'||row.status==='BOOKED'" class="icon-button danger" [title]="resource==='appointments'?'Cancel appointment':'Delete'" [attr.aria-label]="resource==='appointments'?'Cancel appointment':'Delete'" (click)="confirm(row,'delete')"><i [class]="'bi '+(resource==='appointments'?'bi-x-circle':'bi-trash3')"></i></button>
  </div></td></tr></tbody></table>
  <div class="empty-state" *ngIf="!filtered.length"><i class="bi bi-inbox"></i><div>No matching records found.</div><small>Try changing your filters or add a new record.</small></div>
 </div>
 <div class="pagination-bar" *ngIf="!loading && !error"><span>{{filtered.length}} records · Page {{page}} of {{pages}}</span><div><button class="btn btn-sm btn-outline-primary" [disabled]="page<=1" (click)="page=page-1">Previous</button> <button class="btn btn-sm btn-outline-primary" [disabled]="page>=pages" (click)="page=page+1">Next</button></div></div>
</section>
<div class="modal-layer" *ngIf="modal" (click)="close()"><section class="dialog" role="dialog" aria-modal="true" [attr.aria-label]="modal+' '+cfg.singular" (click)="$event.stopPropagation()">
 <div class="dialog-head"><div><div class="eyebrow">{{cfg.title | uppercase}}</div><h2>{{modal==='form'?(editing?'Edit ':'Add ')+cfg.singular:modal==='detail'?'Record details':'Confirm action'}}</h2></div><button class="icon-button" aria-label="Close dialog" (click)="close()"><i class="bi bi-x-lg"></i></button></div>
 <ng-container *ngIf="modal==='form'"><div *ngIf="refLoading" class="state-panel">Loading form options…</div>
  <form *ngIf="!refLoading" [formGroup]="form" (ngSubmit)="submit()"><div class="form-grid">
   <div *ngFor="let f of cfg.fields" [class.full-field]="f.type==='textarea' || f.type==='checkbox'">
    <label class="form-label" [for]="f.key">{{f.label}} <span *ngIf="f.required" class="required">*</span></label>
    <ng-container [ngSwitch]="f.type">
     <select *ngSwitchCase="'select'" class="form-select" [id]="f.key" [formControlName]="f.key" [attr.disabled]="editing && resource==='appointments' && f.key==='patientId'?true:null">
      <option [ngValue]="null">Select {{f.label.toLowerCase()}}</option><option *ngFor="let o of options(f)" [ngValue]="o.value">{{o.label}}</option></select>
     <input *ngSwitchCase="'checkbox'" class="form-check-input ms-2" type="checkbox" [id]="f.key" [formControlName]="f.key">
     <textarea *ngSwitchCase="'textarea'" class="form-control" [id]="f.key" [formControlName]="f.key" rows="3"></textarea>
     <input *ngSwitchDefault class="form-control" [id]="f.key" [type]="f.type||'text'" [formControlName]="f.key" [attr.max]="f.key==='dateOfBirth'?today: f.key==='date' ? null:null" [attr.min]="f.key==='date'?today:null">
    </ng-container>
    <small class="field-error" *ngIf="form.get(f.key)?.invalid && form.get(f.key)?.touched">Please enter a valid {{f.label.toLowerCase()}}.</small>
   </div>
  </div><div *ngIf="formError" class="alert alert-danger mt-3">{{formError}}</div>
  <div class="dialog-footer"><button type="button" class="btn btn-outline-primary" (click)="close()">Cancel</button><button type="submit" class="btn btn-primary" [disabled]="saving">{{saving?'Saving…':editing?'Save changes':'Confirm '+cfg.singular}}</button></div></form>
 </ng-container>
 <ng-container *ngIf="modal==='detail' && selected"><dl class="detail-list"><ng-container *ngFor="let entry of detailEntries"><dt>{{entry[0]}}</dt><dd>{{entry[1]}}</dd></ng-container></dl>
  <div *ngIf="resource==='patients'"><h3 class="h6">Appointment history</h3><div class="simple-row" *ngFor="let a of history"><div><strong>{{a.number}}</strong><small>{{a.doctorName}} · {{a.date}}</small></div><span class="status" [class]="'status '+badge(a.status)">{{a.status}}</span></div><div class="empty-state" *ngIf="!history.length">No appointment history.</div></div>
 </ng-container>
 <ng-container *ngIf="modal==='confirm'"><p>{{confirmAction==='complete'?'Mark this appointment as completed?':resource==='appointments'?'Cancel this appointment and release its slot?':'Delete this record? This action cannot be undone.'}}</p>
  <div *ngIf="formError" class="alert alert-danger">{{formError}}</div><div class="dialog-footer"><button class="btn btn-outline-primary" (click)="close()">Go back</button><button class="btn btn-danger" [disabled]="saving" (click)="execute()">{{saving?'Working…':'Confirm'}}</button></div></ng-container>
</section></div>`})
export class ResourceComponent implements OnInit {
 private route=inject(ActivatedRoute); private api=inject(ApiRegistry); private appointments=inject(AppointmentService); private fb=inject(UntypedFormBuilder); private toast=inject(ToastService);
 resource:Resource='departments'; cfg=config.departments; rows:Row[]=[]; refs:Record<string,Row[]>={departments:[],doctors:[],patients:[],'availability-slots':[]};
 search=''; departmentFilter='';doctorFilter='';patientFilter='';dateFilter='';statusFilter='';page=1;size=10;loading=false;error='';modal='';editing:Row|null=null;selected:Row|null=null;history:Row[]=[];form:UntypedFormGroup=this.fb.group({});formError='';saving=false;refLoading=false;confirmAction='';today=todayLocal();
 ngOnInit(){
  this.route.data.subscribe(d=>{this.resource=d['resource'];this.cfg=config[this.resource];this.load();this.loadRefs(false);});
  this.route.queryParamMap.subscribe(q=>{if(q.get('new')==='1')this.open();});
 }
 load(){this.loading=true;this.error='';this.api.get(this.resource).list().subscribe({next:r=>{this.rows=r;this.loading=false;this.page=1;},error:e=>{this.error=errorText(e);this.loading=false;}});}
 loadRefs(forModal:boolean){
  if(forModal)this.refLoading=true;
  forkJoin({departments:this.api.get('departments').list(),doctors:this.api.get('doctors').list(),patients:this.api.get('patients').list(),slots:this.api.get('availability-slots').list()}).subscribe({
   next:r=>{this.refs={departments:r.departments,doctors:r.doctors,patients:r.patients,'availability-slots':r.slots};this.refLoading=false;},
   error:e=>{this.refLoading=false;this.toast.show(errorText(e),'error');if(forModal)this.formError=errorText(e);}
  });
 }
 get filtered(){return this.rows.filter(r=>{
  const q=this.search.trim().toLowerCase();return (!q||Object.values(r).some(v=>String(v).toLowerCase().includes(q))) &&
   (!this.departmentFilter||String(r.departmentId)===this.departmentFilter)&&(!this.doctorFilter||String(r.doctorId)===this.doctorFilter)&&
   (!this.patientFilter||String(r.patientId)===this.patientFilter)&&(!this.dateFilter||r.date===this.dateFilter)&&(!this.statusFilter||r.status===this.statusFilter);
 });}
 get pages(){return Math.max(1,Math.ceil(this.filtered.length/this.size));}
 get visible(){return this.filtered.slice((this.page-1)*this.size,this.page*this.size);}
 get statusOptions(){return this.resource==='appointments'?['BOOKED','COMPLETED','CANCELLED']:['AVAILABLE','BOOKED','UNAVAILABLE'];}
 badge(v:any){return v===true?'available':v===false?'unavailable':String(v).toLowerCase();}
 format(v:any,key:string){return v==null?'—':key.endsWith('Time')?String(v).slice(0,5):String(v);}
 canEdit(r:Row){return this.resource==='appointments'?r.status==='BOOKED':this.resource==='availability-slots'?r.status!=='BOOKED':true;}
 open(row:Row|null=null){
  this.editing=row;this.selected=null;this.modal='form';this.formError='';
  const controls:Record<string,any>={};
  for(const f of this.cfg.fields){
   const validators=[];if(f.required)validators.push(Validators.required);if(f.type==='email')validators.push(Validators.email);
   if(f.max)validators.push(Validators.maxLength(f.max));if(f.key==='phone')validators.push(Validators.pattern(/^(?=(?:[^0-9]*[0-9]){7,15}[^0-9]*$)[+0-9 ()-]{7,25}$/));
   if(f.key==='code')validators.push(Validators.pattern(/^[A-Za-z0-9_-]+$/));
   controls[f.key]=[row?.[f.key]??(f.key==='active'?true:f.key==='status'?'AVAILABLE':f.key==='date'&&this.resource==='appointments'?this.today:null),validators];
  }
  if(row && this.resource==='appointments'){const doc=this.refs.doctors.find(d=>d.id===row.doctorId);controls['departmentId'][0]=doc?.departmentId??null;}
  this.form=this.fb.group(controls);
  if(this.resource==='appointments'){
   this.form.get('departmentId')?.valueChanges.subscribe(()=>{this.form.patchValue({doctorId:null,slotId:null},{emitEvent:false});});
   this.form.get('doctorId')?.valueChanges.subscribe(()=>{this.form.get('slotId')?.setValue(null,{emitEvent:false});});
   this.form.get('date')?.valueChanges.subscribe(()=>{this.form.get('slotId')?.setValue(null,{emitEvent:false});});
  }
  this.loadRefs(true);
 }
 options(f:Field):{value:any;label:string}[]{
  if(f.options)return f.options.map(v=>({value:v,label:v}));
  if(f.key==='departmentId')return this.refs.departments.filter(d=>d.active||d.id===this.form.value.departmentId).map(d=>({value:d.id,label:d.name}));
  if(f.key==='patientId')return this.refs.patients.filter(p=>p.active||p.id===this.form.value.patientId).map(p=>({value:p.id,label:p.fullName+' · '+p.code}));
  if(f.key==='doctorId')return this.refs.doctors.filter(d=>d.active && (this.resource!=='appointments'||d.departmentId===this.form.value.departmentId)).map(d=>({value:d.id,label:d.fullName}));
  if(f.key==='slotId')return this.refs['availability-slots'].filter(s=>s.doctorId===this.form.value.doctorId && s.date===this.form.value.date && (s.status==='AVAILABLE'||s.id===this.editing?.['slotId'])).sort((a,b)=>a.startTime.localeCompare(b.startTime)).map(s=>({value:s.id,label:s.startTime.slice(0,5)+' – '+s.endTime.slice(0,5)}));
  return [];
 }
 submit(){this.form.markAllAsTouched();if(this.form.invalid||this.saving)return;this.saving=true;this.formError='';
  const body={...this.form.getRawValue()};if(this.resource==='appointments'){delete body.departmentId;delete body.doctorId;delete body.date;}
  this.api.get(this.resource).save(body,this.editing?.['id']).subscribe({next:()=>{this.saving=false;this.modal='';this.toast.show('Record saved successfully.');this.load();this.loadRefs(false);},error:e=>{this.saving=false;this.formError=errorText(e);}});
 }
 details(row:Row){this.selected=row;this.history=[];this.modal='detail';if(this.resource==='patients')this.api.get('appointments').list({patientId:String(row.id)}).subscribe({next:r=>this.history=r,error:e=>this.toast.show(errorText(e),'error')});}
 get detailEntries(){return Object.entries(this.selected||{}).filter(([k])=>k!=='id').map(([k,v])=>[k.replace(/([A-Z])/g,' $1').replace(/^./,c=>c.toUpperCase()),String(v??'—')]);}
 confirm(row:Row,action:string){this.selected=row;this.confirmAction=action;this.formError='';this.modal='confirm';}
 execute(){if(!this.selected)return;this.saving=true;const id=this.selected['id'];
  const request:Observable<unknown>=this.resource==='appointments'?this.appointments.transition(id,this.confirmAction==='complete'?'complete':'cancel'):this.api.get(this.resource).delete(id);
  request.subscribe({next:()=>{this.saving=false;this.modal='';this.toast.show('Operation completed successfully.');this.load();this.loadRefs(false);},error:e=>{this.saving=false;this.formError=errorText(e);}});
 }
 close(){if(!this.saving)this.modal='';}
}
