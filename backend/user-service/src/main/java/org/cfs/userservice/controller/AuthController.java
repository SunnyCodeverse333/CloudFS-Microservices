package org.cfs.userservice.controller;


import lombok.RequiredArgsConstructor;
import org.cfs.userservice.dto.UserRequest;
import org.cfs.userservice.service.AuthService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public String register(@RequestBody UserRequest request){
        return authService.register(request);
    }
    @PostMapping("/login")
    public String login(@RequestBody  UserRequest request){
        return authService.login(request);
    }

}
