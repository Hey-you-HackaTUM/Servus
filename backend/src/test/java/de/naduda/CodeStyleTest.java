package de.naduda;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;
import java.util.stream.Stream;

import org.junit.jupiter.api.Test;

/** Habits of this code base that the compiler does not check. */
class CodeStyleTest {

    /** A declaration that uses the keyword in place of a type, in an assignment or in a for-each loop. */
    private static final Pattern VAR = Pattern.compile("(^|[\\s(])var\\s+[A-Za-z_$][\\w$]*\\s*(=|:)");

    @Test
    void everyVariableSaysItsType() throws IOException {
        List<String> found = new ArrayList<>();
        try (Stream<Path> files = Files.walk(Path.of("src"))) {
            for (Path file : files.filter(path -> path.toString().endsWith(".java")).toList()) {
                List<String> lines = Files.readAllLines(file);
                for (int number = 0; number < lines.size(); number++) {
                    if (VAR.matcher(lines.get(number)).find()) {
                        found.add(file + ":" + (number + 1));
                    }
                }
            }
        }

        assertThat(found).as("write the type instead of the keyword that hides it").isEmpty();
    }
}
