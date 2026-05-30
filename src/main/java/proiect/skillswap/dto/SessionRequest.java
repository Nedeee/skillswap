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
public class SessionRequest {
    private Long mentorId;
    private Long skillId;
    private LocalDateTime scheduledAt;
    private String type; // ONLINE sau PHYSICAL
    private String locationOrLink;
}