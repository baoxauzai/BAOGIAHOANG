package com.gmak.model;

/**
 * User account entity mirroring js/auth-gateway.js.
 */
public class User {
    private final String email;
    private final String username;
    private final String password;
    private final String name;
    private final String role;
    private final String avatar;

    public User(String email, String username, String password, String name, String role, String avatar) {
        this.email = email;
        this.username = username;
        this.password = password;
        this.name = name;
        this.role = role;
        this.avatar = avatar;
    }

    public String getEmail() { return email; }
    public String getUsername() { return username; }
    public String getPassword() { return password; }
    public String getName() { return name; }
    public String getRole() { return role; }
    public String getAvatar() { return avatar; }
}
