
package com.studentattendance.service;

import java.time.LocalDate;
import java.time.ZoneId;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class AttendanceScheduler {

    private static final ZoneId INDIA_ZONE =
            ZoneId.of("Asia/Kolkata");

    private final AttendanceAutomationService automationService;

    public AttendanceScheduler(
            AttendanceAutomationService automationService) {

        this.automationService = automationService;
    }

    // Runs automatically when Spring Boot finishes starting
    @EventListener(ApplicationReadyEvent.class)
    public void recoverAttendanceOnStartup() {

        System.out.println(
                "Attendly started. Checking for missed attendance..."
        );

        try {
            int generated =
                    automationService.recoverMissedAttendance();

            System.out.println(
                    "Startup recovery completed. Records generated: "
                    + generated
            );

        } catch (Exception e) {

            System.err.println(
                    "Attendance recovery failed: " + e.getMessage()
            );

            e.printStackTrace();
        }
    }

    // Runs every day at 12:05 AM Indian time
    @Scheduled(
            cron = "0 5 0 * * *",
            zone = "Asia/Kolkata"
    )
    public void automaticallyGenerateAttendance() {

        LocalDate today = LocalDate.now(INDIA_ZONE);

        int generated =
                automationService.generateAttendance(today);

        System.out.println(
                "Automatic attendance completed for "
                + today
                + ". Records generated: "
                + generated
        );
    }
}
