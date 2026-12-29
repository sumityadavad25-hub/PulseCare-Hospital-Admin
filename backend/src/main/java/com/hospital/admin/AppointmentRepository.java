package com.hospital.admin;
import org.springframework.data.jpa.repository.JpaRepository;
public interface AppointmentRepository extends JpaRepository<Appointment,Long> { 
 @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
 @org.springframework.data.jpa.repository.Query("select e from Appointment e where e.id = :id")
 java.util.Optional<Appointment> lock(@org.springframework.data.repository.query.Param("id") Long id);
 }
