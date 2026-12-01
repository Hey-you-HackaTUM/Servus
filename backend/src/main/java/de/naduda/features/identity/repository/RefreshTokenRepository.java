package de.naduda.features.identity.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import de.naduda.features.identity.model.RefreshToken;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

    Optional<RefreshToken> findByTokenHash(String tokenHash);

    /** Removes the token. Returns 1 if it was there, 0 if it was used or removed before. */
    @Modifying
    @Query("delete from RefreshToken token where token.tokenHash = :tokenHash")
    int deleteByTokenHash(@Param("tokenHash") String tokenHash);

    @Modifying
    @Query("delete from RefreshToken token where token.userId = :userId")
    void deleteByUserId(@Param("userId") Long userId);
}
