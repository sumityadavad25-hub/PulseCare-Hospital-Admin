package com.hospital.admin;
import org.springframework.data.jpa.repository.JpaRepository;
public interface DoctorRepository extends JpaRepository<Doctor,Long> { 
 @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
 @org.springframework.data.jpa.repository.Query("select e from Doctor e where e.id = :id")
 java.util.Optional<Doctor> lock(@org.springframework.data.repository.query.Param("id") Long id);
 }
