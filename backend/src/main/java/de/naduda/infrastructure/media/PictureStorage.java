package de.naduda.infrastructure.media;

import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.SecureRandom;
import java.util.HexFormat;
import java.util.Iterator;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.ImageInputStream;
import javax.imageio.stream.ImageOutputStream;

import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import de.naduda.infrastructure.config.NadudaProperties;
import de.naduda.shared.error.InvalidPictureException;
import de.naduda.shared.error.PictureTooLargeException;
import net.coobird.thumbnailator.Thumbnails;

/**
 * Uploaded pictures. Uploads come from the open internet, so a file is never stored as sent: it is
 * decoded and saved as a new JPEG. That rejects anything that is not a picture and drops metadata
 * such as the GPS position in phone photos.
 */
@Component
public class PictureStorage {

    /** Where the quest desk gets any stored picture: this address followed by the file name. */
    public static final String DESK_ADDRESS = "/api/admin/media/";
    public static final long MAX_UPLOAD_BYTES = 8L * 1024 * 1024;
    public static final int MAX_SIDE = 1400;
    private static final long MAX_PIXELS = 40_000_000L;
    private static final float JPEG_QUALITY = 0.85f;
    private static final Set<String> FORMATS = Set.of("jpeg", "jpg", "png", "webp", "gif");
    private static final Pattern NAME = Pattern.compile("[a-f0-9]{32}\\.jpg");

    private final Path folder;
    private final SecureRandom random = new SecureRandom();

    public PictureStorage(NadudaProperties properties) {
        this.folder = properties.dataDir().resolve("uploads");
    }

    /** Re-encodes the upload and stores it. Returns the new file name. */
    public String store(byte[] upload) {
        if (upload.length > MAX_UPLOAD_BYTES) {
            throw new PictureTooLargeException("The picture is larger than 8 MB");
        }
        checkFormatAndSize(upload);
        BufferedImage clean = onWhite(scaledUpright(upload));
        byte[] name = new byte[16];
        random.nextBytes(name);
        String fileName = HexFormat.of().formatHex(name) + ".jpg";
        try {
            Files.createDirectories(folder);
            try (OutputStream out = Files.newOutputStream(folder.resolve(fileName))) {
                writeJpeg(clean, out);
            }
        } catch (IOException failure) {
            throw new UncheckedIOException(failure);
        }
        return fileName;
    }

    /** The stored file, if the name is one this storage gave out and the file exists. */
    public Optional<Path> pathOf(String name) {
        if (name == null || !NAME.matcher(name).matches()) {
            return Optional.empty();
        }
        Path path = folder.resolve(name);
        return Files.isRegularFile(path) ? Optional.of(path) : Optional.empty();
    }

    public Optional<byte[]> read(String name) {
        return pathOf(name).map(path -> {
            try {
                return Files.readAllBytes(path);
            } catch (IOException failure) {
                throw new UncheckedIOException(failure);
            }
        });
    }

    public void remove(String name) {
        pathOf(name).ifPresent(path -> {
            try {
                Files.deleteIfExists(path);
            } catch (IOException failure) {
                throw new UncheckedIOException(failure);
            }
        });
    }

    /** Removes the file once the running transaction is committed, so a rollback keeps the row and its picture together. */
    public void removeAfterCommit(String name) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                remove(name);
            }
        });
    }

    private static void checkFormatAndSize(byte[] upload) {
        try (ImageInputStream input = ImageIO.createImageInputStream(new ByteArrayInputStream(upload))) {
            Iterator<ImageReader> readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) {
                throw new InvalidPictureException("This file is not a readable picture");
            }
            ImageReader reader = readers.next();
            try {
                if (!FORMATS.contains(reader.getFormatName().toLowerCase())) {
                    throw new InvalidPictureException("Use a JPG, PNG, WebP or GIF picture");
                }
                reader.setInput(input);
                if ((long) reader.getWidth(0) * reader.getHeight(0) > MAX_PIXELS) {
                    throw new InvalidPictureException("This picture is too large");
                }
            } finally {
                reader.dispose();
            }
        } catch (IOException | RuntimeException failure) {
            if (failure instanceof InvalidPictureException invalid) {
                throw invalid;
            }
            throw new InvalidPictureException("This file is not a readable picture");
        }
    }

    /** Decoded, turned upright (phone photos carry their rotation as metadata) and at most MAX_SIDE wide or high. */
    private static BufferedImage scaledUpright(byte[] upload) {
        try {
            BufferedImage upright = Thumbnails.of(new ByteArrayInputStream(upload)).scale(1.0).asBufferedImage();
            if (Math.max(upright.getWidth(), upright.getHeight()) <= MAX_SIDE) {
                return upright;
            }
            return Thumbnails.of(upright).size(MAX_SIDE, MAX_SIDE).asBufferedImage();
        } catch (IOException | RuntimeException failure) {
            throw new InvalidPictureException("This file is not a readable picture");
        }
    }

    /** JPEG has no transparency: put the picture on white. */
    private static BufferedImage onWhite(BufferedImage picture) {
        BufferedImage canvas = new BufferedImage(picture.getWidth(), picture.getHeight(), BufferedImage.TYPE_INT_RGB);
        Graphics2D graphics = canvas.createGraphics();
        try {
            graphics.setColor(Color.WHITE);
            graphics.fillRect(0, 0, canvas.getWidth(), canvas.getHeight());
            graphics.drawImage(picture, 0, 0, null);
        } finally {
            graphics.dispose();
        }
        return canvas;
    }

    private static void writeJpeg(BufferedImage picture, OutputStream out) throws IOException {
        ImageWriter writer = ImageIO.getImageWritersByFormatName("jpeg").next();
        try (ImageOutputStream output = ImageIO.createImageOutputStream(out)) {
            ImageWriteParam settings = writer.getDefaultWriteParam();
            settings.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
            settings.setCompressionQuality(JPEG_QUALITY);
            writer.setOutput(output);
            writer.write(null, new IIOImage(picture, null, null), settings);
        } finally {
            writer.dispose();
        }
    }
}
