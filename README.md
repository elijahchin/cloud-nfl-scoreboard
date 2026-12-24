A containerized cloud-deployed NFL live scoreboard with automated CI/CD

# Cloud NFL Scoreboard API

A containerized NFL scoreboard API deployed on AWS EC2 with a fully automated CI/CD pipeline. It currently serves mock game data, with live data in progress.

**Live:** http://18.227.19.23/api/games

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
The Dockerfile packages the entire app into an image which allows the app to be ran on any machine that has Docker. package.json is copied before the code because of Docker's layer caching so each time I change code, the dependencies and packages dont have to be changed. A .dockerignore file is used to ensure that large packages and dependencies don't get copied into the image.

### CI: GitHub Actions
[What happens on every push, and why the Docker Hub token is stored in GitHub Secrets]
On each push, Github Actions builds a new Docker image and pushes it to Docker Hub, tagged with the 'commitID' and as the 'latest' so every version is traceable. Github Actions is able to push the newly built image through a Docker Hub token stored in GitHub Secrets which is encrypted and keeps it seperate from public repos.
### CD: Automatic deployment
[How the cron script decides when to redeploy, and why you chose pull-based instead of SSH from GitHub]
For CD, I have cron running a bash script deploy.sh on an EC2 Ubuntu server every 2 minutes, with instructions of what to do. The new image is then pulled and the script checks the image ID to tell if anything changed. It then removes the old container for a new one if the image ID is different (docker rm/docker run),throws away the old image for disk space (docker image prune), applies a restart policy for crashes and reboots (--restart unless-stopped), and logs a record of every check in deploy.log. I chose this pull-based approach so GitHub never needs SSH access to the server.
### Security
The server is set so that SSH in is limited to one IP only (me/admin) and also requires a key file(.pem) that is stored on my computer. SSH refuses private keys that others can read, so I used chmod400 to make the key readable only by me. HTTP (port 80) is open to the public so everyone can access the site.
### Reliability
After stopping and starting the server, I realized that my app never came back automatically so I added a restart policy that restarts the container after a server crash or reboot. The "unless-stopped" policy will keep bringing the container back unless I intentionally stop it. I tested this by installing security patches/updates and rebooting the server, and the app came back on its own.
## Problems I Solved
### Port conflict
When I containerized this app on port 3000 I was getting an err_connection_refused and err_connection_reset, I troubleshot this by running curl in which returned my data, I ran "docker ps" to see if the container was running with its port mapped. After ruling those things out, I used CMD to check which ports on my computer were being used, and PostgreSQL was the culprit since it was also running on port 3000. I then changed to port 8080

## Run It Locally
```bash
docker run -d -p 8080:3000 elijahchin/nfl-scoreboard:latest
```
Then open http://localhost:8080/api/games

## What I'd Improve Next
Frontend page: show the scores as a real scoreboard instead of raw JSON
Live NFL data: replace the mock data with real scores from a sports API
HTTPS: encrypt traffic using a domain name and a certificate
Monitoring: get an alert if the site goes down
Terraform: define the server and firewall in code so they can be recreated
AWS Systems Manager: deploy right after a build instead of checking every 2 minutes