FROM gradle:7.2-jdk17 AS build

WORKDIR /home/gradle/src

# Copy full wrapper so ./gradlew exists inside container
COPY gradlew .
COPY gradle ./gradle

# Give execute permission
RUN chmod +x gradlew

# Copy Gradle config
COPY build.gradle.kts .
COPY settings.gradle.kts .

# Copy application source
COPY src ./src

# Build jar
RUN ./gradlew clean bootJar --no-daemon

FROM eclipse-temurin:17-jre

EXPOSE 8080

COPY --from=build /home/gradle/src/build/libs/*.jar /app/authservice.jar

CMD ["java", "-jar", "/app/authservice.jar"]
