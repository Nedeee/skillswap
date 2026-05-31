package proiect.skillswap.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import proiect.skillswap.dto.SkillDto;
import proiect.skillswap.dto.UserProfileDto;
import proiect.skillswap.model.SessionStatus;
import proiect.skillswap.model.Skill;
import proiect.skillswap.model.User;
import proiect.skillswap.repository.SkillRepository;
import proiect.skillswap.repository.UserRepository;
import proiect.skillswap.repository.SessionRepository; // Asigură-te că este importat

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final SkillRepository skillRepository;
    private final SessionRepository sessionRepository;

    private String getCurrentUserEmail() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }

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
                .location(user.getLocation())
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
        userRepository.save(user);
        return getMyProfile();
    }

    @Transactional
    public UserProfileDto addSkillToLearn(Long skillId) {
        User user = getCurrentUser();
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new RuntimeException("Skill-ul nu exista"));
        user.getSkillsToLearn().add(skill);
        userRepository.save(user);
        return getMyProfile();
    }

    private List<SkillDto> mapSkillsToDto(java.util.Set<Skill> skills) {
        return skills.stream()
                .map(s -> SkillDto.builder()
                        .id(s.getId())
                        .name(s.getName())
                        .category(s.getCategory())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<UserProfileDto> getMentorsForSkill(Long skillId) {
        String currentUserEmail = getCurrentUserEmail();
        return userRepository.findBySkillsToTeach_Id(skillId).stream()
                .filter(user -> !user.getEmail().equals(currentUserEmail))
                .map(user -> UserProfileDto.builder()
                        .id(user.getId())
                        .username(user.getUsername())
                        .location(user.getLocation())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public UserProfileDto getPublicProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User nu a fost găsit"));


        long completedSessions = sessionRepository.countByMentorIdAndStatus(user.getId(), SessionStatus.COMPLETED);

        return UserProfileDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .location(user.getLocation()) // Locația va fi citită corect
                .skillsToTeach(mapSkillsToDto(user.getSkillsToTeach()))
                .completedSessionsCount(completedSessions)
                .build();
    }
    @Transactional
    public UserProfileDto removeSkillToTeach(Long skillId) {
        User user = getCurrentUser();
        user.getSkillsToTeach().removeIf(s -> s.getId().equals(skillId));
        userRepository.save(user);
        return getMyProfile();
    }

    @Transactional
    public UserProfileDto removeSkillToLearn(Long skillId) {
        User user = getCurrentUser();
        user.getSkillsToLearn().removeIf(s -> s.getId().equals(skillId));
        userRepository.save(user);
        return getMyProfile();
    }
}