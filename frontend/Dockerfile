# Step 1: Use an official Node.js image as the base image
FROM node:18-alpine AS build

# Step 2: Set the working directory inside the container
WORKDIR /app

# Step 3: Copy package.json and package-lock.json into the container
COPY package*.json ./

# Step 4: Install dependencies
RUN npm install

# Step 5: Copy the rest of the app's files into the container
COPY . .

# Step 6: Build the Vite app
RUN npm run build

# Step 7: Use a lightweight web server to serve the build files
FROM nginx:stable-alpine

# Step 8: Copy build output from the previous stage to Nginx's default html directory
COPY --from=build /app/dist /usr/share/nginx/html

# Step 9: Expose port 80
EXPOSE 80

# Step 10: Start Nginx when the container starts
CMD ["nginx", "-g", "daemon off;"]