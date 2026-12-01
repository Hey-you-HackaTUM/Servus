package de.naduda.features.identity.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import de.naduda.features.identity.model.Role;
import de.naduda.features.identity.model.User;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    List<User> findAllByOrderByCreatedAtAscIdAsc();

    long countByRoleAndActiveTrue(Role role);
}
