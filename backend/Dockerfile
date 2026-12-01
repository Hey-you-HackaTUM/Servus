# The backend as a container image. It packs the jar that Gradle built before:
#
#   ./gradlew bootJar        (without a JDK on the machine: ./gradle-in-docker bootJar)
#   docker build --tag naduda-backend .
#
# The jar is not built in here on purpose: Gradle on the machine or in CI keeps the libraries it
# downloaded, while a build inside this file would fetch all of them again every time.

FROM eclipse-temurin:25-jre-alpine AS layers
COPY build/libs/naduda-backend.jar /naduda-backend.jar
# split the jar into layers (libraries, the app's own classes), so an update only ships what changed
RUN java -Djarmode=tools -jar /naduda-backend.jar extract --layers --destination /layers

FROM eclipse-temurin:25-jre-alpine
RUN adduser -S -u 10001 naduda && mkdir /data && chown naduda /data
USER naduda
WORKDIR /app
COPY --from=layers /layers/dependencies/ ./
COPY --from=layers /layers/spring-boot-loader/ ./
COPY --from=layers /layers/snapshot-dependencies/ ./
COPY --from=layers /layers/application/ ./
# uploaded pictures; mount a volume here
ENV NADUDA_DATA_DIR=/data
VOLUME /data
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=40s --retries=6 \
    CMD wget --quiet --spider http://localhost:8080/actuator/health || exit 1
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=70", "-jar", "naduda-backend.jar"]
