Dockerfile fixes the problem of "It runs on my machine" by packing together the OS, packages/dependencies, and code all into one.

# Cloud Engineering

## Dockerfile structure

### 1. Engine
- Needs an OS to read JS (Windows or Linux)
- e.g. `FROM node:18-alpine` → Node.js in this example
- Note: my actual NFL `Dockerfile` uses `node:22-alpine`. Both work, but 22 is newer and 18 no longer gets updates, so prefer 22

### 2. Folder
- Make a folder for the project files so they don't mix with system files
- e.g. `WORKDIR /app`

### 3. Packages
- Install necessary packages and dependencies
- e.g.
  ```dockerfile
  COPY package*.json ./
  RUN npm install
  ```
- Note: there's a **space** between `package*.json` and `./`
- **Layer caching:** each line in a Dockerfile makes a "layer," and Docker saves (caches) them. On a rebuild, Docker reuses every layer up to the first line whose input changed, and only rebuilds from there down. That's why `package*.json` is copied and installed *before* the code: if I only change my code, Docker skips `npm install` and rebuilds fast. Rule: put things that rarely change at the top and things that change often (my code) at the bottom.

### 4. Code
- Copy the app into the container
- `COPY . .` (space-dot-space-dot)

### 5. Port
- Expose the port the app runs on so the browser can talk to it
- `EXPOSE 3000` → `EXPOSE PORT_NUMBER`
- Note: `EXPOSE` on its own does **not** open the port. It only records which port the app uses. To reach the app from the browser, map the port when starting the container:
  ```bash
  docker run -p 3000:3000 <image-name>
  ```
  (`-p HOST_PORT:CONTAINER_PORT`, so `localhost:3000` on my computer goes to port 3000 inside the container)

### 6. Run
- Create a command to run the app
- `CMD ["node", "server.js"]`

## Full example

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```
