package proiect.skillswap.model;

import jakarta.persistence.*;
import lombok.*;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "users")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class User {
    @Column(nullable = false)
    private boolean profilePublic = true; // Implicit public

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password; // Aici va fi stocată parola hash-uită

    @Builder.Default
    @Column(nullable = false)
    private String location = "Nespecificat";

    @Builder.Default
    @Column(nullable = false)
    private Integer skillCoins = 3; // Cont nou = 3 monede default

    // Skill-uri pe care le PREDĂ
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "user_teach_skills",
            joinColumns = @JoinColumn(name = "user_id"),
            inverseJoinColumns = @JoinColumn(name = "skill_id")
    )
    @Builder.Default
    private Set<Skill> skillsToTeach = new HashSet<>();

    // Skill-uri pe care vrea să le ÎNVEȚE
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "user_learn_skills",
            joinColumns = @JoinColumn(name = "user_id"),
            inverseJoinColumns = @JoinColumn(name = "skill_id")
    )
    @Builder.Default
    private Set<Skill> skillsToLearn = new HashSet<>();
}
