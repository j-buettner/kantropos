# Use official OpenJDK image as parent image
FROM openjdk:17-jdk-slim

# Set working directory in container
WORKDIR /api

# Copy Spring Boot project files to container
COPY . .

# Expose port 8080 to outside world
EXPOSE 8080

# Run Spring Boot application
CMD ["./gradlew", "bootRun"]