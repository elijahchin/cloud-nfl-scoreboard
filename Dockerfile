FROM node:18-alpine

#set the working dir inside the container
 WORKDIR /app

 # 2. Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# 3. Copy the rest of our app code into the container
COPY . .

# 4. Expose the port the app runs on
EXPOSE 3000

# 5. Define the command to start our app
CMD ["node", "server.js"]