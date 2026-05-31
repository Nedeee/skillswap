package proiect.skillswap.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserProfileDto {
    private Long id;
    private String username;
    private String email;
    private String location;
    private Integer skillCoins;
    private List<SkillDto> skillsToTeach;
    private List<SkillDto> skillsToLearn;

    @Builder.Default
    private Long completedSessionsCount = 0L; // Indicatorul de încredere
}