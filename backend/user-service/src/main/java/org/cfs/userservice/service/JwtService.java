package org.cfs.userservice.service;


import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.cfs.userservice.model.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.function.Function;

@Service
@Getter
@Setter
@RequiredArgsConstructor
public class JwtService {
    @Value("${jwt.secret}")
    private String secretKey;
    @Value("${jwt.expiration}")
    private Long jwtExpirationTime;


    public String generateToken(User user) {

        return Jwts.builder()
                .claim("userId", user.getId())   // API Gateway will extract userId
                .subject(user.getUsername())
                .issuedAt(new Date(System.currentTimeMillis()))
                .expiration(new Date(System.currentTimeMillis() + jwtExpirationTime))
                .signWith(getSigningKey())
                .compact();
    }


    private SecretKey getSigningKey() {
        byte[] bytes= secretKey.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(bytes);
    }

    public String extractUserName(String token){
        return extractClaim(token , claim ->claim.getSubject());
    }

    private <T> T extractClaim(String token, Function<Claims,T> resolver) {
        Claims claims = extractAllClaims(token);
        return resolver.apply(claims);
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey()) //  key used for verification
                .build() //now create the final parser object
                .parseSignedClaims(token) //  verification happens HERE
                .getPayload();
    }
    public Date extractExpiration(String token){
        return extractClaim(token, claim -> claim.getExpiration());
    }


    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }


}
