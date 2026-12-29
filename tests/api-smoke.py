"""Run against a local demonstration database. Creates fictional test records."""
import datetime
import json
import sys
import urllib.error
import urllib.request
import uuid

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8080").rstrip("/") + "/api/"
RUN = uuid.uuid4().hex[:10].upper()
results = []


def check(label, method, path, body=None, expected=200):
    data = json.dumps(body).encode() if body is not None else None
    request = urllib.request.Request(BASE + path, data=data, method=method,
                                     headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            status, raw = response.status, response.read()
    except urllib.error.HTTPError as error:
        status, raw = error.code, error.read()
    results.append({"scenario": label, "expected": expected, "actual": status})
    if status != expected:
        raise AssertionError(f"{label}: expected {expected}, got {status}: {raw[:300]!r}")
    return json.loads(raw) if raw else None


department = {"name": "Verification department", "code": RUN + "D", "location": "North"}
dep = check("Create department", "POST", "departments", department, 201)
check("Read department", "GET", f"departments/{dep['id']}")
department["location"] = "South"
check("Update department", "PUT", f"departments/{dep['id']}", department)
check("Reject duplicate department code", "POST", "departments", department, 409)
doctor = {"code": RUN + "D", "fullName": "Dr. Verification", "qualification": "MD",
          "phone": "555-010-1000", "email": "doctor@example.test", "departmentId": dep["id"]}
doc = check("Create doctor", "POST", "doctors", doctor, 201)
check("Read doctor", "GET", f"doctors/{doc['id']}")
doctor["qualification"] = "MD, General Medicine"
check("Update doctor", "PUT", f"doctors/{doc['id']}", doctor)
patient = {"code": RUN + "P", "fullName": "Verification Patient", "dateOfBirth": "1990-01-01",
           "gender": "Other", "phone": "555-010-2000", "email": "patient@example.test", "address": "1 Main Street"}
person = check("Create patient", "POST", "patients", patient, 201)
check("Read patient", "GET", f"patients/{person['id']}")
patient["address"] = "2 Main Street"
check("Update patient", "PUT", f"patients/{person['id']}", patient)
day = (datetime.date.today() + datetime.timedelta(days=10)).isoformat()
slot = {"doctorId": doc["id"], "date": day, "startTime": "09:00", "endTime": "09:30"}
first = check("Create slot", "POST", "availability-slots", slot, 201)
check("Read slot", "GET", f"availability-slots/{first['id']}")
check("Reject overlapping slot", "POST", "availability-slots", dict(slot, startTime="09:15", endTime="09:45"), 409)
check("Update slot", "PUT", f"availability-slots/{first['id']}", dict(slot, status="UNAVAILABLE"))
check("Reject unavailable booking", "POST", "appointments",
      {"patientId": person["id"], "slotId": first["id"], "reason": "Verification"}, 409)
check("Delete unused slot", "DELETE", f"availability-slots/{first['id']}", expected=204)
check("Reject past slot", "POST", "availability-slots",
      dict(slot, date=(datetime.date.today() - datetime.timedelta(days=1)).isoformat()), 400)
check("Delete unused patient", "DELETE", f"patients/{person['id']}", expected=204)
check("Delete unused doctor", "DELETE", f"doctors/{doc['id']}", expected=204)
check("Delete unused department", "DELETE", f"departments/{dep['id']}", expected=204)
check("Reject malformed phone", "POST", "patients", dict(patient, code=RUN + "X", phone="-------"), 400)
print(json.dumps({"result": "PASS", "checks": results}, indent=2))
