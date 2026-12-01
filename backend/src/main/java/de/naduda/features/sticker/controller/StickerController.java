package de.naduda.features.sticker.controller;

import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.features.sticker.dto.PublicStickerResponse;
import de.naduda.features.sticker.service.StickerService;
import de.naduda.infrastructure.web.RateLimit;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

/** What phones call: a printed sticker carries <public address>/<code>, the page asks here what to show. */
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/stickers/{code}")
@Tag(name = "stickers", description = "QR stickers that open a challenge")
public class StickerController {

    private static final MediaType SVG = MediaType.parseMediaType("image/svg+xml");

    private final StickerService stickerService;

    @GetMapping
    @Operation(summary = "Which challenge a sticker opens")
    public PublicStickerResponse resolveSticker(@PathVariable String code) {
        return stickerService.resolve(code);
    }

    @PostMapping("/scans")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @RateLimit(action = "scan", perMinute = 120)
    @Operation(summary = "Count a scan; nothing about the person is stored")
    public void countStickerScan(@PathVariable String code) {
        stickerService.countScan(code);
    }

    @GetMapping(value = "/qr.svg", produces = "image/svg+xml")
    @Operation(summary = "The sticker's QR code; with download=true as a file to save")
    public ResponseEntity<String> getStickerQrCode(@PathVariable String code, @RequestParam(defaultValue = "false") boolean download) {
        HttpHeaders headers = new HttpHeaders();
        if (download) {
            headers.setContentDisposition(ContentDisposition.attachment().filename("sticker-" + code.toLowerCase() + ".svg").build());
        }
        return ResponseEntity.ok().headers(headers).contentType(SVG).body(stickerService.qrCode(code));
    }
}
