package proiect.skillswap.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import proiect.skillswap.model.Skill;

import java.util.Optional;

@Repository
public interface SkillRepository extends JpaRepository<Skill, Long> {
    // Verificam daca un skill exista deja pentru a evita duplicatele
    boolean existsByNameIgnoreCase(String name);
    Optional<Skill> findByNameIgnoreCase(String name);
}