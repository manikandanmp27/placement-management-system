package com.example.placement_management_system.config;

import com.example.placement_management_system.entity.*;
import com.example.placement_management_system.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Component
@Profile({"local", "h2"})
@Order(5)
public class LocalSampleDataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(LocalSampleDataInitializer.class);

    private final DepartmentRepository departmentRepository;
    private final CompanyRepository companyRepository;
    private final StudentRepository studentRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;
    private final PlacementRepository placementRepository;

    public LocalSampleDataInitializer(
            DepartmentRepository departmentRepository,
            CompanyRepository companyRepository,
            StudentRepository studentRepository,
            JobRepository jobRepository,
            ApplicationRepository applicationRepository,
            InterviewRepository interviewRepository,
            PlacementRepository placementRepository) {
        this.departmentRepository = departmentRepository;
        this.companyRepository = companyRepository;
        this.studentRepository = studentRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.interviewRepository = interviewRepository;
        this.placementRepository = placementRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (departmentRepository.count() > 0) {
            logger.info("Local sample data already present. Skipping seed.");
            return;
        }

        logger.info("Seeding local H2 sample data for CampusHire...");

        Department cse = saveDept(1, "Computer Science and Engineering");
        Department ece = saveDept(2, "Electronics and Communication Engineering");
        Department eee = saveDept(3, "Electrical and Electronics Engineering");
        Department mech = saveDept(4, "Mechanical Engineering");
        Department civil = saveDept(5, "Civil Engineering");

        Company tcs = saveCompany(1, "TCS", "Information Technology", "Bengaluru", "https://www.tcs.com");
        Company infosys = saveCompany(2, "Infosys", "Information Technology", "Bengaluru", "https://www.infosys.com");
        Company wipro = saveCompany(3, "Wipro", "Information Technology", "Bengaluru", "https://www.wipro.com");
        Company accenture = saveCompany(4, "Accenture", "Information Technology", "Bengaluru", "https://www.accenture.com");
        Company deloitte = saveCompany(5, "Deloitte", "Consulting", "Bengaluru", "https://www.deloitte.com");

        Student s101 = saveStudent(101, "Aarav Sharma", "aarav@example.com", "9876500001", cse, 2027, 8.70, 0, "NOT_PLACED");
        Student s102 = saveStudent(102, "Ananya Rao", "ananya@example.com", "9876500002", cse, 2027, 9.10, 0, "NOT_PLACED");
        Student s103 = saveStudent(103, "Rahul Kumar", "rahul@example.com", "9876500003", ece, 2027, 8.20, 1, "NOT_PLACED");
        Student s104 = saveStudent(104, "Sneha Patel", "sneha@example.com", "9876500004", eee, 2027, 7.90, 0, "NOT_PLACED");
        Student s105 = saveStudent(105, "Vikram Singh", "vikram@example.com", "9876500005", mech, 2027, 7.50, 2, "NOT_PLACED");
        Student s106 = saveStudent(106, "Priya Nair", "priya@example.com", "9876500006", cse, 2027, 8.90, 0, "PLACED");
        Student s107 = saveStudent(107, "Karthik Reddy", "karthik@example.com", "9876500007", ece, 2027, 8.40, 0, "NOT_PLACED");
        Student s108 = saveStudent(108, "Meera Iyer", "meera@example.com", "9876500008", eee, 2027, 9.00, 0, "NOT_PLACED");
        Student s109 = saveStudent(109, "Arjun Das", "arjun@example.com", "9876500009", civil, 2027, 7.80, 1, "NOT_PLACED");
        Student s110 = saveStudent(110, "Neha Joshi", "neha@example.com", "9876500010", cse, 2027, 8.60, 0, "PLACED");

        Job j201 = saveJob(201, tcs, "Software Engineer", "Full Time", 800000.00, 7.50, 0, LocalDate.now().plusDays(45), "Software development role");
        Job j202 = saveJob(202, tcs, "System Engineer", "Full Time", 600000.00, 7.00, 1, LocalDate.now().plusDays(50), "System development and support role");
        Job j203 = saveJob(203, infosys, "Software Developer", "Full Time", 750000.00, 7.50, 0, LocalDate.now().plusDays(55), "Application development role");
        Job j204 = saveJob(204, infosys, "Data Analyst", "Full Time", 700000.00, 7.00, 1, LocalDate.now().plusDays(60), "Data analysis and reporting role");
        Job j205 = saveJob(205, wipro, "Project Engineer", "Full Time", 650000.00, 7.00, 1, LocalDate.now().plusDays(65), "Engineering and project role");
        Job j206 = saveJob(206, accenture, "Application Developer", "Full Time", 850000.00, 8.00, 0, LocalDate.now().plusDays(70), "Application development role");
        Job j207 = saveJob(207, accenture, "Cloud Engineer", "Full Time", 900000.00, 8.00, 0, LocalDate.now().plusDays(75), "Cloud infrastructure role");
        Job j208 = saveJob(208, deloitte, "Technology Analyst", "Full Time", 800000.00, 7.50, 0, LocalDate.now().plusDays(80), "Technology consulting role");

        Application a301 = saveApp(301, s101, j201, "APPLIED", 20);
        Application a302 = saveApp(302, s102, j201, "SHORTLISTED", 19);
        saveApp(303, s103, j202, "APPLIED", 18);
        Application a304 = saveApp(304, s104, j203, "SHORTLISTED", 17);
        saveApp(305, s105, j205, "REJECTED", 16);
        Application a306 = saveApp(306, s106, j206, "SHORTLISTED", 15);
        saveApp(307, s107, j203, "APPLIED", 14);
        Application a308 = saveApp(308, s108, j204, "SHORTLISTED", 13);
        saveApp(309, s109, j205, "APPLIED", 12);
        saveApp(310, s110, j208, "SELECTED", 11);
        saveApp(311, s101, j203, "APPLIED", 10);
        Application a312 = saveApp(312, s102, j206, "SHORTLISTED", 9);
        Application a315 = saveApp(315, s106, j208, "SELECTED", 8);
        Application a317 = saveApp(317, s108, j206, "SHORTLISTED", 7);
        Application a319 = saveApp(319, s110, j201, "SHORTLISTED", 6);
        saveApp(320, s102, j207, "APPLIED", 5);

        interviewRepository.saveAll(List.of(
                createInterview(401, a302, 1, "Technical", LocalDate.now().minusDays(4), "Passed"),
                createInterview(402, a302, 2, "HR", LocalDate.now().plusDays(3), "Pending"),
                createInterview(403, a304, 1, "Aptitude", LocalDate.now().minusDays(3), "Passed"),
                createInterview(404, a304, 2, "Technical", LocalDate.now().plusDays(4), "Passed"),
                createInterview(405, a306, 1, "Technical", LocalDate.now().minusDays(2), "Passed"),
                createInterview(406, a308, 1, "Aptitude", LocalDate.now().minusDays(2), "Passed"),
                createInterview(407, a308, 2, "HR", LocalDate.now().plusDays(6), "Pending"),
                createInterview(408, a312, 1, "Technical", LocalDate.now().plusDays(2), "Passed"),
                createInterview(409, a315, 1, "Technical", LocalDate.now().minusDays(5), "Passed"),
                createInterview(410, a315, 2, "HR", LocalDate.now().minusDays(2), "Passed"),
                createInterview(411, a317, 1, "Technical", LocalDate.now().plusDays(7), "Pending"),
                createInterview(412, a319, 1, "Technical", LocalDate.now().minusDays(1), "Passed")
        ));

        placementRepository.saveAll(List.of(
                createPlacement(501, s110, deloitte, j208, 800000.00),
                createPlacement(502, s106, accenture, j208, 800000.00)
        ));

        logger.info("Local H2 sample data seeded successfully.");
    }

    private Department saveDept(int id, String name) {
        Department d = new Department();
        d.setDepartmentId(id);
        d.setDepartmentName(name);
        return departmentRepository.save(d);
    }

    private Company saveCompany(int id, String name, String industry, String location, String website) {
        Company c = new Company();
        c.setCompanyId(id);
        c.setCompanyName(name);
        c.setIndustry(industry);
        c.setLocation(location);
        c.setWebsite(website);
        return companyRepository.save(c);
    }

    private Student saveStudent(int id, String name, String email, String phone, Department dept, int year, double cgpa, int backlogs, String status) {
        Student s = new Student();
        s.setStudentId(id);
        s.setName(name);
        s.setEmail(email);
        s.setPhone(phone);
        s.setDepartment(dept);
        s.setGraduationYear(year);
        s.setCgpa(cgpa);
        s.setBacklogs(backlogs);
        s.setPlacementStatus(status);
        s.setIsArchived(false);
        return studentRepository.save(s);
    }

    private Job saveJob(int id, Company company, String title, String type, double pkg, double minCgpa, int maxBacklogs, LocalDate deadline, String desc) {
        Job j = new Job();
        j.setJobId(id);
        j.setCompany(company);
        j.setJobTitle(title);
        j.setJobType(type);
        j.setPackageAmount(pkg);
        j.setMinCgpa(minCgpa);
        j.setMaxBacklogs(maxBacklogs);
        j.setDeadline(deadline);
        j.setJobDescription(desc);
        return jobRepository.save(j);
    }

    private Application saveApp(int id, Student s, Job j, String status, int daysAgo) {
        Application a = new Application();
        a.setApplicationId(id);
        a.setStudent(s);
        a.setJob(j);
        a.setApplicationDate(LocalDate.now().minusDays(daysAgo));
        a.setStatus(status);
        return applicationRepository.save(a);
    }

    private Interview createInterview(int id, Application app, int round, String type, LocalDate date, String result) {
        Interview i = new Interview();
        i.setInterviewId(id);
        i.setApplication(app);
        i.setRoundNumber(round);
        i.setRoundType(type);
        i.setInterviewDate(date);
        i.setResult(result);
        return i;
    }

    private Placement createPlacement(int id, Student s, Company c, Job j, double pkg) {
        Placement p = new Placement();
        p.setPlacementId(id);
        p.setStudent(s);
        p.setCompany(c);
        p.setJob(j);
        p.setPlacementDate(LocalDate.now().minusDays(2));
        p.setPackageAmount(pkg);
        p.setJoiningDate(LocalDate.now().plusMonths(6));
        return p;
    }
}
