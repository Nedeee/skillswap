package proiect.skillswap.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import proiect.skillswap.dto.AuthResponse;
import proiect.skillswap.dto.LoginRequest;
import proiect.skillswap.dto.RegisterRequest;
import proiect.skillswap.model.User;
import proiect.skillswap.repository.UserRepository;
import proiect.skillswap.security.CustomUserDetailsService;
import proiect.skillswap.security.JwtUtil;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;

    public AuthResponse register(RegisterRequest request) {
        // Verificam daca email-ul sau username-ul exista deja in baza de date
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email deja folosit!");
        }
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username deja folosit!");
        }

        // Cream un nou utilizator, criptam parola inainte de salvare
        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .location(request.getLocation() != null ? request.getLocation() : "Nespecificat")
                .skillCoins(3)
                .build();

        userRepository.save(user);

        // Generam token-ul pentru autologin dupa register
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String jwtToken = jwtUtil.generateToken(userDetails);

        return AuthResponse.builder()
                .token(jwtToken)
                .username(user.getUsername())
                .email(user.getEmail())
                .skillCoins(user.getSkillCoins())
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        // Autentificam utilizatorul folosind AuthenticationManager
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        // Daca logica ajunge aici fara eroare, parola a fost corecta
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String jwtToken = jwtUtil.generateToken(userDetails);

        return AuthResponse.builder()
                .token(jwtToken)
                .username(user.getUsername())
                .email(user.getEmail())
                .skillCoins(user.getSkillCoins())
                .build();
    }
}