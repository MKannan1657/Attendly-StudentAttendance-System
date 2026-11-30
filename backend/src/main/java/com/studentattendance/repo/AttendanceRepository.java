
package com.studentattendance.repo;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.studentattendance.model.AttendanceRecord;

public interface AttendanceRepository
        extends MongoRepository<AttendanceRecord, String> {

    List<AttendanceRecord> findByDate(LocalDate date);

    List<AttendanceRecord> findByStudentIdOrderByDateDesc(String studentId);

    Optional<AttendanceRecord> findByStudentIdAndDate(
        String studentId,
        LocalDate date
    );

    List<AttendanceRecord> findByDateBetween(
        LocalDate start,
        LocalDate end
    );
}
