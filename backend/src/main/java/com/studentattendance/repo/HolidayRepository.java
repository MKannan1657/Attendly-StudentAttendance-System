
package com.studentattendance.repo;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.studentattendance.model.Holiday;

public interface HolidayRepository extends MongoRepository<Holiday, String> {

    Optional<Holiday> findByDate(LocalDate date);

    boolean existsByDate(LocalDate date);

    List<Holiday> findByDateBetweenOrderByDateAsc(
        LocalDate startDate,
        LocalDate endDate
    );

    List<Holiday> findAllByOrderByDateAsc();
}
