# Use Eclipse Temurin with Alpine as parent image
FROM eclipse-temurin:17.0.13_11-jdk-alpine

# Set working directory in container
WORKDIR /api

# Copy Spring Boot project files to container
COPY . .

# Run Spring Boot application
CMD ["./gradlew", "bootRun"]
