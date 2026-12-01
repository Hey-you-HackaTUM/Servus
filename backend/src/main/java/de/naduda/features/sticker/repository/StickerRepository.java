package de.naduda.features.sticker.repository;

import java.time.Instant;
import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import de.naduda.features.sticker.model.Sticker;

/** Stickers are found by their code in upper case. */
public interface StickerRepository extends JpaRepository<Sticker, String> {

    @EntityGraph(attributePaths = "challenge")
    List<Sticker> findAllByOrderByCreatedAtDescCodeAsc();

    @EntityGraph(attributePaths = "challenge")
    List<Sticker> findByChallengeIdOrderByCreatedAtDescCodeAsc(Long challengeId);

    /** Creates a sticker unless its code exists already. Returns 1 if it was created, 0 if the code is taken. */
    @Modifying
    @Query(value = """
            insert into sticker (code, challenge_id, label, created_at) values (:code, :challengeId, :label, :createdAt)
            on conflict do nothing
            """, nativeQuery = true)
    int insertIfFree(@Param("code") String code, @Param("challengeId") Long challengeId,
            @Param("label") String label, @Param("createdAt") Instant createdAt);

    @Modifying
    @Query("update Sticker sticker set sticker.scans = sticker.scans + 1, sticker.lastScanAt = :at where sticker.code = :code")
    void countScan(@Param("code") String code, @Param("at") Instant at);
}
