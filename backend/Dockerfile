# The backend as a container image: built with the Gradle wrapper, run as a normal user.

FROM eclipse-temurin:25-jdk AS build
WORKDIR /src
# the build files first, so the downloaded libraries are reused while only the sources change
COPY gradlew settings.gradle.kts build.gradle.kts lombok.config ./
COPY gradle gradle
RUN ./gradlew --no-daemon --quiet dependencies > /dev/null
COPY src src
RUN ./gradlew --no-daemon --quiet bootJar
# split the jar into layers (libraries, the app's own classes), so an update only ships what changed
RUN java -Djarmode=tools -jar build/libs/naduda-backend.jar extract --layers --destination /layers

FROM eclipse-temurin:25-jre-alpine
RUN adduser -S -u 10001 naduda && mkdir /data && chown naduda /data
USER naduda
WORKDIR /app
COPY --from=build /layers/dependencies/ ./
COPY --from=build /layers/spring-boot-loader/ ./
COPY --from=build /layers/snapshot-dependencies/ ./
COPY --from=build /layers/application/ ./
# uploaded pictures; mount a volume here
ENV NADUDA_DATA_DIR=/data
VOLUME /data
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=40s --retries=6 \
    CMD wget --quiet --spider http://localhost:8080/actuator/health || exit 1
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=70", "-jar", "naduda-backend.jar"]
