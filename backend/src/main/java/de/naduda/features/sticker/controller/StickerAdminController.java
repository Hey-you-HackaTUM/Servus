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
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@AdminOnly
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/stickers")
public class StickerAdminController {

    private final StickerService stickerService;

    /** All stickers, or those of one challenge, newest first. */
    @GetMapping
    public List<StickerResponse> listStickers(@RequestParam(required = false) String challenge) {
        return stickerService.findAll(challenge);
    }

    /** Create a sticker for a challenge, with an own code or a random one. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StickerResponse createSticker(@Valid @RequestBody CreateStickerRequest request) {
        return stickerService.create(request);
    }

    /** Point a sticker to another challenge, change its note or pause it. */
    @PatchMapping("/{code}")
    public StickerResponse updateSticker(@PathVariable String code, @Valid @RequestBody UpdateStickerRequest changes) {
        return stickerService.update(code, changes);
    }
}
