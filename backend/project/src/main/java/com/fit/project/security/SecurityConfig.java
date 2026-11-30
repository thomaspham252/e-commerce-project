package com.fit.project.security;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final CustomAuthenticationEntryPoint authenticationEntryPoint;
    private final CustomAccessDeniedHandler accessDeniedHandler;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .cors(Customizer.withDefaults())
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(exceptions -> exceptions
                        .authenticationEntryPoint(authenticationEntryPoint)
                        .accessDeniedHandler(accessDeniedHandler)
                )
                .authorizeHttpRequests(auth -> auth
                        // Cho phép Preflight request từ trình duyệt
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // 1. Công khai: Đăng nhập, đăng ký, xác thực email, quên mật khẩu
                        .requestMatchers("/api/auth/change-password").authenticated()
                        .requestMatchers("/api/auth/**").permitAll()

                        // 2. Công khai: Tin tuyển dụng, công ty, số liệu thống kê chung
                        .requestMatchers(HttpMethod.GET, "/api/jobs/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/companies/*/reviews").hasRole("CANDIDATE")
                        .requestMatchers(HttpMethod.POST, "/api/companies/*/reviews/*/reply").hasRole("EMPLOYER")
                        .requestMatchers(HttpMethod.GET, "/api/companies/**").permitAll()
                        .requestMatchers("/api/public/**").permitAll()

                        // 3. Webhook thanh toán (SePay tự xác thực API Key qua header Authorization)
                        .requestMatchers("/api/v1/webhooks/**").permitAll()

                        // 4. Xem bảng giá gói công khai
                        .requestMatchers(HttpMethod.GET, "/api/v1/packages").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/token-packages").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/service-fees").permitAll()

                        // 5. Ảnh tĩnh công khai (logo doanh nghiệp, avatar, banner)
                        .requestMatchers("/uploads/images/**").permitAll()

                        // 6. Khu vực Admin
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/v1/packages/**").hasRole("ADMIN")
                        .requestMatchers("/api/v1/token-packages/**").hasRole("ADMIN")
                        .requestMatchers("/api/v1/service-fees/**").hasRole("ADMIN")
                        .requestMatchers("/api/v1/dev/**").hasRole("ADMIN")

                        // 7. Khu vực Nhà tuyển dụng
                        .requestMatchers("/api/employer/**").hasRole("EMPLOYER")

                        // 8. Khu vực Ứng viên
                        .requestMatchers("/api/candidate/**").hasRole("CANDIDATE")
                        .requestMatchers("/api/v1/wallet/**").hasRole("CANDIDATE")

                        // 9. Tính năng chung yêu cầu đăng nhập: Chat, Đơn hàng, Upload, Tài liệu kiểm soát
                        .requestMatchers("/api/v1/chat/**").authenticated()
                        .requestMatchers("/api/v1/orders/**").authenticated()
                        .requestMatchers("/api/upload/**").authenticated()
                        .requestMatchers("/api/documents/**").authenticated()
                        .requestMatchers("/uploads/documents/**").authenticated()

                        // 10. Mặc định từ chối: Mọi endpoint khác phải đăng nhập
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(List.of("http://localhost:*", "http://127.0.0.1:*"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
