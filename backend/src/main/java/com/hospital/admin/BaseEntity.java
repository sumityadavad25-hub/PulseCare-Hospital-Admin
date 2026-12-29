package com.hospital.admin;

import jakarta.persistence.*;
@MappedSuperclass
public abstract class BaseEntity {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 public Long getId() { return id; }
 public void setId(Long value) { this.id=value; }
}
