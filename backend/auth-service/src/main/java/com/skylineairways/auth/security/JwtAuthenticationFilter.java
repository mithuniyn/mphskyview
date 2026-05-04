package com.skylineairways.auth.security;

import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Collections;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Extracts JWT from Authorization header and loads a basic authenticated context.
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;

    public JwtAuthenticationFilter(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @Override
<<<<<<< HEAD
    protected boolean shouldNotFilter(@org.springframework.lang.NonNull HttpServletRequest request) {
=======
    protected boolean shouldNotFilter(HttpServletRequest request) {
>>>>>>> f2dd7311274886cd05f6fed3bee47ca3669e7299
        return request.getServletPath().startsWith("/api/auth/") || "/error".equals(request.getServletPath());
    }

    @Override
<<<<<<< HEAD
    protected void doFilterInternal(@org.springframework.lang.NonNull HttpServletRequest request, @org.springframework.lang.NonNull HttpServletResponse response, @org.springframework.lang.NonNull FilterChain filterChain)
=======
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
>>>>>>> f2dd7311274886cd05f6fed3bee47ca3669e7299
            throws ServletException, IOException {

        String authorizationHeader = request.getHeader("Authorization");
        if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
            String token = authorizationHeader.substring(7);
            try {
                Claims claims = jwtUtil.parseClaims(token);
                String subject = claims.getSubject();

<<<<<<< HEAD
                // Store userId in request for controllers to access
                Object userIdObj = claims.get("userId");
                if (userIdObj != null) {
                    long uid = ((Number) userIdObj).longValue();
                    request.setAttribute("userId", uid);
                }

=======
>>>>>>> f2dd7311274886cd05f6fed3bee47ca3669e7299
                if (subject != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(subject, null, Collections.emptyList());
                    authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                }
<<<<<<< HEAD
            } catch (Exception e) {
=======
            } catch (Exception ignored) {
>>>>>>> f2dd7311274886cd05f6fed3bee47ca3669e7299
                // Invalid or expired token: request continues unauthenticated and security handles access later.
            }
        }

        filterChain.doFilter(request, response);
    }
}