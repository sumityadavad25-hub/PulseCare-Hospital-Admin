package com.hospital.admin;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import java.time.*;
import java.util.*;
import java.util.function.*;
import static com.hospital.admin.Inputs.*;
import static com.hospital.admin.ApiException.*;
@Service
@Transactional
public class HospitalService {
 private final DepartmentRepository departments;
 private final DoctorRepository doctors;
 private final PatientRepository patients;
 private final AvailabilitySlotRepository slots;
 private final AppointmentRepository appointments;
 public HospitalService(DepartmentRepository d,DoctorRepository dr,PatientRepository p,AvailabilitySlotRepository s,AppointmentRepository a) { departments=d; doctors=dr; patients=p; slots=s; appointments=a; }
 private <T> T get(org.springframework.data.jpa.repository.JpaRepository<T,Long> repo,Long id,String type) { return repo.findById(id).orElseThrow(()->missing(type)); }
 private Map<String,Object> map(Object... pairs) { var m=new LinkedHashMap<String,Object>(); for(int i=0;i<pairs.length;i+=2)m.put((String)pairs[i],pairs[i+1]); return m; }
 private String clean(String s) { return s.trim(); }
 private Map<String,Object> view(Department d) { return map("id",d.getId(),"name",d.getName(),"code",d.getCode(),"location",d.getLocation(),"active",d.isActive()); }
 private Map<String,Object> view(Doctor d) { return map("id",d.getId(),"code",d.getCode(),"fullName",d.getFullName(),"qualification",d.getQualification(),"phone",d.getPhone(),"email",d.getEmail(),"departmentId",d.getDepartment().getId(),"departmentName",d.getDepartment().getName(),"active",d.isActive()); }
 private Map<String,Object> view(Patient p) { return map("id",p.getId(),"code",p.getCode(),"fullName",p.getFullName(),"dateOfBirth",p.getDateOfBirth(),"gender",p.getGender(),"phone",p.getPhone(),"email",p.getEmail(),"address",p.getAddress(),"active",p.isActive()); }
 private Map<String,Object> view(AvailabilitySlot s) { return map("id",s.getId(),"doctorId",s.getDoctor().getId(),"doctorName",s.getDoctor().getFullName(),"date",s.getDate(),"startTime",s.getStartTime(),"endTime",s.getEndTime(),"status",s.getStatus()); }
 private Map<String,Object> view(Appointment a) { return map("id",a.getId(),"number",a.getNumber(),"patientId",a.getPatient().getId(),"patientName",a.getPatient().getFullName(),"doctorId",a.getDoctor().getId(),"doctorName",a.getDoctor().getFullName(),"slotId",a.getSlot().getId(),"date",a.getAppointmentDate(),"startTime",a.getSlot().getStartTime(),"endTime",a.getSlot().getEndTime(),"reason",a.getReason(),"status",a.getStatus(),"createdAt",a.getCreatedAt()); }
 @Transactional(readOnly=true) public List<Map<String,Object>> list(String type) {
  return switch(type) {
   case "departments" -> departments.findAll().stream().map(this::view).toList();
   case "doctors" -> doctors.findAll().stream().map(this::view).toList();
   case "patients" -> patients.findAll().stream().map(this::view).toList();
   case "availability-slots" -> slots.findAll().stream().map(this::view).toList();
   case "appointments" -> appointments.findAll().stream().map(this::view).toList();
   default -> throw missing("Resource");
  };
 }
 @Transactional(readOnly=true) public Map<String,Object> detail(String type,Long id) {
  return switch(type) {
   case "departments" -> view(get(departments,id,"Department"));
   case "doctors" -> view(get(doctors,id,"Doctor"));
   case "patients" -> view(get(patients,id,"Patient"));
   case "availability-slots" -> view(get(slots,id,"Slot"));
   case "appointments" -> view(get(appointments,id,"Appointment"));
   default -> throw missing("Resource");
  };
 }
 public Map<String,Object> save(Long id,DepartmentInput in) {
  Department d=id==null?new Department():get(departments,id,"Department");
  d.setName(clean(in.name())); d.setCode(clean(in.code()).toUpperCase(Locale.ROOT)); d.setLocation(clean(in.location())); if(in.active()!=null)d.setActive(in.active());
  return view(departments.saveAndFlush(d));
 }
 public Map<String,Object> save(Long id,DoctorInput in) {
  Doctor d=id==null?new Doctor():get(doctors,id,"Doctor");
  Department dep=get(departments,in.departmentId(),"Department");
  if(!dep.isActive() && (id==null || !Objects.equals(d.getDepartment().getId(),dep.getId())))throw conflict("Choose an active department");
  d.setDepartment(dep); d.setCode(clean(in.code()).toUpperCase(Locale.ROOT)); d.setFullName(clean(in.fullName())); d.setQualification(clean(in.qualification())); d.setPhone(clean(in.phone())); d.setEmail(clean(in.email())); if(in.active()!=null)d.setActive(in.active());
  return view(doctors.saveAndFlush(d));
 }
 public Map<String,Object> save(Long id,PatientInput in) {
  Patient p=id==null?new Patient():get(patients,id,"Patient");
  p.setCode(clean(in.code()).toUpperCase(Locale.ROOT)); p.setFullName(clean(in.fullName())); p.setDateOfBirth(in.dateOfBirth()); p.setGender(in.gender()); p.setPhone(clean(in.phone())); p.setEmail(clean(in.email())); p.setAddress(clean(in.address())); if(in.active()!=null)p.setActive(in.active());
  return view(patients.saveAndFlush(p));
 }
 private boolean slotHistory(Long id) { return appointments.findAll().stream().anyMatch(a->Objects.equals(a.getSlot().getId(),id)); }
 public Map<String,Object> save(Long id,SlotInput in) {
  Doctor d=doctors.lock(in.doctorId()).orElseThrow(()->missing("Doctor"));
  if(!d.isActive() || !d.getDepartment().isActive())throw conflict("Doctor and department must be active");
  if(in.date().isBefore(LocalDate.now()) || !in.endTime().isAfter(in.startTime()))throw invalid("Choose a valid date and time range");
  var status=in.status()==null?AvailabilitySlot.Status.AVAILABLE:in.status();
  if(status==AvailabilitySlot.Status.BOOKED)throw invalid("Slots can only be booked through an appointment");
  AvailabilitySlot s=id==null?new AvailabilitySlot():slots.lock(id).orElseThrow(()->missing("Slot"));
  if(id!=null && (!Objects.equals(s.getDoctor().getId(),d.getId()) || s.getStatus()==AvailabilitySlot.Status.BOOKED || slotHistory(id)))throw conflict("Slots with appointment history or a different doctor cannot be edited");
  boolean overlap=slots.findAll().stream().anyMatch(x->!Objects.equals(x.getId(),id) && Objects.equals(x.getDoctor().getId(),d.getId()) && x.getDate().equals(in.date()) && x.getStartTime().isBefore(in.endTime()) && x.getEndTime().isAfter(in.startTime()));
  if(overlap)throw conflict("This time overlaps another slot for the doctor");
  s.setDoctor(d); s.setDate(in.date()); s.setStartTime(in.startTime()); s.setEndTime(in.endTime()); s.setStatus(status);
  return view(slots.saveAndFlush(s));
 }
 private void validateBook(AvailabilitySlot s,Patient p) {
  if(!p.isActive() || !s.getDoctor().isActive() || !s.getDoctor().getDepartment().isActive())throw conflict("Patient, doctor and department must be active");
  if(s.getStatus()!=AvailabilitySlot.Status.AVAILABLE)throw conflict("This slot is no longer available");
  if(!LocalDateTime.of(s.getDate(),s.getStartTime()).isAfter(LocalDateTime.now()))throw invalid("Appointment time must be in the future");
 }
 public Map<String,Object> save(Long id,AppointmentInput in) {
  Appointment a=id==null?new Appointment():appointments.lock(id).orElseThrow(()->missing("Appointment"));
  if(id!=null && a.getStatus()!=Appointment.Status.BOOKED)throw conflict("Only booked appointments can be rescheduled");
  if(id!=null && !Objects.equals(a.getPatient().getId(),in.patientId()))throw conflict("The patient cannot be changed on an existing appointment");
  Long old=id==null?null:a.getSlot().getId();
  if(old!=null && !old.equals(in.slotId())) {
   for(Long key:new TreeSet<>(List.of(old,in.slotId()))) slots.lock(key).orElseThrow(()->missing("Slot"));
  }
  AvailabilitySlot s=slots.lock(in.slotId()).orElseThrow(()->missing("Slot"));
  Patient p=get(patients,in.patientId(),"Patient");
  if(old==null || !old.equals(s.getId())) {
   validateBook(s,p);
   if(old!=null)slots.findById(old).orElseThrow().setStatus(AvailabilitySlot.Status.AVAILABLE);
   s.setStatus(AvailabilitySlot.Status.BOOKED);
  }
  if(id==null) { a.setNumber("APT-"+UUID.randomUUID().toString().replace("-","").substring(0,16).toUpperCase(Locale.ROOT)); a.setCreatedAt(LocalDateTime.now()); a.setStatus(Appointment.Status.BOOKED); }
  a.setPatient(p); a.setSlot(s); a.setDoctor(s.getDoctor()); a.setAppointmentDate(s.getDate()); a.setReason(clean(in.reason()));
  return view(appointments.saveAndFlush(a));
 }
 public Map<String,Object> transition(Long id,boolean complete) {
  Appointment a=appointments.lock(id).orElseThrow(()->missing("Appointment"));
  if(a.getStatus()!=Appointment.Status.BOOKED)throw conflict("Only booked appointments can change status");
  AvailabilitySlot s=slots.lock(a.getSlot().getId()).orElseThrow(()->missing("Slot"));
  a.setStatus(complete?Appointment.Status.COMPLETED:Appointment.Status.CANCELLED);
  if(!complete)s.setStatus(AvailabilitySlot.Status.AVAILABLE);
  return view(a);
 }
 public void delete(String type,Long id) {
  switch(type) {
   case "departments" -> { Department d=get(departments,id,"Department"); if(doctors.findAll().stream().anyMatch(x->Objects.equals(x.getDepartment().getId(),id)))throw conflict("Department has doctors; deactivate it instead"); departments.delete(d); }
   case "doctors" -> { Doctor d=doctors.lock(id).orElseThrow(()->missing("Doctor")); if(slots.findAll().stream().anyMatch(x->Objects.equals(x.getDoctor().getId(),id)) || appointments.findAll().stream().anyMatch(x->Objects.equals(x.getDoctor().getId(),id)))throw conflict("Doctor has slot or appointment history; deactivate instead"); doctors.delete(d); }
   case "patients" -> { Patient p=get(patients,id,"Patient"); if(appointments.findAll().stream().anyMatch(x->Objects.equals(x.getPatient().getId(),id)))throw conflict("Patient has appointment history; deactivate instead"); patients.delete(p); }
   case "availability-slots" -> { AvailabilitySlot s=slots.lock(id).orElseThrow(()->missing("Slot")); if(s.getStatus()==AvailabilitySlot.Status.BOOKED || slotHistory(id))throw conflict("Slot has appointment history"); slots.delete(s); }
   case "appointments" -> { transition(id,false); }
   default -> throw missing("Resource");
  }
 }
 private boolean futureTime(Map<String,Object> row) {
  return LocalDateTime.of((LocalDate)row.get("date"),(LocalTime)row.get("startTime")).isAfter(LocalDateTime.now());
 }
 @Transactional(readOnly=true) public Map<String,Object> dashboard() {
  var ds=list("departments"); var dr=list("doctors"); var ps=list("patients"); var ss=list("availability-slots"); var as=list("appointments");
  LocalDate today=LocalDate.now();
  var todays=as.stream().filter(a->today.equals(a.get("date"))).toList();
  var upcoming=as.stream().filter(a->a.get("status")==Appointment.Status.BOOKED && futureTime(a)).sorted(Comparator.comparing(a->a.get("date").toString()+a.get("startTime"))).limit(8).toList();
  var recent=ps.stream().sorted((a,b)->Long.compare((Long)b.get("id"),(Long)a.get("id"))).limit(5).toList();
  var availability=dr.stream().filter(d->Boolean.TRUE.equals(d.get("active"))).map(d->map("doctorId",d.get("id"),"doctorName",d.get("fullName"),"departmentName",d.get("departmentName"),"available",ss.stream().filter(s->Objects.equals(s.get("doctorId"),d.get("id")) && futureTime(s) && !((LocalDate)s.get("date")).isAfter(today.plusDays(7)) && s.get("status")==AvailabilitySlot.Status.AVAILABLE).count())).toList();
  var stats=map("departments",ds.size(),"doctors",dr.size(),"patients",ps.size(),"appointments",as.size(),"today",todays.size(),"available",ss.stream().filter(s->s.get("status")==AvailabilitySlot.Status.AVAILABLE && futureTime(s)).count(),"booked",ss.stream().filter(s->s.get("status")==AvailabilitySlot.Status.BOOKED).count(),"cancelled",as.stream().filter(a->a.get("status")==Appointment.Status.CANCELLED).count());
  var distribution=map("BOOKED",as.stream().filter(a->a.get("status")==Appointment.Status.BOOKED).count(),"COMPLETED",as.stream().filter(a->a.get("status")==Appointment.Status.COMPLETED).count(),"CANCELLED",as.stream().filter(a->a.get("status")==Appointment.Status.CANCELLED).count());
  return map("date",today,"stats",stats,"today",todays,"upcoming",upcoming,"recentPatients",recent,"availability",availability,"distribution",distribution);
 }
}
