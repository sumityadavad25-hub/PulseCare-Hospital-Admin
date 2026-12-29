package com.hospital.admin;

import jakarta.persistence.*;
@Entity @Table(name="departments")
public class Department extends BaseEntity {
 @Column(nullable=false,length=120) public String name;
 @Column(nullable=false,unique=true,length=30) public String code;
 @Column(nullable=false,length=120) public String location;
 @Column(nullable=false) public boolean active=true;
 public String getName() { return name; }
 public void setName(String value) { this.name=value; }
 public String getCode() { return code; }
 public void setCode(String value) { this.code=value; }
 public String getLocation() { return location; }
 public void setLocation(String value) { this.location=value; }
 public boolean isActive() { return active; }
 public void setActive(boolean value) { this.active=value; }
}
