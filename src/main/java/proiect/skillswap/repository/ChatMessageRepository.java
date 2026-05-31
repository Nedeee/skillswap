package proiect.skillswap.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import proiect.skillswap.model.ChatMessage;
import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    // Aducem mesajele in ordinea in care au fost trimise
    List<ChatMessage> findBySessionIdOrderBySentAtAsc(Long sessionId);
}