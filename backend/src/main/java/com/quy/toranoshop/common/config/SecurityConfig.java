package com.quy.toranoshop.common.config;

import com.quy.toranoshop.enums.ErrorCode;
import jakarta.servlet.http.HttpServletRequest;
import java.nio.charset.StandardCharsets;
import java.util.List;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.server.resource.web.BearerTokenResolver;
import org.springframework.security.oauth2.server.resource.web.DefaultBearerTokenResolver;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Value("${jwt.secretKey}")
    private String secretKey;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(10);
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth", "/api/auth/**").permitAll()
                        .requestMatchers("/api/chatbot", "/api/chatbot/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/gio-hang/count").permitAll()
                        .requestMatchers("/error").permitAll()

                        .requestMatchers(HttpMethod.GET, "/api/san-pham", "/api/san-pham/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/chi-tiet-san-pham", "/api/chi-tiet-san-pham/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/danh-muc", "/api/danh-muc/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/mau", "/api/mau/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/kich-thuoc", "/api/kich-thuoc/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/hinh-anh", "/api/hinh-anh/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/phuong-thuc-thanh-toan", "/api/phuong-thuc-thanh-toan/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/phuong-thuc-van-chuyen", "/api/phuong-thuc-van-chuyen/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/khuyen-mai", "/api/khuyen-mai/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/giam-gia", "/api/giam-gia/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/dia-chi", "/api/dia-chi/**").permitAll()

                        .requestMatchers("/api/don-hang/admin", "/api/don-hang/admin/**").hasAuthority("SCOPE_QUAN_TRI")
                        .requestMatchers(HttpMethod.POST, "/api/san-pham", "/api/san-pham/**").hasAuthority("SCOPE_QUAN_TRI")
                        .requestMatchers(HttpMethod.PUT, "/api/san-pham", "/api/san-pham/**").hasAuthority("SCOPE_QUAN_TRI")
                        .requestMatchers(HttpMethod.DELETE, "/api/san-pham", "/api/san-pham/**").hasAuthority("SCOPE_QUAN_TRI")
                        .requestMatchers(HttpMethod.PATCH, "/api/san-pham", "/api/san-pham/**").hasAuthority("SCOPE_QUAN_TRI")

                        .requestMatchers(HttpMethod.POST, "/api/chi-tiet-san-pham", "/api/chi-tiet-san-pham/**").hasAuthority("SCOPE_QUAN_TRI")
                        .requestMatchers(HttpMethod.PUT, "/api/chi-tiet-san-pham", "/api/chi-tiet-san-pham/**").hasAuthority("SCOPE_QUAN_TRI")
                        .requestMatchers(HttpMethod.DELETE, "/api/chi-tiet-san-pham", "/api/chi-tiet-san-pham/**").hasAuthority("SCOPE_QUAN_TRI")
                        .requestMatchers(HttpMethod.PATCH, "/api/chi-tiet-san-pham", "/api/chi-tiet-san-pham/**").hasAuthority("SCOPE_QUAN_TRI")

                        .requestMatchers(HttpMethod.POST, "/api/danh-muc", "/api/danh-muc/**").hasAuthority("SCOPE_QUAN_TRI")
                        .requestMatchers(HttpMethod.PUT, "/api/danh-muc", "/api/danh-muc/**").hasAuthority("SCOPE_QUAN_TRI")
                        .requestMatchers(HttpMethod.DELETE, "/api/danh-muc", "/api/danh-muc/**").hasAuthority("SCOPE_QUAN_TRI")

                        .requestMatchers(HttpMethod.POST, "/api/mau", "/api/mau/**").hasAuthority("SCOPE_QUAN_TRI")
                        .requestMatchers(HttpMethod.PUT, "/api/mau", "/api/mau/**").hasAuthority("SCOPE_QUAN_TRI")
                        .requestMatchers(HttpMethod.DELETE, "/api/mau", "/api/mau/**").hasAuthority("SCOPE_QUAN_TRI")

                        .requestMatchers(HttpMethod.POST, "/api/kich-thuoc", "/api/kich-thuoc/**").hasAuthority("SCOPE_QUAN_TRI")
                        .requestMatchers(HttpMethod.PUT, "/api/kich-thuoc", "/api/kich-thuoc/**").hasAuthority("SCOPE_QUAN_TRI")
                        .requestMatchers(HttpMethod.DELETE, "/api/kich-thuoc", "/api/kich-thuoc/**").hasAuthority("SCOPE_QUAN_TRI")

                        .requestMatchers(HttpMethod.POST, "/api/hinh-anh", "/api/hinh-anh/**").hasAuthority("SCOPE_QUAN_TRI")
                        .requestMatchers(HttpMethod.DELETE, "/api/hinh-anh", "/api/hinh-anh/**").hasAuthority("SCOPE_QUAN_TRI")

                        .requestMatchers(HttpMethod.POST, "/api/khuyen-mai", "/api/khuyen-mai/**").hasAuthority("SCOPE_QUAN_TRI")
                        .requestMatchers(HttpMethod.PUT, "/api/khuyen-mai", "/api/khuyen-mai/**").hasAuthority("SCOPE_QUAN_TRI")
                        .requestMatchers(HttpMethod.DELETE, "/api/khuyen-mai", "/api/khuyen-mai/**").hasAuthority("SCOPE_QUAN_TRI")

                        .requestMatchers(HttpMethod.POST, "/api/giam-gia", "/api/giam-gia/**").hasAuthority("SCOPE_QUAN_TRI")
                        .requestMatchers(HttpMethod.PUT, "/api/giam-gia", "/api/giam-gia/**").hasAuthority("SCOPE_QUAN_TRI")
                        .requestMatchers(HttpMethod.DELETE, "/api/giam-gia", "/api/giam-gia/**").hasAuthority("SCOPE_QUAN_TRI")

                        .requestMatchers("/api/nhan-vien", "/api/nhan-vien/**").hasAuthority("SCOPE_QUAN_TRI")
                        .requestMatchers("/api/tai-khoan", "/api/tai-khoan/**").hasAuthority("SCOPE_QUAN_TRI")

                        .requestMatchers("/api/don-hang", "/api/don-hang/**").authenticated()
                        .requestMatchers("/api/gio-hang", "/api/gio-hang/**").authenticated()
                        .requestMatchers("/api/khach-hang", "/api/khach-hang/**").authenticated()
                        .requestMatchers("/api/dia-chi", "/api/dia-chi/**").authenticated()

                        .anyRequest().authenticated()
                )
                .oauth2ResourceServer(oauth2 -> oauth2
                        .bearerTokenResolver(bearerTokenResolver())
                        .jwt(jwt -> jwt.decoder(jwtDecoder()))
                )
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setContentType("application/json;charset=UTF-8");
                            response.setStatus(ErrorCode.UNAUTHENTICATED.getHttpStatus().value());
                            response.getWriter().write(
                                    "{\"code\":" + ErrorCode.UNAUTHENTICATED.getCode()
                                            + ",\"message\":\"" + ErrorCode.UNAUTHENTICATED.getMessage()
                                            + "\",\"data\":null}"
                            );
                        })
                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            response.setContentType("application/json;charset=UTF-8");
                            response.setStatus(ErrorCode.FORBIDDEN.getHttpStatus().value());
                            response.getWriter().write(
                                    "{\"code\":" + ErrorCode.FORBIDDEN.getCode()
                                            + ",\"message\":\"" + ErrorCode.FORBIDDEN.getMessage()
                                            + "\",\"data\":null}"
                            );
                        })
                );

        return http.build();
    }

    @Bean
    public BearerTokenResolver bearerTokenResolver() {
        DefaultBearerTokenResolver defaultResolver = new DefaultBearerTokenResolver();
        return request -> {
            if (isPublicRequest(request)) {
                return null;
            }
            return defaultResolver.resolve(request);
        };
    }

    private boolean isPublicRequest(HttpServletRequest request) {
        String path = request.getRequestURI();
        String method = request.getMethod();
        if (path == null) {
            return false;
        }
        if (path.startsWith("/api/auth") || path.startsWith("/api/chatbot") || path.equals("/error")) {
            return true;
        }
        if ("GET".equalsIgnoreCase(method)) {
            return path.equals("/api/gio-hang/count")
                    || path.startsWith("/api/san-pham")
                    || path.startsWith("/api/chi-tiet-san-pham")
                    || path.startsWith("/api/danh-muc")
                    || path.startsWith("/api/mau")
                    || path.startsWith("/api/kich-thuoc")
                    || path.startsWith("/api/hinh-anh")
                    || path.startsWith("/api/phuong-thuc-thanh-toan")
                    || path.startsWith("/api/phuong-thuc-van-chuyen")
                    || path.startsWith("/api/khuyen-mai")
                    || path.startsWith("/api/giam-gia")
                    || path.startsWith("/api/dia-chi");
        }
        return false;
    }

    @Bean
    public JwtDecoder jwtDecoder() {
        SecretKey secretKeySpec = new SecretKeySpec(secretKey.getBytes(StandardCharsets.UTF_8), "HS512");
        return NimbusJwtDecoder.withSecretKey(secretKeySpec)
                .macAlgorithm(MacAlgorithm.HS512)
                .build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(List.of("*"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS", "HEAD"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(false);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
