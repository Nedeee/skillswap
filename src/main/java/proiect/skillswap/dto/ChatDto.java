package proiect.skillswap.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class ChatDto {
    private Long id;
    private Long sessionId;
    private String senderName;
    private String message;
    private LocalDateTime sentAt;
}