package de.naduda.infrastructure.media;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import de.naduda.infrastructure.web.AdminOnly;
import de.naduda.shared.error.NotFoundException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

/** For the quest desk: every stored picture, also of submissions that are not approved. */
@AdminOnly
@RestController
@RequiredArgsConstructor
@Tag(name = "admin")
public class PictureAdminController {

    private final PictureStorage pictures;

    @GetMapping(value = "/api/admin/media/{name}", produces = MediaType.IMAGE_JPEG_VALUE)
    @Operation(summary = "A stored picture, whatever the status of its submission")
    public ResponseEntity<Resource> getAnyPicture(@PathVariable String name) {
        Resource picture = pictures.pathOf(name).map(FileSystemResource::new)
                .orElseThrow(() -> new NotFoundException("Picture not found"));
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).contentType(MediaType.IMAGE_JPEG).body(picture);
    }
}
