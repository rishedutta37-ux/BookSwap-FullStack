package com.bookswap.backend.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.http.HttpMethod;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {

        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http

            .authorizeHttpRequests(auth -> auth

                .requestMatchers(
                    "/",
                    "/index.html",
                    "/books.html",
                    "/categories.html",
                    "/contact.html",
                    "/pricing.html",
                    "/sellers.html",
                    "/login.html",
                    "/signup.html",
                    "/assets/**",
                    "/favicon.ico",
                    "/api/auth/register",
                    "/api/auth/csrf",
                    "/error"
                ).permitAll()

                .requestMatchers(
                    "/admin/**",
                    "/api/admin/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    "/api/books/my"
                ).authenticated()

                .requestMatchers(
                    HttpMethod.GET,
                    "/api/books",
                    "/api/books/**"
                ).permitAll()

                // Public access to uploaded book images
                .requestMatchers(
                    HttpMethod.GET,
                    "/uploads/books/**"
                ).permitAll()

                .anyRequest().authenticated()
            )

            .formLogin(form -> form

                .loginPage("/login.html")

                .loginProcessingUrl("/api/auth/login")

                .usernameParameter("email")

                .passwordParameter("password")

                .defaultSuccessUrl("/index.html", true)

                .failureUrl("/login.html?error=true")

                .permitAll()
            )

            .logout(logout -> logout

                .logoutUrl("/api/auth/logout")

                .logoutSuccessUrl("/login.html?logout=true")

                .invalidateHttpSession(true)

                .clearAuthentication(true)

                .deleteCookies("JSESSIONID")

                .permitAll()
            )

            .sessionManagement(session -> session

                .sessionFixation(fixation ->
                    fixation.changeSessionId()
                )
            );

        return http.build();
    }
}