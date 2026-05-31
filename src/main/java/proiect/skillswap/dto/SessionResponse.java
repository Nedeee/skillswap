package proiect.skillswap.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class SessionResponse {
    private Long id;
    private String initiatorName;
    private String mentorName;
    private String skillName;
    private LocalDateTime scheduledAt;
    private String type;
    private String locationOrLink;
    private String status;
    private Long mentorId;
}