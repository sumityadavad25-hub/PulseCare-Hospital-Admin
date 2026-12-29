USE hospital_admin2;
CREATE TABLE IF NOT EXISTS departments (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(120) NOT NULL, code VARCHAR(30) NOT NULL UNIQUE,
 location VARCHAR(120) NOT NULL, active BIT NOT NULL DEFAULT b'1'
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS doctors (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
 code VARCHAR(30) NOT NULL UNIQUE, full_name VARCHAR(120) NOT NULL,
 qualification VARCHAR(120) NOT NULL, phone VARCHAR(25) NOT NULL,
 email VARCHAR(150) NOT NULL, department_id BIGINT NOT NULL, active BIT NOT NULL DEFAULT b'1',
 CONSTRAINT fk_doctor_department FOREIGN KEY(department_id) REFERENCES departments(id),
 INDEX ix_doctor_department(department_id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS patients (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
 code VARCHAR(30) NOT NULL UNIQUE, full_name VARCHAR(120) NOT NULL,
 date_of_birth DATE NOT NULL, gender VARCHAR(30) NOT NULL,
 phone VARCHAR(25) NOT NULL, email VARCHAR(150) NOT NULL,
 address VARCHAR(300) NOT NULL, active BIT NOT NULL DEFAULT b'1'
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS availability_slots (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
 doctor_id BIGINT NOT NULL, slot_date DATE NOT NULL,
 start_time TIME(6) NOT NULL, end_time TIME(6) NOT NULL,
 status VARCHAR(20) NOT NULL,
 CONSTRAINT fk_slot_doctor FOREIGN KEY(doctor_id) REFERENCES doctors(id),
 CONSTRAINT ck_slot_time CHECK(end_time > start_time),
 CONSTRAINT ck_slot_status CHECK(status IN ('AVAILABLE','BOOKED','UNAVAILABLE')),
 UNIQUE KEY uq_slot_start(doctor_id,slot_date,start_time),
 INDEX ix_slot_date_status(slot_date,status)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS appointments (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
 number VARCHAR(40) NOT NULL UNIQUE,
 patient_id BIGINT NOT NULL, doctor_id BIGINT NOT NULL, slot_id BIGINT NOT NULL,
 appointment_date DATE NOT NULL, reason VARCHAR(250) NOT NULL,
 status VARCHAR(20) NOT NULL, created_at DATETIME(6) NOT NULL,
 CONSTRAINT fk_appointment_patient FOREIGN KEY(patient_id) REFERENCES patients(id),
 CONSTRAINT fk_appointment_doctor FOREIGN KEY(doctor_id) REFERENCES doctors(id),
 CONSTRAINT fk_appointment_slot FOREIGN KEY(slot_id) REFERENCES availability_slots(id),
 CONSTRAINT ck_appointment_status CHECK(status IN ('BOOKED','COMPLETED','CANCELLED')),
 INDEX ix_appointment_date(appointment_date), INDEX ix_appointment_patient(patient_id),
 INDEX ix_appointment_doctor(doctor_id), INDEX ix_appointment_slot(slot_id)
) ENGINE=InnoDB;
USE hospital_admin2;
SHOW TABLES;
