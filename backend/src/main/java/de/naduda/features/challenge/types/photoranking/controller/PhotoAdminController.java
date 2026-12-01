package de.naduda.features.challenge.types.photoranking.controller;

import java.io.IOException;
import java.util.List;

import org.apache.commons.lang3.StringUtils;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import de.naduda.features.challenge.types.photoranking.dto.AdminPhotoResponse;
import de.naduda.features.challenge.types.photoranking.dto.UpdatePhotoRequest;
import de.naduda.features.challenge.types.photoranking.model.Photo;
import de.naduda.features.challenge.types.photoranking.service.PhotoService;
import de.naduda.infrastructure.web.AdminOnly;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;

@AdminOnly
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/challenges/{slug}/photos")
@Tag(name = "admin")
public class PhotoAdminController {

    private final PhotoService photoService;

    @GetMapping
    @Operation(summary = "Every photo of the challenge whatever its status, newest first")
    public List<AdminPhotoResponse> listPhotos(@PathVariable String slug) {
        return photoService.findAll(slug);
    }

    /** The custom header makes browsers ask first, so no other website can make a team member's browser upload something. */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Add a photo; photos added by the team take part right away")
    public AdminPhotoResponse addPhoto(@PathVariable String slug, @RequestParam("image") MultipartFile image,
            @RequestParam(defaultValue = "") @Size(max = Photo.MAX_TITLE) String title,
            @RequestHeader("X-Quest-Desk") String desk) throws IOException {
        return photoService.addByTeam(slug, StringUtils.normalizeSpace(title), image.getBytes());
    }

    @PatchMapping("/{id}")
    @Operation(summary = "Change the team's label of a photo")
    public AdminPhotoResponse updatePhoto(@PathVariable String slug, @PathVariable Long id, @Valid @RequestBody UpdatePhotoRequest changes) {
        return photoService.rename(slug, id, changes.title());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a photo for good, with its picture and review")
    public void deletePhoto(@PathVariable String slug, @PathVariable Long id) {
        photoService.delete(slug, id);
    }
}
