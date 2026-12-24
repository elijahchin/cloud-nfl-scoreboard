# Cloud NFL Scoreboard API

A containerized NFL scoreboard API deployed on AWS EC2 with a fully automated CI/CD pipeline. It currently serves mock game data, with live data in progress.

## Architecture

```mermaid
flowchart LR
    A[git push] --> B[GitHub Actions<br/>build + push image]
    B --> C[Docker Hub<br/>elijahchin/nfl-scoreboard]
    C --> D[EC2 cron script<br/>checks every 2 min]
    D --> E[Docker container<br/>port 80 → 3000]
    E --> F[Public internet]
```

## Tech Stack
- **App:** Node.js, Express
- **Containers:** Docker, Docker Hub
- **Cloud:** AWS EC2 (Ubuntu), Security Groups, Elastic IP
- **CI/CD:** GitHub Actions, Bash, cron

## How It Works
### Containerization
The Dockerfile packages the entire app into an image, which allows it to run on any machine that has Docker. package.json is copied before the code because of Docker's layer caching, so each time I change code, the dependencies don't have to be reinstalled. A .dockerignore file keeps my local node_modules and .git folders out of the image.

### CI: GitHub Actions
On each push to main, GitHub Actions builds a new Docker image and pushes it to Docker Hub, tagged with both the commit ID and latest so every version is traceable. It logs in with a Docker Hub token stored in GitHub Secrets, which keeps the token encrypted and out of the public code.
### CD: Automatic deployment
Every 2 minutes, cron runs a Bash script (deploy.sh) on the EC2 server. The script pulls the latest image and compares its image ID to the one the container is running. If the ID is different, it replaces the old container with a new one (docker rm / docker run), applies a restart policy (--restart unless-stopped), and removes the old image to save disk space (docker image prune). Every check is recorded in deploy.log.
I chose this pull-based approach so GitHub never needs SSH access to the server.
### Security
SSH is limited to my IP address only and also requires a private key file (.pem) that is stored on my computer. SSH refuses private keys that others can read, so I used chmod 400 to make the key readable only by me. HTTP (port 80) is open to the public so everyone can access the site.
### Reliability
After stopping and starting the server, I realized that my app never came back automatically, so I added a restart policy that restarts the container after a crash or reboot. The unless-stopped policy keeps bringing the container back unless I intentionally stop it. I tested this by installing security updates and rebooting the server, and the app came back on its own.
## Problems I Solved
### Port conflict
When I ran this app's container on port 3000, I was getting ERR_CONNECTION_RESET in the browser. I troubleshot this by running curl, which returned my data, and docker ps, which showed the container was running with its port mapped. After ruling those things out, I switched to port 8080 and it worked. I later checked which ports on my computer were in use and found that PostgreSQL was the culprit, since it was also running on port 3000.
## Run It Locally
```bash
docker run -d -p 8080:3000 elijahchin/nfl-scoreboard:latest
```
Then open http://localhost:8080/api/games

## What I'd Improve Next
- Frontend page: show the scores as a real scoreboard instead of raw JSON
- Live NFL data: replace the mock data with real scores from a sports API
- HTTPS: encrypt traffic using a domain name and a certificate
- Monitoring: get an alert if the site goes down
- Terraform: define the server and firewall in code so they can be recreated
- AWS Systems Manager: deploy right after a build instead of checking every 2 minutes