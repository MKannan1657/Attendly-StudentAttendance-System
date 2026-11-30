
package com.studentattendance.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.studentattendance.model.Holiday;
import com.studentattendance.repo.HolidayRepository;

@RestController
@RequestMapping("/api/holidays")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://127.0.0.1:5173"
})
public class HolidayController {

    private final HolidayRepository holidayRepository;

    public HolidayController(HolidayRepository holidayRepository) {
        this.holidayRepository = holidayRepository;
    }

    // Get all holidays and working Saturdays
    @GetMapping
    public List<Holiday> getAllHolidays() {
        return holidayRepository.findAllByOrderByDateAsc();
    }

    // Add a holiday or working Saturday
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Holiday addHoliday(@RequestBody Holiday holiday) {

        validate(holiday);

        if (holidayRepository.existsByDate(holiday.getDate())) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "This date is already registered"
            );
        }

        return holidayRepository.save(holiday);
    }

    // Update an existing calendar entry
    @PutMapping("/{id}")
    public Holiday updateHoliday(
            @PathVariable String id,
            @RequestBody Holiday updated) {

        validate(updated);

        Holiday existing = holidayRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Calendar entry not found"
            ));

        holidayRepository.findByDate(updated.getDate())
            .filter(other -> !other.getId().equals(id))
            .ifPresent(other -> {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This date is already registered"
                );
            });

        existing.setDate(updated.getDate());
        existing.setName(updated.getName());
        existing.setType(updated.getType());

        return holidayRepository.save(existing);
    }

    // Delete a calendar entry
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteHoliday(@PathVariable String id) {

        if (!holidayRepository.existsById(id)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Calendar entry not found"
            );
        }

        holidayRepository.deleteById(id);
    }

    private void validate(Holiday holiday) {

        if (holiday.getDate() == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Date is required"
            );
        }

        if (holiday.getName() == null ||
                holiday.getName().isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Holiday or working day name is required"
            );
        }

        String type = holiday.getType();

        if (type == null ||
                !(type.equalsIgnoreCase("HOLIDAY") ||
                  type.equalsIgnoreCase("WORKING_SATURDAY"))) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Type must be HOLIDAY or WORKING_SATURDAY"
            );
        }

        if (holiday.getDate().getDayOfWeek().getValue() == 6 &&
                !type.equalsIgnoreCase("WORKING_SATURDAY")) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Saturday must be marked as WORKING_SATURDAY"
            );
        }

        if (holiday.getDate().getDayOfWeek().getValue() != 6 &&
                type.equalsIgnoreCase("WORKING_SATURDAY")) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "WORKING_SATURDAY can only be used on Saturdays"
            );
        }
    }
}
