package proiect.skillswap.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import proiect.skillswap.dto.SessionRequest;
import proiect.skillswap.dto.SessionResponse;
import proiect.skillswap.service.SessionService;

import java.util.List;

@RestController
@RequestMapping("/api/sessions")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class SessionController {

    private final SessionService sessionService;

    @PostMapping
    public ResponseEntity<SessionResponse> createSession(@RequestBody SessionRequest request) {
        return ResponseEntity.ok(sessionService.createSession(request));
    }

    @GetMapping
    public ResponseEntity<List<SessionResponse>> getMySessions() {
        return ResponseEntity.ok(sessionService.getMySessions());
    }

    @PutMapping("/{id}/accept")
    public ResponseEntity<SessionResponse> acceptSession(@PathVariable Long id) {
        return ResponseEntity.ok(sessionService.acceptSession(id));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<SessionResponse> rejectSession(@PathVariable Long id) {
        return ResponseEntity.ok(sessionService.rejectSession(id));
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<SessionResponse> completeSession(@PathVariable Long id) {
        return ResponseEntity.ok(sessionService.completeSession(id));
    }
}