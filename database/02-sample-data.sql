-- Fictional demonstration data. Safe to run again on the same database.
USE hospital_admin2;
INSERT IGNORE INTO departments(name,code,location,active) VALUES
 ('Cardiology','CARD','North Wing, Level 2',1),('Dermatology','DERM','East Wing, Level 1',1),
 ('General Medicine','GEN','West Wing, Level 1',1),('Neurology','NEUR','North Wing, Level 3',1);
INSERT IGNORE INTO doctors(code,full_name,qualification,phone,email,department_id,active)
 SELECT 'DR001','Dr. Maya Chen','MD, Cardiology','555-010-1001','maya@example.test',id,1 FROM departments WHERE code='CARD';
INSERT IGNORE INTO doctors(code,full_name,qualification,phone,email,department_id,active)
 SELECT 'DR002','Dr. Daniel Okafor','MD, Dermatology','555-010-1002','daniel@example.test',id,1 FROM departments WHERE code='DERM';
INSERT IGNORE INTO doctors(code,full_name,qualification,phone,email,department_id,active)
 SELECT 'DR003','Dr. Sofia Patel','MD, General Medicine','555-010-1003','sofia@example.test',id,1 FROM departments WHERE code='GEN';
INSERT IGNORE INTO doctors(code,full_name,qualification,phone,email,department_id,active)
 SELECT 'DR004','Dr. Ethan Brooks','MD, Neurology','555-010-1004','ethan@example.test',id,1 FROM departments WHERE code='NEUR';
INSERT IGNORE INTO patients(code,full_name,date_of_birth,gender,phone,email,address,active) VALUES
 ('PT001','Avery Morgan','1994-04-12','Other','555-010-2001','avery@example.test','12 Maple Street',1),
 ('PT002','Jordan Lee','1988-09-03','Female','555-010-2002','jordan@example.test','24 Oak Avenue',1),
 ('PT003','Taylor Rivera','1979-02-18','Male','555-010-2003','taylor@example.test','8 Cedar Road',1),
 ('PT004','Morgan Ellis','2001-07-22','Prefer not to say','555-010-2004','morgan@example.test','31 Elm Lane',1);
-- Tomorrow and the following day keep the demonstration slots in the future.
INSERT IGNORE INTO availability_slots(doctor_id,slot_date,start_time,end_time,status)
 SELECT d.id,DATE_ADD(CURDATE(),INTERVAL 1 DAY),t.start_time,t.end_time,'AVAILABLE'
 FROM doctors d CROSS JOIN (
 SELECT '09:00:00' AS start_time,'09:30:00' AS end_time UNION ALL
 SELECT '10:00:00','10:30:00' UNION ALL SELECT '11:00:00','11:30:00'
 ) t WHERE d.code IN ('DR001','DR002','DR003','DR004');
INSERT IGNORE INTO availability_slots(doctor_id,slot_date,start_time,end_time,status)
 SELECT d.id,DATE_ADD(CURDATE(),INTERVAL 2 DAY),'09:00:00','09:30:00','AVAILABLE'
 FROM doctors d WHERE d.code IN ('DR001','DR002','DR003','DR004');
-- Create appointments through the API to exercise the booking workflow.
USE hospital_admin2;

SELECT * FROM departments;

SELECT * FROM doctors;

SELECT * FROM patients;

SELECT * FROM availability_slots;

SELECT * FROM appointments;