package com.hospital.admin;

import jakarta.persistence.*;
import java.time.*;
@Entity @Table(name="appointments")
public class Appointment extends BaseEntity {
 public enum Status { BOOKED, COMPLETED, CANCELLED }
 @Column(nullable=false,unique=true,length=40) public String number;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="patient_id",nullable=false) public Patient patient;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="doctor_id",nullable=false) public Doctor doctor;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="slot_id",nullable=false) public AvailabilitySlot slot;
 @Column(nullable=false) public LocalDate appointmentDate;
 @Column(nullable=false,length=250) public String reason;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) public Status status;
 @Column(nullable=false) public LocalDateTime createdAt;
 public String getNumber() { return number; }
 public void setNumber(String value) { this.number=value; }
 public Patient getPatient() { return patient; }
 public void setPatient(Patient value) { this.patient=value; }
 public Doctor getDoctor() { return doctor; }
 public void setDoctor(Doctor value) { this.doctor=value; }
 public AvailabilitySlot getSlot() { return slot; }
 public void setSlot(AvailabilitySlot value) { this.slot=value; }
 public LocalDate getAppointmentDate() { return appointmentDate; }
 public void setAppointmentDate(LocalDate value) { this.appointmentDate=value; }
 public String getReason() { return reason; }
 public void setReason(String value) { this.reason=value; }
 public Status getStatus() { return status; }
 public void setStatus(Status value) { this.status=value; }
 public LocalDateTime getCreatedAt() { return createdAt; }
 public void setCreatedAt(LocalDateTime value) { this.createdAt=value; }
}
