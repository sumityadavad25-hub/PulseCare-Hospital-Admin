package com.hospital.admin;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import jakarta.validation.Valid;
import java.util.*;
import static com.hospital.admin.Inputs.*;
@RestController @RequestMapping("/api")
public class HospitalController {
 private final HospitalService service;
 public HospitalController(HospitalService service) { this.service=service; }
 @GetMapping("/dashboard") public Object dashboard() { return service.dashboard(); }
 @GetMapping("/{type}") public Object list(@PathVariable String type,@RequestParam(required=false) String q,@RequestParam(required=false) Long departmentId,@RequestParam(required=false) Long doctorId,@RequestParam(required=false) Long patientId,@RequestParam(required=false) String date,@RequestParam(required=false) String status) {
  return service.list(type).stream().filter(m->q==null || q.isBlank() || m.values().stream().anyMatch(v->v!=null && v.toString().toLowerCase(Locale.ROOT).contains(q.toLowerCase(Locale.ROOT))))
   .filter(m->departmentId==null || Objects.equals(m.get("departmentId"),departmentId))
   .filter(m->doctorId==null || Objects.equals(m.get("doctorId"),doctorId))
   .filter(m->patientId==null || Objects.equals(m.get("patientId"),patientId))
   .filter(m->date==null || date.equals(String.valueOf(m.get("date"))))
   .filter(m->status==null || status.equals(String.valueOf(m.get("status")))).toList();
 }
 @GetMapping("/{type}/{id}") public Object detail(@PathVariable String type,@PathVariable Long id) { return service.detail(type,id); }
 @DeleteMapping("/{type}/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable String type,@PathVariable Long id) { service.delete(type,id); }
 @PostMapping("/appointments/{id}/complete") public Object complete(@PathVariable Long id) { return service.transition(id,true); }
 @PostMapping("/appointments/{id}/cancel") public Object cancel(@PathVariable Long id) { return service.transition(id,false); }
 @PostMapping("/departments") @ResponseStatus(HttpStatus.CREATED) public Object createDepartment(@Valid @RequestBody DepartmentInput in) { return service.save(null,in); }
 @PutMapping("/departments/{id}") public Object updateDepartment(@PathVariable Long id,@Valid @RequestBody DepartmentInput in) { return service.save(id,in); }
 @PostMapping("/doctors") @ResponseStatus(HttpStatus.CREATED) public Object createDoctor(@Valid @RequestBody DoctorInput in) { return service.save(null,in); }
 @PutMapping("/doctors/{id}") public Object updateDoctor(@PathVariable Long id,@Valid @RequestBody DoctorInput in) { return service.save(id,in); }
 @PostMapping("/patients") @ResponseStatus(HttpStatus.CREATED) public Object createPatient(@Valid @RequestBody PatientInput in) { return service.save(null,in); }
 @PutMapping("/patients/{id}") public Object updatePatient(@PathVariable Long id,@Valid @RequestBody PatientInput in) { return service.save(id,in); }
 @PostMapping("/availability-slots") @ResponseStatus(HttpStatus.CREATED) public Object createSlot(@Valid @RequestBody SlotInput in) { return service.save(null,in); }
 @PutMapping("/availability-slots/{id}") public Object updateSlot(@PathVariable Long id,@Valid @RequestBody SlotInput in) { return service.save(id,in); }
 @PostMapping("/appointments") @ResponseStatus(HttpStatus.CREATED) public Object createAppointment(@Valid @RequestBody AppointmentInput in) { return service.save(null,in); }
 @PutMapping("/appointments/{id}") public Object updateAppointment(@PathVariable Long id,@Valid @RequestBody AppointmentInput in) { return service.save(id,in); }
}
