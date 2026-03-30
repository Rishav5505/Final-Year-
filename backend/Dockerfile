FROM node:18-bullseye-slim

# Install Nmap required by scanController.js
RUN apt-get update && apt-get install -y nmap && rm -rf /var/lib/apt/lists/*

# Set the working directory inside the container
WORKDIR /usr/src/app

# Copy package files
COPY package*.json ./

# Install backend dependencies
RUN npm install --production

# Copy the rest of the application files
COPY . .

# Expose the port (Render or local Docker will map this)
EXPOSE 5000

# Start the Node server
CMD ["npm", "start"]
