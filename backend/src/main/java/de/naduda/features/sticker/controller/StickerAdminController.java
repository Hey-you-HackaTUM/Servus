package de.naduda.features.sticker.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.features.sticker.dto.CreateStickerRequest;
import de.naduda.features.sticker.dto.StickerResponse;
import de.naduda.features.sticker.dto.UpdateStickerRequest;
import de.naduda.features.sticker.service.StickerService;
import de.naduda.infrastructure.web.AdminOnly;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@AdminOnly
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/stickers")
@Tag(name = "admin")
public class StickerAdminController {

    private final StickerService stickerService;

    @GetMapping
    @Operation(summary = "All stickers, or those of one challenge, newest first")
    public List<StickerResponse> listStickers(@RequestParam(required = false) String challenge) {
        return stickerService.findAll(challenge);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a sticker for a challenge, with an own code or a random one")
    public StickerResponse createSticker(@Valid @RequestBody CreateStickerRequest request) {
        return stickerService.create(request);
    }

    @PatchMapping("/{code}")
    @Operation(summary = "Point a sticker to another challenge, change its note or pause it")
    public StickerResponse updateSticker(@PathVariable String code, @Valid @RequestBody UpdateStickerRequest changes) {
        return stickerService.update(code, changes);
    }
}
