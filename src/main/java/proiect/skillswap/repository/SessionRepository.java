package proiect.skillswap.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import proiect.skillswap.model.Session;
import proiect.skillswap.model.SessionStatus;

import java.util.List;

@Repository
public interface SessionRepository extends JpaRepository<Session, Long> {
    // Gaseste toate sesiunile unde user-ul este implicat (ca elev sau mentor)
    List<Session> findByInitiatorIdOrMentorId(Long initiatorId, Long mentorId);
    long countByMentorIdAndStatus(Long mentorId, SessionStatus status);
}
