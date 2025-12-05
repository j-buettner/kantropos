# Use Eclipse Temurin with Alpine as parent image
FROM eclipse-temurin:21.0.9_10-jdk-alpine

# Set working directory in container
WORKDIR /api

# Copy Spring Boot project files to container
COPY . .

# Run Spring Boot application
CMD ["./gradlew", "bootRun"]
