package proiect.skillswap.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import proiect.skillswap.dto.SkillDto;
import proiect.skillswap.dto.UserProfileDto;
import proiect.skillswap.model.Skill;
import proiect.skillswap.model.User;
import proiect.skillswap.repository.SkillRepository;
import proiect.skillswap.repository.UserRepository;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final SkillRepository skillRepository;

    // Metoda utilitara pentru a lua email-ul utilizatorului logat din token-ul JWT
    private String getCurrentUserEmail() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }

    // Metoda pentru a obtine utilizatorul curent din baza de date
    private User getCurrentUser() {
        String email = getCurrentUserEmail();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilizatorul nu a fost gasit"));
    }

    @Transactional(readOnly = true)
    public UserProfileDto getMyProfile() {
        User user = getCurrentUser();

        return UserProfileDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .skillCoins(user.getSkillCoins())
                .skillsToTeach(mapSkillsToDto(user.getSkillsToTeach()))
                .skillsToLearn(mapSkillsToDto(user.getSkillsToLearn()))
                .build();
    }

    @Transactional
    public UserProfileDto addSkillToTeach(Long skillId) {
        User user = getCurrentUser();
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new RuntimeException("Skill-ul nu exista"));

        user.getSkillsToTeach().add(skill);
        userRepository.save(user); // JPA va face update la tabelul user_teach_skills

        return getMyProfile();
    }

    @Transactional
    public UserProfileDto addSkillToLearn(Long skillId) {
        User user = getCurrentUser();
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new RuntimeException("Skill-ul nu exista"));

        user.getSkillsToLearn().add(skill);
        userRepository.save(user); // JPA va face update la tabelul user_learn_skills

        return getMyProfile();
    }

    // Metoda utilitara pentru a transforma entitatile in DTO-uri
    private List<SkillDto> mapSkillsToDto(java.util.Set<Skill> skills) {
        return skills.stream()
                .map(s -> SkillDto.builder()
                        .id(s.getId())
                        .name(s.getName())
                        .category(s.getCategory())
                        .build())
                .collect(Collectors.toList());
    }
}