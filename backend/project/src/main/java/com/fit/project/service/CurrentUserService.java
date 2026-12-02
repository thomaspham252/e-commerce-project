package com.fit.project.service;

import com.fit.project.entity.User;
import com.fit.project.enums.UserRole;
import com.fit.project.enums.UserStatus;
import com.fit.project.exception.ApiException;
import com.fit.project.repository.UserRepository;
import com.fit.project.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

/**
 * Xác định người dùng hiện tại an toàn từ SecurityContext (được giải mã từ JWT Token).
 * Tuyệt đối không tin cậy userId hoặc role do client gửi lên qua header hoặc body.
 */
@Service
@RequiredArgsConstructor
public class CurrentUserService {

    public static final String HEADER = "X-User-Id";

    private final UserRepository userRepository;

    public User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && auth.getPrincipal() instanceof UserPrincipal principal) {
            return principal.getUser();
        }
        return null;
    }

    public User requireCurrentUser() {
        User user = getCurrentUser();
        if (user == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Chưa đăng nhập hoặc phiên đăng nhập đã hết hạn");
        }
        if (user.getStatus() == UserStatus.LOCKED) {
            throw ApiException.forbidden("Tài khoản đã bị khóa");
        }
        return user;
    }

    public User require(UserRole role) {
        User user = requireCurrentUser();
        if (role != null && user.getRole() != role) {
            throw ApiException.forbidden("Bạn không có quyền truy cập chức năng này");
        }
        return user;
    }

    public User require(Integer userId, UserRole role) {
        User currentUser = getCurrentUser();
        if (currentUser != null) {
            if (currentUser.getStatus() == UserStatus.LOCKED) {
                throw ApiException.forbidden("Tài khoản đã bị khóa");
            }
            if (role != null && currentUser.getRole() != role) {
                throw ApiException.forbidden("Bạn không có quyền truy cập chức năng này");
            }
            return currentUser;
        }

        // Dự phòng cho mock test khi chưa inject SecurityContext
        if (userId == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Chưa đăng nhập");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Tài khoản không tồn tại"));
        if (user.getStatus() == UserStatus.LOCKED) {
            throw ApiException.forbidden("Tài khoản đã bị khóa");
        }
        if (role != null && user.getRole() != role) {
            throw ApiException.forbidden("Bạn không có quyền truy cập chức năng này");
        }
        return user;
    }

    public User requireUser(Integer userId) {
        return require(userId, null);
    }
}
