package com.hospital.admin;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.context.TestExecutionListeners;
import org.springframework.test.context.support.DependencyInjectionTestExecutionListener;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDate;
import java.util.concurrent.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.junit.jupiter.api.Assertions.*;
@SpringBootTest @AutoConfigureMockMvc
@TestExecutionListeners(listeners=DependencyInjectionTestExecutionListener.class,
 mergeMode=TestExecutionListeners.MergeMode.REPLACE_DEFAULTS)
class AppointmentIntegrationTest {
 @Autowired MockMvc mvc;
 @Autowired ObjectMapper json;
 @Autowired AppointmentRepository appointments;
 @Autowired AvailabilitySlotRepository slots;
 @Autowired DoctorRepository doctors;
 @Autowired PatientRepository patients;
 @Autowired DepartmentRepository departments;
 long patient,slot1,slot2;
 long create(String path,String body) throws Exception {
  var result=mvc.perform(post("/api/"+path).contentType("application/json").content(body)).andExpect(status().isCreated()).andReturn();
  return json.readTree(result.getResponse().getContentAsString()).get("id").asLong();
 }
 @BeforeEach void setup() throws Exception {
  appointments.deleteAll(); slots.deleteAll(); doctors.deleteAll(); patients.deleteAll(); departments.deleteAll();
  long dep=create("departments","""
   {"name":"General Medicine","code":"GEN","location":"North"}
   """);
  long doc=create("doctors","""
   {"code":"D1","fullName":"Dr. Example","qualification":"MD","phone":"555-010-1000","email":"doctor@example.test","departmentId":%d}
   """.formatted(dep));
  patient=create("patients","""
   {"code":"P1","fullName":"Sample Patient","dateOfBirth":"1990-01-01","gender":"Other","phone":"555-010-2000","email":"patient@example.test","address":"1 Main Street"}
   """);
  String day=LocalDate.now().plusDays(2).toString();
  slot1=create("availability-slots","""
   {"doctorId":%d,"date":"%s","startTime":"09:00","endTime":"09:30"}
   """.formatted(doc,day));
  slot2=create("availability-slots","""
   {"doctorId":%d,"date":"%s","startTime":"10:00","endTime":"10:30"}
   """.formatted(doc,day));
 }
 String booking(long slot) { return "{\"patientId\":"+patient+",\"slotId\":"+slot+",\"reason\":\"Routine visit\"}"; }
 void slotStatus(long id,String expected) throws Exception {
  mvc.perform(get("/api/availability-slots/"+id)).andExpect(status().isOk()).andExpect(jsonPath("$.status").value(expected));
 }
 @Test void bookingRescheduleCancel() throws Exception {
  long id=create("appointments",booking(slot1)); slotStatus(slot1,"BOOKED");
  mvc.perform(post("/api/appointments").contentType("application/json").content(booking(slot1))).andExpect(status().isConflict());
  mvc.perform(put("/api/appointments/"+id).contentType("application/json").content(booking(slot2))).andExpect(status().isOk());
  slotStatus(slot1,"AVAILABLE"); slotStatus(slot2,"BOOKED");
  mvc.perform(post("/api/appointments/"+id+"/cancel")).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("CANCELLED"));
  slotStatus(slot2,"AVAILABLE");
  mvc.perform(get("/api/appointments/"+id)).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("CANCELLED"));
 }
 @Test void invalidAndMissingFields() throws Exception {
  mvc.perform(post("/api/patients").contentType("application/json").content("{\"email\":\"bad\"}")).andExpect(status().isBadRequest()).andExpect(jsonPath("$.fields").exists());
  mvc.perform(post("/api/appointments").contentType("application/json").content("{}")).andExpect(status().isBadRequest());
 }
 @Test void concurrentBookingHasOneWinner() throws Exception {
  ExecutorService pool=Executors.newFixedThreadPool(2);
  try {
   CountDownLatch start=new CountDownLatch(1);
   Callable<Integer> book=()->{start.await();return mvc.perform(post("/api/appointments").contentType("application/json").content(booking(slot1))).andReturn().getResponse().getStatus();};
   var first=pool.submit(book); var second=pool.submit(book); start.countDown();
   var codes=java.util.List.of(first.get(15,TimeUnit.SECONDS),second.get(15,TimeUnit.SECONDS));
   assertTrue(codes.contains(201)); assertTrue(codes.contains(409));
  } finally {pool.shutdownNow();}
 }
}
