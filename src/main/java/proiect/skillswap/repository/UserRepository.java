package proiect.skillswap.repository;

import proiect.skillswap.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Metoda pentru a gasi un user dupa email la login
    Optional<User> findByEmail(String email);

    // Verificari utile pentru inregistrare
    boolean existsByEmail(String email);
    boolean existsByUsername(String username);
    // Gaseste toti utilizatorii care predau un anumit skill
    List<User> findBySkillsToTeach_Id(Long skillId);
}
