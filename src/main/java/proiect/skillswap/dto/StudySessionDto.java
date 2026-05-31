package proiect.skillswap.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class StudySessionDto {
    private Long id;
    private String requesterName;
    private String mentorName;
    private String skillName;
    private String status;
    private LocalDateTime createdAt;
}