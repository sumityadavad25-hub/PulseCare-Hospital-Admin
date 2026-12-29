package com.hospital.admin;

import jakarta.validation.constraints.*;
import java.time.*;
public class Inputs {
 public record DepartmentInput(@NotBlank @Size(max=120) String name, @NotBlank @Size(max=30) @Pattern(regexp="[A-Za-z0-9_-]+") String code, @NotBlank @Size(max=120) String location, Boolean active) {}
 private static final String PHONE="(?=(?:[^0-9]*[0-9]){7,15}[^0-9]*$)[+0-9 ()-]{7,25}";
 public record DoctorInput(@NotBlank @Size(max=30) @Pattern(regexp="[A-Za-z0-9_-]+") String code, @NotBlank @Size(max=120) String fullName, @NotBlank @Size(max=120) String qualification, @NotBlank @Pattern(regexp=PHONE) String phone, @NotBlank @Email @Size(max=150) String email, @NotNull Long departmentId, Boolean active) {}
 public record PatientInput(@NotBlank @Size(max=30) @Pattern(regexp="[A-Za-z0-9_-]+") String code, @NotBlank @Size(max=120) String fullName, @NotNull @Past LocalDate dateOfBirth, @NotBlank @Pattern(regexp="Male|Female|Other|Prefer not to say") String gender, @NotBlank @Pattern(regexp=PHONE) String phone, @NotBlank @Email @Size(max=150) String email, @NotBlank @Size(max=300) String address, Boolean active) {}
 public record SlotInput(@NotNull Long doctorId, @NotNull LocalDate date, @NotNull LocalTime startTime, @NotNull LocalTime endTime, AvailabilitySlot.Status status) {}
 public record AppointmentInput(@NotNull Long patientId, @NotNull Long slotId, @NotBlank @Size(max=250) String reason) {}
}
