package de.naduda.features.challenge.types.photoranking.controller;

import java.time.Duration;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.features.challenge.types.photoranking.model.Photo;
import de.naduda.features.challenge.types.photoranking.service.PhotoService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@Tag(name = "photo-ranking")
public class PhotoMediaController {

    /** Short, so a removed picture disappears soon. */
    private static final CacheControl CACHE = CacheControl.maxAge(Duration.ofMinutes(5)).cachePublic();

    private final PhotoService photoService;

    /** The picture of a photo, only once the photo is approved. */
    @GetMapping(value = Photo.PICTURE_ADDRESS + "{name}", produces = MediaType.IMAGE_JPEG_VALUE)
    public ResponseEntity<Resource> getPicture(@PathVariable String name) {
        return ResponseEntity.ok().cacheControl(CACHE).contentType(MediaType.IMAGE_JPEG)
                .body(new FileSystemResource(photoService.publicPicture(name)));
    }
}
