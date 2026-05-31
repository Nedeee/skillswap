package proiect.skillswap.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class ReviewDto {
    private Integer rating;
    private String comment;
    private String reviewerName;
    private String skillName;
    private LocalDateTime createdAt;
}