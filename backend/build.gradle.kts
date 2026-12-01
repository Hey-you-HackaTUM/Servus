plugins {
    java
    id("org.springframework.boot") version "4.2.0"
    id("io.spring.dependency-management") version "1.1.7"
    id("com.diffplug.spotless") version "8.12.0"
}

group = "de.naduda"
version = "0.1.0-SNAPSHOT"
description = "Na?DuDa! backend: a challenge engine for check-ins, text answers, polls and photo rankings behind QR codes"

java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(25)
    }
}

repositories {
    mavenCentral()
}

dependencies {
    implementation("org.springframework.boot:spring-boot-starter-actuator")
    implementation("org.springframework.boot:spring-boot-starter-data-jpa")
    implementation("org.springframework.boot:spring-boot-starter-flyway")
    implementation("org.springframework.boot:spring-boot-starter-validation")
    implementation("org.springframework.boot:spring-boot-starter-webmvc")
    // sign-in for the quest desk: password hashing, access rules, signing and checking JWTs
    implementation("org.springframework.boot:spring-boot-starter-security")
    implementation("org.springframework.boot:spring-boot-starter-security-oauth2-resource-server")
    implementation("org.flywaydb:flyway-database-postgresql")
    implementation("org.springdoc:springdoc-openapi-starter-webmvc-ui:3.2.1")
    // keeps the Javadoc of controllers, requests and responses at run time, so the API documentation shows it
    implementation("com.github.therapi:therapi-runtime-javadoc:0.16.0")
    annotationProcessor("com.github.therapi:therapi-runtime-javadoc-scribe:0.16.0")
    runtimeOnly("org.postgresql:postgresql")
    annotationProcessor("org.springframework.boot:spring-boot-configuration-processor")
    // generated getters and constructors
    compileOnly("org.projectlombok:lombok")
    annotationProcessor("org.projectlombok:lombok")

    // rate limit per address: token buckets (Bucket4j), forgotten when unused (Caffeine)
    implementation("com.bucket4j:bucket4j_jdk17-core:8.23.0")
    implementation("com.github.ben-manes.caffeine:caffeine")
    // text helpers
    implementation("org.apache.commons:commons-lang3")
    // pictures: re-encode uploads (Thumbnailator), read WebP (TwelveMonkeys)
    implementation("net.coobird:thumbnailator:0.4.21")
    runtimeOnly("com.twelvemonkeys.imageio:imageio-webp:3.15.3")
    // QR codes for stickers
    implementation("com.google.zxing:core:3.5.4")
    // AI check of submissions
    implementation("com.anthropic:anthropic-java:3.15.0")
    // background jobs kept in the database: retries, and jobs survive a restart
    implementation("com.github.kagkarlsson:db-scheduler-spring-boot-4-starter:17.3.0")

    testImplementation("org.springframework.boot:spring-boot-starter-actuator-test")
    testImplementation("org.springframework.boot:spring-boot-starter-data-jpa-test")
    testImplementation("org.springframework.boot:spring-boot-starter-flyway-test")
    testImplementation("org.springframework.boot:spring-boot-starter-validation-test")
    testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
    testImplementation("org.springframework.boot:spring-boot-starter-security-test")
    testImplementation("org.springframework.boot:spring-boot-starter-security-oauth2-resource-server-test")
    testImplementation("org.springframework.boot:spring-boot-testcontainers")
    testImplementation("org.testcontainers:testcontainers-junit-jupiter")
    testImplementation("org.testcontainers:testcontainers-postgresql")
    // draws the sticker's QR code, so a test can read it back
    testImplementation("com.github.weisj:jsvg:2.2.0")
    // architecture rules as tests
    testImplementation("com.tngtech.archunit:archunit-junit5:1.5.1")
    testCompileOnly("org.projectlombok:lombok")
    testAnnotationProcessor("org.projectlombok:lombok")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.withType<Test> {
    useJUnitPlatform()
    // -PupdateOpenApi rewrites openapi.json from the running API instead of comparing with it
    systemProperty("openapi.update", project.hasProperty("updateOpenApi"))
    testLogging {
        events("failed")
        showStackTraces = true
        exceptionFormat = org.gradle.api.tasks.testing.logging.TestExceptionFormat.FULL
    }
}

tasks.withType<JavaCompile> {
    // name what is deprecated or unchecked instead of only saying that something is
    options.compilerArgs.addAll(listOf("-Xlint:deprecation", "-Xlint:unchecked"))
}

// ./gradlew spotlessApply tidies the sources; the build fails if something is untidy
spotless {
    java {
        removeUnusedImports()
        trimTrailingWhitespace()
        endWithNewline()
    }
}

tasks.bootJar {
    // one name whatever the version, so the container image can simply start it
    archiveFileName = "naduda-backend.jar"
}
