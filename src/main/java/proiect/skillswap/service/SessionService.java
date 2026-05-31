package proiect.skillswap.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import proiect.skillswap.dto.SessionRequest;
import proiect.skillswap.dto.SessionResponse;
import proiect.skillswap.model.*;
import proiect.skillswap.repository.SessionRepository;
import proiect.skillswap.repository.SkillRepository;
import proiect.skillswap.repository.UserRepository;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SessionService {

    private final SessionRepository sessionRepository;
    private final UserRepository userRepository;
    private final SkillRepository skillRepository;

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User nu a fost gasit"));
    }

    // 1. Elevul cere o sesiune
    @Transactional
    public SessionResponse createSession(SessionRequest request) {
        User initiator = getCurrentUser();

        if (initiator.getSkillCoins() < 1) {
            throw new RuntimeException("Nu ai suficiente SkillCoins pentru a rezerva o sesiune!");
        }

        User mentor = userRepository.findById(request.getMentorId())
                .orElseThrow(() -> new RuntimeException("Mentorul nu a fost gasit"));
        Skill skill = skillRepository.findById(request.getSkillId())
                .orElseThrow(() -> new RuntimeException("Skill-ul nu a fost gasit"));

        // Blocam o moneda (o scadem temporar din contul elevului)
        initiator.setSkillCoins(initiator.getSkillCoins() - 1);
        userRepository.save(initiator);

        Session session = Session.builder()
                .initiator(initiator)
                .mentor(mentor)
                .skill(skill)
                .scheduledAt(request.getScheduledAt())
                .type(SessionType.valueOf(request.getType().toUpperCase()))
                .locationOrLink(request.getLocationOrLink())
                .status(SessionStatus.PENDING)
                .build();

        return mapToResponse(sessionRepository.save(session));
    }

    // 2. Mentorul accepta sesiunea
    @Transactional
    public SessionResponse acceptSession(Long sessionId) {
        Session session = sessionRepository.findById(sessionId).orElseThrow();
        session.setStatus(SessionStatus.ACCEPTED);
        return mapToResponse(sessionRepository.save(session));
    }

    // 3. Mentorul respinge sesiunea
    @Transactional
    public SessionResponse rejectSession(Long sessionId) {
        Session session = sessionRepository.findById(sessionId).orElseThrow();
        session.setStatus(SessionStatus.REJECTED);

        // Returnam moneda inapoi elevului
        User initiator = session.getInitiator();
        initiator.setSkillCoins(initiator.getSkillCoins() + 1);
        userRepository.save(initiator);

        return mapToResponse(sessionRepository.save(session));
    }

    // 4. Sesiunea s-a terminat cu succes
    @Transactional
    public SessionResponse completeSession(Long sessionId) {
        Session session = sessionRepository.findById(sessionId).orElseThrow();
        session.setStatus(SessionStatus.COMPLETED);

        // Transferam moneda catre mentor
        User mentor = session.getMentor();
        mentor.setSkillCoins(mentor.getSkillCoins() + 1);
        userRepository.save(mentor);

        return mapToResponse(sessionRepository.save(session));
    }

    // 5. Vezi toate sesiunile tale
    public List<SessionResponse> getMySessions() {
        User me = getCurrentUser();
        return sessionRepository.findByInitiatorIdOrMentorId(me.getId(), me.getId())
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    private SessionResponse mapToResponse(Session session) {
        return SessionResponse.builder()
                .id(session.getId())
                .initiatorName(session.getInitiator().getUsername())
                .mentorName(session.getMentor().getUsername())
                .skillName(session.getSkill().getName())
                .scheduledAt(session.getScheduledAt())
                .type(session.getType().name())
                .locationOrLink(session.getLocationOrLink())
                .status(session.getStatus().name())
                .mentorId(session.getMentor().getId())
                .build();
    }
}