package com.hospital.admin;

import jakarta.persistence.*;
import java.time.LocalDate;
@Entity @Table(name="patients")
public class Patient extends BaseEntity {
 @Column(nullable=false,unique=true,length=30) public String code;
 @Column(nullable=false,length=120) public String fullName;
 @Column(nullable=false) public LocalDate dateOfBirth;
 @Column(nullable=false,length=30) public String gender;
 @Column(nullable=false,length=25) public String phone;
 @Column(nullable=false,length=150) public String email;
 @Column(nullable=false,length=300) public String address;
 @Column(nullable=false) public boolean active=true;
 public String getCode() { return code; }
 public void setCode(String value) { this.code=value; }
 public String getFullName() { return fullName; }
 public void setFullName(String value) { this.fullName=value; }
 public LocalDate getDateOfBirth() { return dateOfBirth; }
 public void setDateOfBirth(LocalDate value) { this.dateOfBirth=value; }
 public String getGender() { return gender; }
 public void setGender(String value) { this.gender=value; }
 public String getPhone() { return phone; }
 public void setPhone(String value) { this.phone=value; }
 public String getEmail() { return email; }
 public void setEmail(String value) { this.email=value; }
 public String getAddress() { return address; }
 public void setAddress(String value) { this.address=value; }
 public boolean isActive() { return active; }
 public void setActive(boolean value) { this.active=value; }
}
