package de.naduda.features.sticker.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import com.google.zxing.WriterException;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;
import com.google.zxing.qrcode.encoder.ByteMatrix;
import com.google.zxing.qrcode.encoder.Encoder;
import com.google.zxing.qrcode.encoder.QRCode;

/**
 * Draws a QR code in the sticker style: round dots for the data and the two top finder patterns as
 * eyes with a blue pupil. The finders are rounded squares and the error correction is level Q,
 * because round finders and level M failed decoder tests. ZXing computes the code, this class only
 * draws it. Pure: nothing here reads or stores anything.
 */
public final class StickerQrCode {

    private static final String INK = "#15171E";
    private static final String BLUE = "#3355B3";
    private static final int BORDER = 2;
    private static final int PIXELS_PER_MODULE = 12;
    /** A finder pattern is 7 modules wide and has one quiet module around it. */
    private static final int FINDER = 8;

    private StickerQrCode() {
    }

    public static String svg(String url) {
        QRCode code = encode(url);
        ByteMatrix matrix = code.getMatrix();
        int size = matrix.getWidth();
        List<int[]> alignments = alignmentCentres(code.getVersion().getAlignmentPatternCenters(), size);

        StringBuilder dots = new StringBuilder();
        for (int row = 0; row < size; row++) {
            for (int column = 0; column < size; column++) {
                if (matrix.get(column, row) == 1 && !inFinder(row, column, size) && !inAlignment(row, column, alignments)) {
                    dots.append("<circle cx=\"%s\" cy=\"%s\" r=\"0.45\"/>".formatted(number(column + 0.5), number(row + 0.5)));
                }
            }
        }
        StringBuilder marks = new StringBuilder();
        marks.append(finder(0, 0, true)).append(finder(size - 7, 0, true)).append(finder(0, size - 7, false));
        for (int[] centre : alignments) {
            marks.append("<rect x=\"%s\" y=\"%s\" width=\"4\" height=\"4\" rx=\"1\" fill=\"none\" stroke=\"%s\" stroke-width=\"1\"/>"
                    .formatted(number(centre[1] - 1.5), number(centre[0] - 1.5), INK));
            marks.append("<circle cx=\"%s\" cy=\"%s\" r=\"0.5\" fill=\"%s\"/>"
                    .formatted(number(centre[1] + 0.5), number(centre[0] + 0.5), INK));
        }
        int whole = size + 2 * BORDER;
        return ("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"%d %d %d %d\" width=\"%d\" height=\"%d\">"
                + "<rect x=\"%d\" y=\"%d\" width=\"%d\" height=\"%d\" fill=\"#FFFFFF\"/>"
                + "<g fill=\"%s\">%s</g>%s</svg>\n")
                .formatted(-BORDER, -BORDER, whole, whole, whole * PIXELS_PER_MODULE, whole * PIXELS_PER_MODULE,
                        -BORDER, -BORDER, whole, whole, INK, dots, marks);
    }

    private static QRCode encode(String url) {
        try {
            return Encoder.encode(url, ErrorCorrectionLevel.Q);
        } catch (WriterException failure) {
            throw new IllegalArgumentException("No QR code can be made for " + url, failure);
        }
    }

    /**
     * Row and column of every alignment pattern (the small squares bigger codes have). The standard
     * gives one list of positions for rows and columns alike; a pattern sits at every pair of them
     * except in the three corners the finder patterns take.
     */
    private static List<int[]> alignmentCentres(int[] positions, int size) {
        List<int[]> centres = new ArrayList<>();
        for (int row : positions) {
            for (int column : positions) {
                if (!inFinder(row, column, size)) {
                    centres.add(new int[] { row, column });
                }
            }
        }
        return centres;
    }

    private static boolean inFinder(int row, int column, int size) {
        return (row < FINDER && column < FINDER) || (row < FINDER && column >= size - FINDER) || (row >= size - FINDER && column < FINDER);
    }

    private static boolean inAlignment(int row, int column, List<int[]> centres) {
        return centres.stream().anyMatch(centre -> Math.abs(row - centre[0]) <= 2 && Math.abs(column - centre[1]) <= 2);
    }

    /** A finder pattern with its top left corner at (x, y). An eye gets a blue pupil with a highlight. */
    private static String finder(int x, int y, boolean eye) {
        String pattern = "<rect x=\"%s\" y=\"%s\" width=\"6\" height=\"6\" rx=\"1.6\" fill=\"none\" stroke=\"%s\" stroke-width=\"1\"/>"
                .formatted(number(x + 0.5), number(y + 0.5), INK);
        pattern += "<rect x=\"%d\" y=\"%d\" width=\"3\" height=\"3\" rx=\"0.9\" fill=\"%s\"/>".formatted(x + 2, y + 2, eye ? BLUE : INK);
        if (eye) {  // off the centre row and column, so scanners still find the pattern
            pattern += "<circle cx=\"%s\" cy=\"%s\" r=\"0.42\" fill=\"#FFFFFF\"/>".formatted(number(x + 4.05), number(y + 2.95));
        }
        return pattern;
    }

    /** 3 as "3", 3.5 as "3.5", 4.05 as "4.05". */
    private static String number(double value) {
        if (value == Math.rint(value)) {
            return String.valueOf((long) value);
        }
        return String.format(Locale.ROOT, "%.2f", value).replaceAll("0+$", "");
    }
}
