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
For CD, I have cron running a bash script deploy.sh on an EC2 Ubuntu server every 2 minutes, with instructions of what to do. The new image is then pulled and the script checks the image ID to tell if anything changed. It then removes the old container for a new one if the image ID is different (docker rm/docker run),throws away the old image for disk space (docker image prune), applies a restart policy for crashes and reboots (--restart unless-stopped), and logs a record of every check in deploy.log
### Security
[SSH limited to your IP, HTTP open, key permissions]

### Reliability
[Restart policy and patching]

## Problems I Solved
### Port conflict
[What happened → how you debugged it → the fix]

### App didn't restart after the server rebooted
[What happened → the fix → how you tested it]

## Run It Locally
```bash
docker run -d -p 8080:3000 elijahchin/nfl-scoreboard:latest
```
Then open http://localhost:8080/api/games

## What I'd Improve Next
- [3–5 ideas: e.g., HTTPS, live NFL data, a frontend page, Terraform, monitoring, AWS Systems Manager]