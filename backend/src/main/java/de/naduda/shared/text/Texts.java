package de.naduda.shared.text;

import java.util.regex.Pattern;

/** Cleaning of text that people typed. */
public final class Texts {

    private static final Pattern WHITESPACE = Pattern.compile("\\s+");

    private Texts() {
    }

    /** The text on one line: line breaks and runs of spaces become one space, the ends are trimmed. */
    public static String oneLine(String text) {
        return WHITESPACE.matcher(text).replaceAll(" ").strip();
    }
}
