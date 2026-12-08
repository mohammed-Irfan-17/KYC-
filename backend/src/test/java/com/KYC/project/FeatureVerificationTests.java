package com.KYC.project;

import com.KYC.project.dto.EventResponseDTO;
import com.KYC.project.dto.RegisterDTO;
import com.KYC.project.dto.UserRequestdto;
import com.KYC.project.dto.organizer.AppliedUsersDTO;
import com.KYC.project.entity.*;
import com.KYC.project.repository.*;
import com.KYC.project.service.*;
import com.cloudinary.Cloudinary;
import com.cloudinary.Uploader;
import com.cloudinary.utils.ObjectUtils;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.lang.reflect.Proxy;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;

class FeatureVerificationTests {

    private Validator validator;

    @BeforeEach
    void setUp() {
        validator = Validation.buildDefaultValidatorFactory().getValidator();
    }

    @SuppressWarnings("unchecked")
    private <T> T repoProxy(Class<T> iface, Map<String, java.util.function.Function<Object[], Object>> handlers) {
        return (T) Proxy.newProxyInstance(
                iface.getClassLoader(),
                new Class<?>[]{iface},
                (proxy, method, args) -> {
                    var fn = handlers.get(method.getName());
                    if (fn != null) {
                        return fn.apply(args == null ? new Object[0] : args);
                    }
                    throw new UnsupportedOperationException("Unstubbed method: " + method.getName());
                }
        );
    }

    @Test
    void eventStatusResolvesLiveUpcomingEndedAndCancelled() {
        LocalDateTime now = LocalDateTime.now();

        Event upcoming = new Event();
        upcoming.setStatus(Status.PUBLISHED);
        upcoming.setStartTime(now.plusDays(1));
        upcoming.setEndTime(now.plusDays(2));
        assertEquals(EventStatus.UPCOMING, Event.resolveEventStatus(upcoming));

        Event live = new Event();
        live.setStatus(Status.PUBLISHED);
        live.setStartTime(now.minusHours(1));
        live.setEndTime(now.plusHours(2));
        assertEquals(EventStatus.LIVE, Event.resolveEventStatus(live));

        Event ended = new Event();
        ended.setStatus(Status.PUBLISHED);
        ended.setStartTime(now.minusDays(2));
        ended.setEndTime(now.minusDays(1));
        assertEquals(EventStatus.ENDED, Event.resolveEventStatus(ended));

        Event cancelled = new Event();
        cancelled.setStatus(Status.CANCELLED);
        cancelled.setStartTime(now.minusHours(1));
        cancelled.setEndTime(now.plusHours(2));
        assertEquals(EventStatus.CANCELLED, Event.resolveEventStatus(cancelled));
    }

    @Test
    void registerDtoValidatesAllSixFields() {
        RegisterDTO invalid = new RegisterDTO("", "bad-email", "123", "", "", "");
        Set<ConstraintViolation<RegisterDTO>> violations = validator.validate(invalid);
        assertEquals(6, violations.size());

        RegisterDTO valid = new RegisterDTO(
                "Aarav Sharma",
                "aarav@college.edu",
                "+91 9876543210",
                "NIT Campus",
                "3rd Year",
                "Excited to collaborate on campus projects"
        );
        assertTrue(validator.validate(valid).isEmpty());
    }

    @Test
    void registrationStoresAllFieldsAndCancelsWithoutDeleting() {
        User student = new User();
        student.setId(10L);
        student.setUsername("studentUser");
        student.setEmail("account@college.edu");

        User organizer = new User();
        organizer.setId(20L);
        organizer.setUsername("orgUser");

        Event event = new Event();
        event.setId(5L);
        event.setName("Campus Hackathon");
        event.setStatus(Status.PUBLISHED);
        event.setStartTime(LocalDateTime.now().plusDays(3));
        event.setEndTime(LocalDateTime.now().plusDays(4));
        event.setCreatedBy(organizer);

        List<Registration> store = new ArrayList<>();
        AtomicInteger deleteCalls = new AtomicInteger();

        EventRepository eventRepo = repoProxy(EventRepository.class, Map.of(
                "findById", args -> Objects.equals(args[0], 5L) ? Optional.of(event) : Optional.empty()
        ));

        RegistrationRepository regRepo = repoProxy(RegistrationRepository.class, Map.of(
                "findByUser_idAndEvent_id", args -> store.stream()
                        .filter(r -> Objects.equals(r.getUser().getId(), args[0])
                                && Objects.equals(r.getEvent().getId(), args[1]))
                        .findFirst()
                        .orElse(null),
                "save", args -> {
                    Registration r = (Registration) args[0];
                    if (!store.contains(r)) {
                        store.add(r);
                    }
                    return r;
                },
                "delete", args -> {
                    deleteCalls.incrementAndGet();
                    return null;
                },
                "findByUser_idAndRegistrationStatus", args -> store.stream()
                        .filter(r -> Objects.equals(r.getUser().getId(), args[0])
                                && r.getRegistrationStatus() == args[1])
                        .toList()
        ));

        RegistrationService registrationService = new RegistrationService(regRepo, eventRepo);

        RegisterDTO dto = new RegisterDTO(
                "Aarav Sharma",
                "aarav.form@college.edu",
                "+91 9876543210",
                "Tech Institute",
                "3rd Year",
                "Want to build a prototype"
        );

        String response = registrationService.register(5L, student, dto);
        assertEquals("Event registered successfully", response);
        assertEquals(1, store.size());

        Registration saved = store.get(0);
        assertEquals("Aarav Sharma", saved.getName());
        assertEquals("aarav.form@college.edu", saved.getEmail());
        assertEquals("+91 9876543210", saved.getPhoneNumber());
        assertEquals("Tech Institute", saved.getCollege());
        assertEquals("3rd Year", saved.getYear());
        assertEquals("Want to build a prototype", saved.getReasonToJoin());
        assertEquals(RegistrationStatus.REGISTERED, saved.getRegistrationStatus());
        assertEquals("account@college.edu", student.getEmail());

        String cancelResp = registrationService.cancelRegistration(10L, 5L);
        assertEquals("Event registration cancelled successfully", cancelResp);
        assertEquals(RegistrationStatus.CANCELLED, saved.getRegistrationStatus());
        assertEquals(0, deleteCalls.get());

        List<EventResponseDTO> cancelledEvents = registrationService.getCancelledEvents(10L);
        assertEquals(1, cancelledEvents.size());
        assertEquals(RegistrationStatus.CANCELLED, cancelledEvents.get(0).getRegistrationStatus());
        assertEquals(EventStatus.UPCOMING, cancelledEvents.get(0).getEventStatus());
    }

    @Test
    void organizerApplicantsReturnsAllSixFieldsFromRegistration() {
        User organizer = new User();
        organizer.setId(20L);
        organizer.setUsername("orgUser");

        Event event = new Event();
        event.setId(7L);
        event.setCreatedBy(organizer);

        Registration reg = new Registration();
        reg.setEvent(event);
        reg.setName("Meera Patel");
        reg.setEmail("meera@campus.edu");
        reg.setPhoneNumber("9876501234");
        reg.setCollege("Engineering College");
        reg.setYear("2nd Year");
        reg.setReasonToJoin("Interested in AI workshops");
        reg.setRegistrationStatus(RegistrationStatus.REGISTERED);

        EventRepository eventRepo = repoProxy(EventRepository.class, Map.of(
                "findById", args -> Objects.equals(args[0], 7L) ? Optional.of(event) : Optional.empty()
        ));
        RegistrationRepository regRepo = repoProxy(RegistrationRepository.class, Map.of(
                "findByEvent_IdAndRegistrationStatus", args -> List.of(reg)
        ));

        OrganizerEventService organizerEventService = new OrganizerEventService(
                eventRepo,
                regRepo,
                new ImageUploadService(new Cloudinary(ObjectUtils.asMap(
                        "cloud_name", "demo", "api_key", "key", "api_secret", "secret"
                )))
        );

        List<AppliedUsersDTO> applicants = organizerEventService.getRegisteredUsers(7L, organizer);
        assertEquals(1, applicants.size());
        AppliedUsersDTO applicant = applicants.get(0);
        assertEquals("Meera Patel", applicant.getName());
        assertEquals("meera@campus.edu", applicant.getEmail());
        assertEquals("9876501234", applicant.getPhoneNumber());
        assertEquals("Engineering College", applicant.getCollege());
        assertEquals("2nd Year", applicant.getYear());
        assertEquals("Interested in AI workshops", applicant.getReasonToJoin());
    }

    @Test
    void automaticProfileCreationRunsOnceOnSignupWithoutDuplicates() {
        Role studentRole = new Role();
        studentRole.setId(1L);
        studentRole.setRolename("STUDENT");

        List<StudentProfile> profiles = new ArrayList<>();

        RoleRepository roleRepo = repoProxy(RoleRepository.class, Map.of(
                "findByRolename", args -> Optional.of(studentRole)
        ));
        UserRepository userRepo = repoProxy(UserRepository.class, Map.of(
                "existsByUsername", args -> false,
                "existsByEmail", args -> false,
                "save", args -> {
                    User u = (User) args[0];
                    u.setId(99L);
                    return u;
                }
        ));
        StudentProfileRepository studentProfileRepo = repoProxy(StudentProfileRepository.class, Map.of(
                "findByUser_Id", args -> profiles.stream()
                        .filter(p -> Objects.equals(p.getUser().getId(), args[0]))
                        .findFirst(),
                "save", args -> {
                    StudentProfile p = (StudentProfile) args[0];
                    profiles.add(p);
                    return p;
                }
        ));
        OrganizerProfileRepository organizerProfileRepo = repoProxy(OrganizerProfileRepository.class, Map.of());

        StudentProfileService studentProfileService =
                new StudentProfileService(studentProfileRepo, userRepo);
        OrganizerProfileService organizerProfileService =
                new OrganizerProfileService(organizerProfileRepo, userRepo);

        UserService userService = new UserService(
                userRepo,
                roleRepo,
                studentProfileService,
                organizerProfileService
        );

        UserRequestdto req = new UserRequestdto("Rohan Verma", "secret", "rohan@campus.edu", studentRole);
        userService.addUser(req);

        assertEquals(1, profiles.size());
        assertEquals("Rohan Verma", profiles.get(0).getFullName());
        assertEquals("rohan@campus.edu", profiles.get(0).getEmail());

        studentProfileService.ensureProfileExists(profiles.get(0).getUser());
        assertEquals(1, profiles.size());
    }

    @Test
    void imageUploadServiceValidatesAndDeletesCloudinaryAssets() throws Exception {
        List<String> destroyedPublicIds = new ArrayList<>();
        Cloudinary fakeCloudinary = new Cloudinary(ObjectUtils.asMap(
                "cloud_name", "demo",
                "api_key", "key",
                "api_secret", "secret"
        )) {
            @Override
            public Uploader uploader() {
                return new Uploader(this, null) {
                    @Override
                    public Map upload(Object file, Map options) {
                        return Map.of(
                                "secure_url", "https://res.cloudinary.com/demo/image/upload/sample.png",
                                "public_id", "knowyourcampus/events/sample"
                        );
                    }

                    @Override
                    public Map destroy(String publicId, Map options) {
                        destroyedPublicIds.add(publicId);
                        return Map.of("result", "ok");
                    }
                };
            }
        };

        ImageUploadService service = new ImageUploadService(fakeCloudinary);

        MockMultipartFile invalidType = new MockMultipartFile(
                "file", "doc.pdf", "application/pdf", new byte[]{1, 2, 3}
        );
        assertThrows(IllegalArgumentException.class,
                () -> service.uploadImage(invalidType, "knowyourcampus/events"));

        MockMultipartFile validPng = new MockMultipartFile(
                "file", "banner.png", "image/png", new byte[]{1, 2, 3, 4}
        );
        Map<String, String> uploaded = service.uploadImage(validPng, "knowyourcampus/events");
        assertEquals("https://res.cloudinary.com/demo/image/upload/sample.png", uploaded.get("imageUrl"));
        assertEquals("knowyourcampus/events/sample", uploaded.get("publicId"));

        service.deleteImage("knowyourcampus/events/sample");
        assertEquals(List.of("knowyourcampus/events/sample"), destroyedPublicIds);

        Cloudinary unconfiguredCloudinary = new Cloudinary(ObjectUtils.asMap(
                "cloud_name", "demo",
                "api_key", "key",
                "api_secret", ""
        ));
        ImageUploadService unconfiguredService = new ImageUploadService(unconfiguredCloudinary);
        assertThrows(IllegalStateException.class,
                () -> unconfiguredService.uploadImage(validPng, "knowyourcampus/events"));
    }

    @Test
    void cancellingOrganizerCancelledEventRegistrationThrowsBadRequest() {
        Event event = new Event();
        event.setId(3L);
        event.setStatus(Status.CANCELLED);

        Registration reg = new Registration();
        reg.setEvent(event);
        reg.setRegistrationStatus(RegistrationStatus.REGISTERED);

        RegistrationRepository regRepo = repoProxy(RegistrationRepository.class, Map.of(
                "findByUser_idAndEvent_id", args -> reg
        ));
        EventRepository eventRepo = repoProxy(EventRepository.class, Map.of());

        RegistrationService service = new RegistrationService(regRepo, eventRepo);
        assertThrows(ResponseStatusException.class, () -> service.cancelRegistration(1L, 3L));
    }
}
