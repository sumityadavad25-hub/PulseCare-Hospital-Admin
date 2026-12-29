package com.hospital.admin;

import jakarta.persistence.*;
import java.time.*;
@Entity @Table(name="availability_slots")
public class AvailabilitySlot extends BaseEntity {
 public enum Status { AVAILABLE, BOOKED, UNAVAILABLE }
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="doctor_id",nullable=false) public Doctor doctor;
 @Column(name="slot_date",nullable=false) public LocalDate date;
 @Column(nullable=false) public LocalTime startTime;
 @Column(nullable=false) public LocalTime endTime;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) public Status status=Status.AVAILABLE;
 public Doctor getDoctor() { return doctor; }
 public void setDoctor(Doctor value) { this.doctor=value; }
 public LocalDate getDate() { return date; }
 public void setDate(LocalDate value) { this.date=value; }
 public LocalTime getStartTime() { return startTime; }
 public void setStartTime(LocalTime value) { this.startTime=value; }
 public LocalTime getEndTime() { return endTime; }
 public void setEndTime(LocalTime value) { this.endTime=value; }
 public Status getStatus() { return status; }
 public void setStatus(Status value) { this.status=value; }
}
