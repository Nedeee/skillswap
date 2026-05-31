package proiect.skillswap.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import proiect.skillswap.model.Review;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    // gaseste toate recenziile primite de un anumit utilizator (pentru profilul public)
    List<Review> findByRevieweeId(Long revieweeId);

    // Verifică daca o sesiune are deja o recenzie ca sa nu las utilizatorul sa dea de 2 ori
    boolean existsBySessionId(Long sessionId);
}