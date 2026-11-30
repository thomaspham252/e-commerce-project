package com.fit.project.dto.auth;

import com.fit.project.enums.UserRole;

public record LoginResponse(
        Integer id,
        String email,
        UserRole role,
        boolean passwordLoginEnabled,
        String fullName,
        String avatar,
        String token
) {
    public LoginResponse(Integer id, String email, UserRole role, boolean passwordLoginEnabled) {
        this(id, email, role, passwordLoginEnabled, null, null, null);
    }

    public LoginResponse(Integer id, String email, UserRole role, boolean passwordLoginEnabled, String fullName, String avatar) {
        this(id, email, role, passwordLoginEnabled, fullName, avatar, null);
    }
}
