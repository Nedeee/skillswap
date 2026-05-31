package proiect.skillswap.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import proiect.skillswap.dto.ChatDto;
import proiect.skillswap.model.ChatMessage;
import proiect.skillswap.model.Session;
import proiect.skillswap.model.User;
import proiect.skillswap.repository.ChatMessageRepository;
import proiect.skillswap.repository.SessionRepository;
import proiect.skillswap.repository.UserRepository;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ChatController {

    private final ChatMessageRepository chatRepository;
    private final SessionRepository sessionRepository;
    private final UserRepository userRepository;

    // 1. Obtine mesajele pentru o sesiune
    @GetMapping("/{sessionId}")
    public ResponseEntity<List<ChatDto>> getMessages(@PathVariable Long sessionId) {
        List<ChatDto> messages = chatRepository.findBySessionIdOrderBySentAtAsc(sessionId)
                .stream()
                .map(msg -> ChatDto.builder()
                        .id(msg.getId())
                        .sessionId(msg.getSession().getId())
                        .senderName(msg.getSender().getUsername())
                        .message(msg.getMessage())
                        .sentAt(msg.getSentAt())
                        .build())
                .collect(Collectors.toList());

        return ResponseEntity.ok(messages);
    }

    // 2. Trimite un mesaj nou
    @PostMapping("/{sessionId}")
    public ResponseEntity<ChatDto> sendMessage(@PathVariable Long sessionId, @RequestBody Map<String, String> payload) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User sender = userRepository.findByEmail(email).orElseThrow();
        Session session = sessionRepository.findById(sessionId).orElseThrow();

        // Validare de securitate
        if (!session.getInitiator().getId().equals(sender.getId()) && !session.getMentor().getId().equals(sender.getId())) {
            throw new RuntimeException("Nu ai acces la acest chat!");
        }

        ChatMessage msg = ChatMessage.builder()
                .session(session)
                .sender(sender)
                .message(payload.get("message"))
                .build();

        chatRepository.save(msg);

        return ResponseEntity.ok(ChatDto.builder()
                .id(msg.getId())
                .sessionId(msg.getSession().getId())
                .senderName(msg.getSender().getUsername())
                .message(msg.getMessage())
                .sentAt(msg.getSentAt())
                .build());
    }
}