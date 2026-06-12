package com.shop.syncsystem.dto;

import com.shop.syncsystem.model.Role;
import lombok.Data;

@Data
public class UserDto {
    private String username;
    private String password;
    private String email;
    private Role role;
}
