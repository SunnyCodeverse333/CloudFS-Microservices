package org.cfs.apigateway.filter;

import lombok.RequiredArgsConstructor;
import org.cfs.apigateway.service.JwtService;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Component
@RequiredArgsConstructor
public class JwtAuthFilter implements GlobalFilter {

    private final JwtService jwtService;

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {

        String path = exchange.getRequest().getURI().getPath();

        // Allow login/signup APIs (login/signup won’t have a token yet)
        if (path.startsWith("/api/auth") || path.startsWith("/api/public")) {
            return chain.filter(exchange);
        }
        //Check Authorization header

        String authHeader = exchange.getRequest()
                .getHeaders()
                .getFirst("Authorization");

        // ❌ No token → reject
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
            return exchange.getResponse().setComplete();
        }

        String token = authHeader.substring(7);

        try {
            // ✅ validate token
            if (!jwtService.isTokenValid(token)) {
                throw new RuntimeException("Invalid token");
            }

            // ✅ extract userId
            Long userId = jwtService.extractUserId(token);

            // ✅ pass userId to downstream services
            exchange = exchange.mutate()
                    .request(r -> r.header("X-User-Id", String.valueOf(userId)))
                    .build();

        } catch (Exception e) {
            exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
            return exchange.getResponse().setComplete();
        }

        return chain.filter(exchange);
    }
}
