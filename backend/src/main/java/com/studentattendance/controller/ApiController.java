
package com.studentattendance.controller;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.studentattendance.model.*;
import com.studentattendance.repo.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://127.0.0.1:5173"
})
public class ApiController {

    private final StudentRepository students;
    private final AttendanceRepository attendance;

    public ApiController(StudentRepository s, AttendanceRepository a) {
        students = s;
        attendance = a;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok");
    }

    @GetMapping("/students")
    public List<Student> allStudents() {
        return students.findAll().stream()
            .sorted(Comparator.comparing(
                Student::getRollNumber,
                String.CASE_INSENSITIVE_ORDER
            ))
            .toList();
    }

    @PostMapping("/students")
    @ResponseStatus(HttpStatus.CREATED)
    public Student createStudent(@Valid @RequestBody Student s) {
        if (students.findByRollNumberIgnoreCase(s.getRollNumber()).isPresent()) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT, "Roll number already exists"
            );
        }

        s.setId(null);
        s.setRollNumber(s.getRollNumber().trim());
        s.setName(s.getName().trim());

        return students.save(s);
    }

    @PutMapping("/students/{id}")
    public Student updateStudent(
        @PathVariable String id,
        @Valid @RequestBody Student input
    ) {
        Student s = students.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Student not found"
            ));

        students.findByRollNumberIgnoreCase(input.getRollNumber())
            .filter(other -> !other.getId().equals(id))
            .ifPresent(other -> {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Roll number already exists"
                );
            });

        s.setName(input.getName().trim());
        s.setRollNumber(input.getRollNumber().trim());
        s.setDepartment(input.getDepartment().trim());
        s.setEmail(input.getEmail());
        s.setPhone(input.getPhone());
        s.setActive(input.isActive());

        return students.save(s);
    }

    @DeleteMapping("/students/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteStudent(@PathVariable String id) {
        if (!students.existsById(id)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Student not found"
            );
        }

        students.deleteById(id);

        attendance.deleteAll(
            attendance.findAll().stream()
                .filter(a -> id.equals(a.getStudentId()))
                .toList()
        );
    }

    @GetMapping("/attendance")
    public List<AttendanceRecord> daily(
        @RequestParam(defaultValue = "") String date
    ) {
        LocalDate d = date.isBlank()
            ? LocalDate.now()
            : LocalDate.parse(date);

        return attendance.findByDate(d);
    }

    public static class AttendanceItem {
        public String studentId;
        public String status;
        public String note;
    }

    public static class BulkAttendance {
        public String date;
        public List<AttendanceItem> records;
    }

    @PostMapping("/attendance/bulk")
    public Map<String, Object> saveAttendance(
        @RequestBody BulkAttendance request
    ) {
        if (request.date == null || request.records == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Date and records are required"
            );
        }

        LocalDate date = LocalDate.parse(request.date);
        Set<String> seen = new HashSet<>();

        for (AttendanceItem item : request.records) {

            if (item.studentId == null || !seen.add(item.studentId)) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Missing or duplicate student in request"
                );
            }

            if (!Set.of("PRESENT", "ABSENT", "LATE").contains(item.status)) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Status must be PRESENT, ABSENT or LATE"
                );
            }

            Student student = students.findById(item.studentId)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Student not found: " + item.studentId
                ));

            AttendanceRecord r = attendance
                .findByStudentIdAndDate(item.studentId, date)
                .orElseGet(AttendanceRecord::new);

            r.setStudentId(student.getId());
            r.setStudentName(student.getName());
            r.setRollNumber(student.getRollNumber());
            r.setDate(date);
            r.setStatus(item.status);
            r.setNote(item.note);

            // Manual attendance must not remain marked as auto-generated.
            r.setAutoGenerated(false);

            attendance.save(r);
        }

        return Map.of(
            "message", "Attendance saved",
            "date", date.toString(),
            "saved", request.records.size()
        );
    }

    @GetMapping("/attendance/history")
    public List<AttendanceRecord> history(
        @RequestParam String studentId
    ) {
        return attendance.findByStudentIdOrderByDateDesc(studentId);
    }

    @GetMapping("/reports/summary")
    public Map<String, Object> summary(
        @RequestParam(defaultValue = "") String date
    ) {
        LocalDate d = date.isBlank()
            ? LocalDate.now()
            : LocalDate.parse(date);

        List<Student> active = students.findAll().stream()
            .filter(Student::isActive)
            .toList();

        List<AttendanceRecord> records = attendance.findByDate(d);

        long present = records.stream()
            .filter(r -> "PRESENT".equals(r.getStatus())).count();

        long late = records.stream()
            .filter(r -> "LATE".equals(r.getStatus())).count();

        long absent = records.stream()
            .filter(r -> "ABSENT".equals(r.getStatus())).count();

        long marked = records.size();

        double rate = marked == 0
            ? 0.0
            : ((present + late) * 100.0 / marked);

        return Map.of(
            "date", d.toString(),
            "totalStudents", active.size(),
            "marked", marked,
            "present", present,
            "late", late,
            "absent", absent,
            "unmarked", Math.max(0, active.size() - marked),
            "attendanceRate", Math.round(rate * 10.0) / 10.0
        );
    }

    @GetMapping("/reports/monthly")
    public Map<String, Object> monthly(
        @RequestParam(defaultValue = "") String month
    ) {
        YearMonth ym = month.isBlank()
            ? YearMonth.now()
            : YearMonth.parse(month);

        List<AttendanceRecord> rows =
            attendance.findByDateBetween(
                ym.atDay(1),
                ym.atEndOfMonth()
            );

        long present = rows.stream()
            .filter(r -> "PRESENT".equals(r.getStatus())
                || "LATE".equals(r.getStatus()))
            .count();

        long absent = rows.stream()
            .filter(r -> "ABSENT".equals(r.getStatus()))
            .count();

        return Map.of(
            "month", ym.toString(),
            "totalMarks", rows.size(),
            "presentOrLate", present,
            "absent", absent,
            "attendanceRate", rows.isEmpty()
                ? 0.0
                : Math.round(present * 1000.0 / rows.size()) / 10.0
        );
    }

    @GetMapping("/reports/low-attendance")
    public List<Map<String, Object>> lowAttendance(
        @RequestParam(defaultValue = "75") double threshold
    ) {
        if (threshold < 0 || threshold > 100) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Threshold must be between 0 and 100"
            );
        }

        List<Student> all = students.findAll().stream()
            .filter(Student::isActive)
            .toList();

        List<AttendanceRecord> rows = attendance.findAll();
        List<Map<String, Object>> result = new ArrayList<>();

        for (Student s : all) {
            List<AttendanceRecord> sr = rows.stream()
                .filter(r -> s.getId().equals(r.getStudentId()))
                .toList();

            if (sr.isEmpty()) continue;

            long attended = sr.stream()
                .filter(r -> "PRESENT".equals(r.getStatus())
                    || "LATE".equals(r.getStatus()))
                .count();

            double pct = attended * 100.0 / sr.size();

            if (pct < threshold) {
                result.add(Map.of(
                    "studentId", s.getId(),
                    "name", s.getName(),
                    "rollNumber", s.getRollNumber(),
                    "department", s.getDepartment(),
                    "attendancePercentage", Math.round(pct * 10.0) / 10.0,
                    "classesMarked", sr.size()
                ));
            }
        }

        return result.stream()
            .sorted(Comparator.comparingDouble(
                m -> ((Number) m.get("attendancePercentage")).doubleValue()
            ))
            .collect(Collectors.toList());
    }
}
