package org.cfs.userservice.service;


import lombok.RequiredArgsConstructor;
import org.cfs.userservice.dto.UserRequest;
import org.cfs.userservice.model.User;
import org.cfs.userservice.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public String register(UserRequest request) {

        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already exists");
        }

        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .build();

        userRepository.save(user);

        return "User registered successfully";
    }
    public String login(UserRequest request){
            User user = userRepository.findByUsername(request.getUsername())
                    .orElseThrow(()->  new RuntimeException("user name not found..."));

            if(user != null){
                if (!passwordEncoder.matches(request.getPassword(), user.getPassword())){
                    throw new RuntimeException("Invalid Password...");
                }
            }
            return jwtService.generateToken(user);
    }
}
