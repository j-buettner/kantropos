# Use official Node.js image to build application
FROM node:20

# Set working directory in container
WORKDIR /webapp

# COPY project files to container
COPY . .

# Install dependencies
RUN npm install

# Expose port the app runs on
EXPOSE 3000

# Command to run application
CMD ["npm", "run", "dev"]