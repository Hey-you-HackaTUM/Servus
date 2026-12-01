package de.naduda.features.identity.model;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Someone who may sign in to the quest desk. */
@Entity
@Table(name = "app_user")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User {

    public static final int MAX_NAME = 80;
    public static final int MIN_PASSWORD = 10;
    public static final int MAX_PASSWORD = 200;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** What they sign in with, in lower case. */
    @Column(updatable = false)
    private String email;

    @Setter
    private String name;

    /** The password as the password encoder stores it; never the password itself. */
    @Setter
    private String passwordHash;

    @Setter
    @Enumerated(EnumType.STRING)
    private Role role;

    /** Someone who is not active cannot sign in and cannot renew a sign-in. */
    @Setter
    private boolean active;

    @Column(updatable = false)
    private Instant createdAt;

    public User(String email, String name, String passwordHash, Role role, Instant createdAt) {
        this.email = email;
        this.name = name;
        this.passwordHash = passwordHash;
        this.role = role;
        this.active = true;
        this.createdAt = createdAt;
    }
}
