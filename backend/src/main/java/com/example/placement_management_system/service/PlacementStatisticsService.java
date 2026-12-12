package com.example.placement_management_system.service;

import com.example.placement_management_system.entity.Department;
import com.example.placement_management_system.entity.Student;
import com.example.placement_management_system.repository.DepartmentRepository;
import com.example.placement_management_system.repository.PlacementRepository;
import com.example.placement_management_system.repository.PlacementStatisticsRepository;
import com.example.placement_management_system.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class PlacementStatisticsService {

    private final PlacementStatisticsRepository statisticsRepository;
    private final DepartmentRepository departmentRepository;
    private final StudentRepository studentRepository;
    private final PlacementRepository placementRepository;
    private final boolean emulateProcedures;

    public PlacementStatisticsService(
            PlacementStatisticsRepository statisticsRepository,
            DepartmentRepository departmentRepository,
            StudentRepository studentRepository,
            PlacementRepository placementRepository,
            @Value("${app.db.emulate-procedures:false}") boolean emulateProcedures) {
        this.statisticsRepository = statisticsRepository;
        this.departmentRepository = departmentRepository;
        this.studentRepository = studentRepository;
        this.placementRepository = placementRepository;
        this.emulateProcedures = emulateProcedures;
    }

    public List<Object[]> getStatistics(Integer departmentId) {
        if (departmentId == null || departmentId <= 0) {
            throw new IllegalArgumentException(
                    "Department ID must be positive."
            );
        }

        if (!emulateProcedures) {
            return statisticsRepository.getStatistics(departmentId);
        }

        Department dept = departmentRepository.findById(departmentId).orElse(null);
        if (dept == null) {
            return Collections.emptyList();
        }

        List<Student> deptStudents = studentRepository.findAll().stream()
                .filter(s -> s.getDepartment() != null && departmentId.equals(s.getDepartment().getDepartmentId()))
                .toList();

        Set<Integer> deptStudentIds = deptStudents.stream()
                .map(Student::getStudentId)
                .collect(Collectors.toSet());

        long totalStudents = deptStudents.size();
        long studentsPlaced = placementRepository.findAll().stream()
                .filter(p -> p.getStudent() != null && deptStudentIds.contains(p.getStudent().getStudentId()))
                .count();

        BigDecimal percentage = totalStudents == 0
                ? BigDecimal.ZERO
                : BigDecimal.valueOf(studentsPlaced * 100.0 / totalStudents).setScale(2, RoundingMode.HALF_UP);

        return List.<Object[]>of(new Object[]{
                dept.getDepartmentName(),
                totalStudents,
                studentsPlaced,
                percentage
        });
    }
}
