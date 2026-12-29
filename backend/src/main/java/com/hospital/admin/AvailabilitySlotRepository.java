package com.hospital.admin;
import org.springframework.data.jpa.repository.JpaRepository;
public interface AvailabilitySlotRepository extends JpaRepository<AvailabilitySlot,Long> { 
 @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
 @org.springframework.data.jpa.repository.Query("select e from AvailabilitySlot e where e.id = :id")
 java.util.Optional<AvailabilitySlot> lock(@org.springframework.data.repository.query.Param("id") Long id);
 }
