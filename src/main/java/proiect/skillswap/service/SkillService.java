package proiect.skillswap.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import proiect.skillswap.dto.SkillDto;
import proiect.skillswap.model.Skill;
import proiect.skillswap.repository.SkillRepository;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SkillService {

    private final SkillRepository skillRepository;

    public List<SkillDto> getAllSkills() {
        return skillRepository.findAll().stream()
                .map(skill -> SkillDto.builder()
                        .id(skill.getId())
                        .name(skill.getName())
                        .category(skill.getCategory())
                        .build())
                .collect(Collectors.toList());
    }

    public SkillDto createSkill(SkillDto skillDto) {
        if (skillRepository.existsByNameIgnoreCase(skillDto.getName())) {
            throw new RuntimeException("Acest skill exista deja in platforma!");
        }

        Skill skill = Skill.builder()
                .name(skillDto.getName())
                .category(skillDto.getCategory())
                .build();

        Skill savedSkill = skillRepository.save(skill);

        return SkillDto.builder()
                .id(savedSkill.getId())
                .name(savedSkill.getName())
                .category(savedSkill.getCategory())
                .build();
    }
}