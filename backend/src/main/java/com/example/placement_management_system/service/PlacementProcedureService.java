package com.example.placement_management_system.service;

import com.example.placement_management_system.entity.Application;
import com.example.placement_management_system.entity.Job;
import com.example.placement_management_system.entity.Student;
import com.example.placement_management_system.repository.ApplicationRepository;
import com.example.placement_management_system.repository.JobRepository;
import com.example.placement_management_system.repository.PlacementProcedureRepository;
import com.example.placement_management_system.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
public class PlacementProcedureService {

    private final PlacementProcedureRepository procedureRepository;
    private final StudentRepository studentRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final boolean emulateProcedures;

    public PlacementProcedureService(
            PlacementProcedureRepository procedureRepository,
            StudentRepository studentRepository,
            JobRepository jobRepository,
            ApplicationRepository applicationRepository,
            @Value("${app.db.emulate-procedures:false}") boolean emulateProcedures) {
        this.procedureRepository = procedureRepository;
        this.studentRepository = studentRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.emulateProcedures = emulateProcedures;
    }

    @Transactional
    public void applyForJob(Integer studentId, Integer jobId) {
        if (studentId != null) {
            Student student = studentRepository.findById(studentId).orElse(null);
            if (student != null && Boolean.TRUE.equals(student.getIsArchived())) {
                throw new IllegalStateException("Archived students are not eligible to apply for jobs.");
            }
        }

        if (!emulateProcedures) {
            procedureRepository.applyForJob(studentId, jobId);
            return;
        }

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student does not exist"));

        if ("PLACED".equalsIgnoreCase(student.getPlacementStatus())) {
            throw new IllegalStateException("Student is already placed");
        }

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Job does not exist"));

        if (job.getDeadline() != null && LocalDate.now().isAfter(job.getDeadline())) {
            throw new IllegalStateException("Application deadline has passed");
        }

        if (job.getMinCgpa() != null && (student.getCgpa() == null || student.getCgpa() < job.getMinCgpa())) {
            throw new IllegalStateException("Student does not meet CGPA requirement");
        }

        int studentBacklogs = student.getBacklogs() != null ? student.getBacklogs() : 0;
        if (job.getMaxBacklogs() != null && studentBacklogs > job.getMaxBacklogs()) {
            throw new IllegalStateException("Student has too many backlogs");
        }

        boolean alreadyApplied = applicationRepository.findByStudent_StudentId(studentId).stream()
                .anyMatch(app -> app.getJob() != null && jobId.equals(app.getJob().getJobId()));
        if (alreadyApplied) {
            throw new IllegalStateException("You have already applied for this job.");
        }

        int nextId = applicationRepository.findAll().stream()
                .mapToInt(a -> a.getApplicationId() != null ? a.getApplicationId() : 0)
                .max()
                .orElse(300);
        int newApplicationId = Math.max(nextId, 300) + 1;

        Application application = new Application();
        application.setApplicationId(newApplicationId);
        application.setStudent(student);
        application.setJob(job);
        application.setApplicationDate(LocalDate.now());
        application.setStatus("APPLIED");
        applicationRepository.save(application);
    }
}