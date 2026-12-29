package com.hospital.admin;

import jakarta.persistence.*;
@Entity @Table(name="doctors")
public class Doctor extends BaseEntity {
 @Column(nullable=false,unique=true,length=30) public String code;
 @Column(nullable=false,length=120) public String fullName;
 @Column(nullable=false,length=120) public String qualification;
 @Column(nullable=false,length=25) public String phone;
 @Column(nullable=false,length=150) public String email;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="department_id",nullable=false) public Department department;
 @Column(nullable=false) public boolean active=true;
 public String getCode() { return code; }
 public void setCode(String value) { this.code=value; }
 public String getFullName() { return fullName; }
 public void setFullName(String value) { this.fullName=value; }
 public String getQualification() { return qualification; }
 public void setQualification(String value) { this.qualification=value; }
 public String getPhone() { return phone; }
 public void setPhone(String value) { this.phone=value; }
 public String getEmail() { return email; }
 public void setEmail(String value) { this.email=value; }
 public Department getDepartment() { return department; }
 public void setDepartment(Department value) { this.department=value; }
 public boolean isActive() { return active; }
 public void setActive(boolean value) { this.active=value; }
}
