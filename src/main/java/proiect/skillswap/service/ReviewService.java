package proiect.skillswap.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import proiect.skillswap.dto.ReviewDto;
import proiect.skillswap.dto.ReviewRequest;
import proiect.skillswap.model.Review;
import proiect.skillswap.model.Session;
import proiect.skillswap.model.SessionStatus;
import proiect.skillswap.repository.ReviewRepository;
import proiect.skillswap.repository.SessionRepository;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final SessionRepository sessionRepository;

    @Transactional
    public String addReview(ReviewRequest request) {
        String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();

        Session session = sessionRepository.findById(request.getSessionId())
                .orElseThrow(() -> new RuntimeException("Sesiunea nu exista!"));

        // Regula 1: Sesiunea trebuie să fie finalizată cu succes
        if (session.getStatus() != SessionStatus.COMPLETED) {
            throw new RuntimeException("Sesiunea trebuie sa fie completata pentru a lasa un review!");
        }

        // Regula 2: Doar elevul (cel care a cerut sesiunea) poate evalua mentorul
        if (!session.getInitiator().getEmail().equals(currentUserEmail)) {
            throw new RuntimeException("Doar elevul poate lasa un review mentorului!");
        }

        // Regula 3: O singură recenzie per sesiune
        if (reviewRepository.existsBySessionId(session.getId())) {
            throw new RuntimeException("Ai lasat deja un review pentru aceasta sesiune!");
        }

        Review review = Review.builder()
                .session(session)
                .reviewer(session.getInitiator())
                .reviewee(session.getMentor())
                .rating(request.getRating())
                .comment(request.getComment())
                .build();

        reviewRepository.save(review);
        return "Review adaugat cu succes!";
    }
    // Metodă pentru a obține recenziile unui user (pentru profilul public)
    public java.util.List<ReviewDto> getUserReviews(Long userId) {
        return reviewRepository.findByRevieweeId(userId).stream()
                .map(review -> proiect.skillswap.dto.ReviewDto.builder()
                        .rating(review.getRating())
                        .comment(review.getComment())
                        .reviewerName(review.getReviewer().getUsername())
                        .skillName(review.getSession().getSkill().getName())
                        .createdAt(review.getCreatedAt())
                        .build())
                .collect(java.util.stream.Collectors.toList());
    }
}