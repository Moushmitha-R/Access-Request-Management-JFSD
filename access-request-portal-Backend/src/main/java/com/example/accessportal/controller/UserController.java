package com.example.accessportal.controller;

import com.example.accessportal.dto.common.ApiResponse;
import com.example.accessportal.dto.user.UserResponseDto;
import com.example.accessportal.mapper.DtoMapper;
import com.example.accessportal.security.UserPrincipal;
import com.example.accessportal.service.UserService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
@SecurityRequirement(name = "csrfToken")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    /** Any logged-in user: their own profile. The frontend calls this to learn the role (UI-level RBAC). */
    @GetMapping("/me")
    public ApiResponse<UserResponseDto> me(@AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.success("Current user", DtoMapper.user(userService.get(principal.getId())));
    }
}