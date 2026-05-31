package proiect.skillswap.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import proiect.skillswap.dto.UserProfileDto;
import proiect.skillswap.service.UserService;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class UserController {

    private final UserService userService;

    // Obtine profilul celui care face request-ul
    @GetMapping("/me")
    public ResponseEntity<UserProfileDto> getMyProfile() {
        return ResponseEntity.ok(userService.getMyProfile());
    }

    // Adauga un skill de predat
    @PostMapping("/me/teach/{skillId}")
    public ResponseEntity<UserProfileDto> addSkillToTeach(@PathVariable Long skillId) {
        return ResponseEntity.ok(userService.addSkillToTeach(skillId));
    }

    // Adauga un skill de invatat
    @PostMapping("/me/learn/{skillId}")
    public ResponseEntity<UserProfileDto> addSkillToLearn(@PathVariable Long skillId) {
        return ResponseEntity.ok(userService.addSkillToLearn(skillId));
    }
    // Gaseste mentori pentru un skill specific
    @GetMapping("/mentors/{skillId}")
    public ResponseEntity<List<UserProfileDto>> getMentorsForSkill(@PathVariable Long skillId) {
        return ResponseEntity.ok(userService.getMentorsForSkill(skillId));
    }
    @GetMapping("/{id}")
    public ResponseEntity<UserProfileDto> getPublicProfile(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getPublicProfile(id));
    }
    @DeleteMapping("/me/teach/{skillId}")
    public ResponseEntity<UserProfileDto> removeSkillToTeach(@PathVariable Long skillId) {
        return ResponseEntity.ok(userService.removeSkillToTeach(skillId));
    }

    @DeleteMapping("/me/learn/{skillId}")
    public ResponseEntity<UserProfileDto> removeSkillToLearn(@PathVariable Long skillId) {
        return ResponseEntity.ok(userService.removeSkillToLearn(skillId));
    }
}