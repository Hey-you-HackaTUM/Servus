package de.naduda.features.sticker.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.awt.Component;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.junit.jupiter.api.Test;

import com.github.weisj.jsvg.SVGDocument;
import com.github.weisj.jsvg.parser.LoaderContext;
import com.github.weisj.jsvg.parser.SVGLoader;
import com.github.weisj.jsvg.view.ViewBox;
import com.google.zxing.BinaryBitmap;
import com.google.zxing.RGBLuminanceSource;
import com.google.zxing.ReaderException;
import com.google.zxing.common.HybridBinarizer;
import com.google.zxing.qrcode.QRCodeReader;

/** The sticker style bends the QR standard a little (dots, rounded finders), so the drawn code is read back. */
class StickerQrCodeTest {

    /** Draws the SVG as a screen or printer would and reads the QR code from the picture. */
    private static String scan(String svg) throws ReaderException {
        SVGDocument document = new SVGLoader().load(
                new ByteArrayInputStream(svg.getBytes(StandardCharsets.UTF_8)), null, LoaderContext.createDefault());
        int side = (int) document.size().width;
        BufferedImage picture = new BufferedImage(side, side, BufferedImage.TYPE_INT_RGB);
        Graphics2D graphics = picture.createGraphics();
        graphics.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        document.render((Component) null, graphics, new ViewBox(0, 0, side, side));
        graphics.dispose();
        int[] pixels = picture.getRGB(0, 0, side, side, null, 0, side);
        return new QRCodeReader().decode(new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(side, side, pixels)))).getText();
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "https://naduda.example/coffee",
            "https://naduda.example/compliment",
            "https://events.naduda.example/K7QX2",
            "http://localhost:5173/meme" })
    void aScannerReadsTheAddressFromTheDrawnCode(String address) throws ReaderException {
        assertThat(scan(StickerQrCode.svg(address))).isEqualTo(address);
    }

    @Test
    void theCodeIsDrawnInTheStickerStyle() {
        String svg = StickerQrCode.svg("https://naduda.example/coffee");

        assertThat(svg).startsWith("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-2 -2 ");
        // data as dots (here the first dot of the timing pattern, which is dark in every QR code), none inside a finder
        assertThat(svg).contains("<circle cx=\"8.5\" cy=\"6.5\" r=\"0.45\"/>").doesNotContain("cx=\"0.5\" cy=\"0.5\" r=\"0.45\"");
        assertThat(svg).contains("fill=\"#3355B3\"").contains("<circle cx=\"4.05\" cy=\"2.95\" r=\"0.42\" fill=\"#FFFFFF\"/>");
    }

    @Test
    void anAddressThatNeedsABiggerCodeThanTheStyleDrawsIsRefused() {
        String longAddress = "https://naduda.example/" + "x".repeat(120);

        assertThatThrownBy(() -> StickerQrCode.svg(longAddress)).isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("use a shorter address");
    }
}
