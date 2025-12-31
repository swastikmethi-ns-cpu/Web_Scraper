# AWS Deployment Guide for AI Web Scraper

This guide covers deploying your AI Web Scraper application to AWS using EC2 with Docker.

## Prerequisites

- AWS Account
- AWS CLI installed and configured
- SSH key pair for EC2 access
- Domain name (optional, for custom domain)

## Deployment Options

### Option 1: EC2 with Docker Compose (Recommended for Getting Started)

This is the simplest approach - deploy everything on a single EC2 instance.

#### Step 1: Launch EC2 Instance

1. **Go to AWS EC2 Console**
2. **Launch Instance** with these specifications:
   - **AMI**: Ubuntu Server 22.04 LTS
   - **Instance Type**: t3.medium or larger (2 vCPU, 4GB RAM minimum)
   - **Storage**: 30GB gp3
   - **Security Group**: Configure inbound rules:
     - SSH (22) - Your IP
     - HTTP (80) - 0.0.0.0/0
     - HTTPS (443) - 0.0.0.0/0
     - PostgreSQL (5432) - Only if external access needed
     - Custom TCP (8000) - For backend API (optional, can be internal only)

3. **Create/Select Key Pair** for SSH access

#### Step 2: Connect to EC2 Instance

```bash
ssh -i your-key.pem ubuntu@your-ec2-public-ip
```

#### Step 3: Install Docker and Docker Compose

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add user to docker group
sudo usermod -aG docker ubuntu

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify installation
docker --version
docker-compose --version

# Log out and back in for group changes to take effect
exit
```

#### Step 4: Deploy Application

```bash
# Reconnect to EC2
ssh -i your-key.pem ubuntu@your-ec2-public-ip

# Clone your repository (or upload files)
git clone <your-repo-url>
cd Ai-Web-Scraper

# Or upload via SCP
# scp -i your-key.pem -r /local/path/Ai-Web-Scraper ubuntu@your-ec2-ip:~/
```

#### Step 5: Configure Environment Variables

```bash
# Create/edit .env file
nano .env
```

Add your production environment variables:

```env
# OpenAI Configuration
OPENAI_API_KEY=your_actual_openai_api_key
OPENAI_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small

# Serper API
SERPER_API_KEY=your_serper_api_key

# Database Configuration
DATABASE_URL=postgresql://scraper_user:scraper_password@postgres:5432/ai_scraper_db

# JWT Configuration
SECRET_KEY=your_secure_random_secret_key_here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS Configuration
FRONTEND_URL=http://your-ec2-public-ip
```

**Important**: Generate a secure SECRET_KEY:
```bash
python3 -c "import secrets; print(secrets.token_urlsafe(32))"
```

#### Step 6: Update docker-compose.yml for Production

```bash
nano docker-compose.yml
```

Update the FRONTEND_URL in backend environment to use your EC2 public IP or domain:

```yaml
environment:
  - FRONTEND_URL=http://your-ec2-public-ip
```

#### Step 7: Start Services

```bash
# Build and start containers
docker-compose up -d --build

# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Check if services are healthy
docker-compose logs backend | tail -20
```

#### Step 8: Access Your Application

Open your browser and navigate to:
- **Frontend**: `http://your-ec2-public-ip`
- **Backend API**: `http://your-ec2-public-ip/api`
- **API Docs**: `http://your-ec2-public-ip:8000/docs`

---

### Option 2: AWS ECS with Fargate (Production-Ready, Scalable)

For a more robust, scalable deployment using AWS managed services.

#### Architecture:
- **ECS Fargate**: Run containers without managing servers
- **RDS PostgreSQL**: Managed database
- **Application Load Balancer**: Distribute traffic
- **ECR**: Store Docker images
- **CloudWatch**: Logging and monitoring

#### Step 1: Create RDS PostgreSQL Database

1. Go to **RDS Console**
2. **Create Database**:
   - Engine: PostgreSQL 15
   - Template: Free tier or Production
   - DB Instance: db.t3.micro (free tier) or larger
   - DB Name: `ai_scraper_db`
   - Master username: `scraper_user`
   - Master password: (secure password)
   - VPC: Default or custom
   - Public access: No (for security)
   - Security group: Allow PostgreSQL (5432) from ECS security group

3. Note the **Endpoint** (e.g., `xxx.rds.amazonaws.com:5432`)

#### Step 2: Create ECR Repositories

```bash
# Create repositories for backend and frontend
aws ecr create-repository --repository-name ai-scraper-backend
aws ecr create-repository --repository-name ai-scraper-frontend

# Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com
```

#### Step 3: Build and Push Docker Images

```bash
# Build backend
docker build -t ai-scraper-backend -f Dockerfile.backend .
docker tag ai-scraper-backend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/ai-scraper-backend:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/ai-scraper-backend:latest

# Build frontend
cd frontend
docker build -t ai-scraper-frontend .
docker tag ai-scraper-frontend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/ai-scraper-frontend:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/ai-scraper-frontend:latest
```

#### Step 4: Create ECS Cluster

1. Go to **ECS Console**
2. **Create Cluster**:
   - Name: `ai-scraper-cluster`
   - Infrastructure: AWS Fargate

#### Step 5: Create Task Definitions

Create two task definitions (backend and frontend) with:
- Container images from ECR
- Environment variables (use AWS Secrets Manager for sensitive data)
- CPU/Memory allocation
- Port mappings

#### Step 6: Create Application Load Balancer

1. Go to **EC2 > Load Balancers**
2. Create **Application Load Balancer**
3. Configure:
   - Listeners: HTTP (80), HTTPS (443)
   - Target groups for backend and frontend
   - Health checks

#### Step 7: Create ECS Services

1. Create services for backend and frontend
2. Link to load balancer
3. Configure auto-scaling

---

### Option 3: AWS Lightsail (Simplest, Budget-Friendly)

AWS Lightsail is the easiest option for small to medium applications.

#### Step 1: Create Lightsail Instance

1. Go to **Lightsail Console**
2. **Create Instance**:
   - Platform: Linux/Unix
   - Blueprint: OS Only > Ubuntu 22.04
   - Instance plan: $10-20/month (2GB+ RAM recommended)
   - Enable static IP

#### Step 2: Configure Firewall

Add rules:
- SSH (22)
- HTTP (80)
- HTTPS (443)
- Custom (8000) - for backend API

#### Step 3: Follow EC2 Deployment Steps

Follow Steps 2-8 from Option 1 (EC2 deployment) on your Lightsail instance.

---

## Post-Deployment Steps

### 1. Set Up SSL/HTTPS (Recommended)

#### Using Let's Encrypt with Certbot:

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate (requires domain name)
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal is set up automatically
sudo certbot renew --dry-run
```

#### Update nginx.conf for HTTPS:

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl;
    server_name yourdomain.com;
    
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    # Rest of your nginx config...
}
```

### 2. Set Up Domain Name

1. Register domain (Route 53, Namecheap, etc.)
2. Point A record to EC2 public IP or Load Balancer DNS
3. Update FRONTEND_URL in .env

### 3. Enable Monitoring

```bash
# View logs
docker-compose logs -f

# Monitor resources
docker stats

# Set up CloudWatch (for ECS)
# Configure log groups and alarms
```

### 4. Set Up Backups

```bash
# Backup PostgreSQL database
docker exec ai_scraper_db pg_dump -U scraper_user ai_scraper_db > backup.sql

# Automate with cron
crontab -e
# Add: 0 2 * * * /path/to/backup-script.sh
```

### 5. Configure Auto-Restart

```bash
# Ensure containers restart on failure
docker-compose up -d --restart=unless-stopped
```

---

## Maintenance Commands

```bash
# View logs
docker-compose logs -f [service-name]

# Restart services
docker-compose restart

# Update application
git pull
docker-compose down
docker-compose up -d --build

# Clean up old images
docker system prune -a

# Database backup
docker exec ai_scraper_db pg_dump -U scraper_user ai_scraper_db > backup_$(date +%Y%m%d).sql

# Database restore
docker exec -i ai_scraper_db psql -U scraper_user ai_scraper_db < backup.sql
```

---

## Troubleshooting

### Application won't start
```bash
# Check logs
docker-compose logs backend
docker-compose logs frontend

# Check if ports are available
sudo netstat -tulpn | grep -E '80|8000|3000|5432'

# Restart services
docker-compose restart
```

### Database connection issues
```bash
# Check database is running
docker-compose ps postgres

# Test database connection
docker exec ai_scraper_db psql -U scraper_user -d ai_scraper_db -c "SELECT 1;"

# Check DATABASE_URL in .env
```

### Out of memory
```bash
# Check memory usage
free -h
docker stats

# Consider upgrading instance size
# Or add swap space
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

---

## Security Best Practices

1. **Use strong passwords** for database and JWT secret
2. **Enable HTTPS** with SSL certificates
3. **Restrict security group rules** to necessary ports only
4. **Use AWS Secrets Manager** for sensitive environment variables
5. **Keep system updated**: `sudo apt update && sudo apt upgrade`
6. **Enable firewall**: `sudo ufw enable`
7. **Regular backups** of database
8. **Monitor logs** for suspicious activity
9. **Use IAM roles** instead of access keys when possible
10. **Enable AWS CloudTrail** for audit logging

---

## Cost Estimation

### Option 1: EC2 (Single Instance)
- EC2 t3.medium: ~$30/month
- EBS Storage (30GB): ~$3/month
- Data Transfer: ~$5-10/month
- **Total**: ~$40-50/month

### Option 2: ECS Fargate
- Fargate tasks: ~$40-60/month
- RDS db.t3.micro: ~$15/month
- ALB: ~$20/month
- Data Transfer: ~$10/month
- **Total**: ~$85-105/month

### Option 3: Lightsail
- Instance: $10-20/month
- Static IP: Free
- Data Transfer: 1-3TB included
- **Total**: ~$10-20/month (most budget-friendly)

---

## Recommended Approach

**For beginners**: Start with **AWS Lightsail** (Option 3)
- Simplest setup
- Most affordable
- Fixed pricing
- Easy to upgrade later

**For production**: Use **EC2 with Docker Compose** (Option 1)
- Good balance of simplicity and control
- Easy to manage
- Cost-effective

**For enterprise**: Use **ECS Fargate** (Option 2)
- Highly scalable
- Managed infrastructure
- Better for high-traffic applications

---

## Next Steps

1. Choose your deployment option
2. Set up AWS account and billing alerts
3. Follow the deployment steps for your chosen option
4. Configure domain and SSL
5. Set up monitoring and backups
6. Test thoroughly before going live

For questions or issues, refer to AWS documentation or the troubleshooting section above.
