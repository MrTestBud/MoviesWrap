# syntax=docker/dockerfile:1

# ---------- Build stage ----------
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace

# Download dependencies first so they are cached between builds when only code changes.
COPY pom.xml .
RUN mvn -B -q dependency:go-offline

COPY src ./src
RUN mvn -B -q -DskipTests package

# ---------- Runtime stage ----------
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

RUN addgroup -S moviewrap && adduser -S moviewrap -G moviewrap
COPY --from=build /workspace/target/moviewrap.jar app.jar
USER moviewrap

# Tuned for small free-tier instances (512 MB RAM, shared CPU): cap the heap relative
# to the container limit, use the lightweight serial GC and favour fast startup.
# Override JAVA_TOOL_OPTIONS on your host if you have more memory.
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75 -XX:+UseSerialGC -Xss512k -XX:TieredStopAtLevel=1 -XX:+ExitOnOutOfMemoryError"

# Hosts like Render inject PORT; the app falls back to 8080.
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
