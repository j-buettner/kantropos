# Use Eclipse Temurin with Alpine as parent image
FROM eclipse-temurin:17.0.13_11-jdk-alpine

# Accept a build argument for the path to the unzipped JAR contents
ARG UNZIPPED_JAR

# Copy the unzipped JAR contents from the build stage
COPY ${UNZIPPED_JAR}/BOOT-INF/lib /app/lib
COPY ${UNZIPPED_JAR}/META-INF /app/META-INF
COPY ${UNZIPPED_JAR}/BOOT-INF/classes /app

# Define the main class to run
ARG MAIN_CLASS_ARG
ENV MAIN_CLASS=$MAIN_CLASS_ARG

ENTRYPOINT java -cp app:app/lib/* $MAIN_CLASS
