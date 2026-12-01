package de.naduda.features.sticker.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.features.sticker.service.StickerService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@Tag(name = "stickers")
public class ChallengeQrCodeController {

    private final StickerService stickerService;

    /** A QR code in the sticker style that opens the challenge's page; every challenge has one, with or without stickers. */
    @GetMapping(value = "/api/challenges/{slug}/qr.svg", produces = "image/svg+xml")
    public String getChallengeQrCode(@PathVariable String slug) {
        return stickerService.qrCodeOfChallenge(slug);
    }
}
