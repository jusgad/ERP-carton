# Guía de Deployment en la Nube

Esta guía proporciona instrucciones detalladas para desplegar el ERP en diferentes plataformas cloud.

## Tabla de Contenidos
1. [AWS Deployment](#aws-deployment)
2. [Azure Deployment](#azure-deployment)
3. [Google Cloud Deployment](#google-cloud-deployment)
4. [Consideraciones Generales](#consideraciones-generales)

---

## AWS Deployment

### Arquitectura AWS Recomendada

```
┌─────────────────────────────────────────────────────────────┐
│                      Route 53 (DNS)                          │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────┴────────────────────────────────┐
│              CloudFront (CDN) + ACM (SSL)                    │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────┴────────────────────────────────┐
│           Application Load Balancer (ALB)                    │
│                    (Public Subnet)                           │
└────────────┬────────────────────────────┬───────────────────┘
             │                            │
┌────────────▼────────┐        ┌─────────▼────────┐
│   ECS Fargate       │        │   ECS Fargate    │
│   Backend 1         │        │   Backend 2      │
│   (Private Subnet)  │        │   (Private Subnet│
└────────────┬────────┘        └─────────┬────────┘
             └────────────┬───────────────┘
                          │
            ┌─────────────▼──────────────┐
            │    RDS PostgreSQL          │
            │    (Multi-AZ)              │
            │    (Private Subnet)        │
            └────────────────────────────┘
                          │
            ┌─────────────▼──────────────┐
            │    S3 Bucket               │
            │    (Static/Media Files)    │
            └────────────────────────────┘
```

### Paso 1: Configurar RDS PostgreSQL

```bash
# Crear RDS instance
aws rds create-db-instance \
    --db-instance-identifier erp-cajas-db \
    --db-instance-class db.t3.medium \
    --engine postgres \
    --engine-version 15.3 \
    --master-username erpadmin \
    --master-user-password 'TuPasswordSegura!' \
    --allocated-storage 100 \
    --storage-type gp3 \
    --vpc-security-group-ids sg-xxxxxxxx \
    --db-subnet-group-name erp-subnet-group \
    --backup-retention-period 30 \
    --multi-az \
    --storage-encrypted \
    --publicly-accessible false

# Obtener endpoint
aws rds describe-db-instances \
    --db-instance-identifier erp-cajas-db \
    --query 'DBInstances[0].Endpoint.Address' \
    --output text
```

### Paso 2: Configurar S3 para Archivos Estáticos

```bash
# Crear bucket
aws s3 mb s3://erp-cajas-media --region us-east-1

# Configurar política de bucket
cat > bucket-policy.json <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::erp-cajas-media/static/*"
    }
  ]
}
EOF

aws s3api put-bucket-policy \
    --bucket erp-cajas-media \
    --policy file://bucket-policy.json

# Habilitar versionado
aws s3api put-bucket-versioning \
    --bucket erp-cajas-media \
    --versioning-configuration Status=Enabled
```

### Paso 3: Crear ECR Repository y Subir Imagen

```bash
# Crear repositorio
aws ecr create-repository \
    --repository-name erp-cajas-backend \
    --region us-east-1

# Autenticarse
aws ecr get-login-password --region us-east-1 | \
    docker login --username AWS \
    --password-stdin ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com

# Build y push
docker build -t erp-cajas-backend .
docker tag erp-cajas-backend:latest \
    ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/erp-cajas-backend:latest
docker push ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/erp-cajas-backend:latest
```

### Paso 4: Configurar ECS con Fargate

```bash
# Crear cluster
aws ecs create-cluster --cluster-name erp-cajas-cluster

# Crear task definition
cat > task-definition.json <<EOF
{
  "family": "erp-cajas-backend",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "1024",
  "memory": "2048",
  "executionRoleArn": "arn:aws:iam::ACCOUNT_ID:role/ecsTaskExecutionRole",
  "containerDefinitions": [
    {
      "name": "backend",
      "image": "ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/erp-cajas-backend:latest",
      "portMappings": [
        {
          "containerPort": 8000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {"name": "DEBUG", "value": "False"},
        {"name": "DB_HOST", "value": "your-rds-endpoint.us-east-1.rds.amazonaws.com"},
        {"name": "DB_NAME", "value": "erp_cajas"},
        {"name": "DB_USER", "value": "erpadmin"},
        {"name": "DB_PORT", "value": "5432"},
        {"name": "AWS_STORAGE_BUCKET_NAME", "value": "erp-cajas-media"}
      ],
      "secrets": [
        {
          "name": "SECRET_KEY",
          "valueFrom": "arn:aws:secretsmanager:us-east-1:ACCOUNT_ID:secret:erp-secret-key"
        },
        {
          "name": "DB_PASSWORD",
          "valueFrom": "arn:aws:secretsmanager:us-east-1:ACCOUNT_ID:secret:db-password"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/erp-cajas",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "backend"
        }
      }
    }
  ]
}
EOF

aws ecs register-task-definition --cli-input-json file://task-definition.json
```

### Paso 5: Crear ALB y Target Group

```bash
# Crear ALB
aws elbv2 create-load-balancer \
    --name erp-cajas-alb \
    --subnets subnet-xxxxx subnet-yyyyy \
    --security-groups sg-xxxxxxxx \
    --scheme internet-facing

# Crear target group
aws elbv2 create-target-group \
    --name erp-cajas-tg \
    --protocol HTTP \
    --port 8000 \
    --vpc-id vpc-xxxxxxxx \
    --target-type ip \
    --health-check-path /admin/login/

# Crear listener
aws elbv2 create-listener \
    --load-balancer-arn arn:aws:elasticloadbalancing:... \
    --protocol HTTPS \
    --port 443 \
    --certificates CertificateArn=arn:aws:acm:... \
    --default-actions Type=forward,TargetGroupArn=arn:aws:elasticloadbalancing:...
```

### Paso 6: Crear ECS Service

```bash
aws ecs create-service \
    --cluster erp-cajas-cluster \
    --service-name erp-cajas-service \
    --task-definition erp-cajas-backend:1 \
    --desired-count 2 \
    --launch-type FARGATE \
    --network-configuration "awsvpcConfiguration={
        subnets=[subnet-xxxxx,subnet-yyyyy],
        securityGroups=[sg-xxxxxxxx],
        assignPublicIp=DISABLED
    }" \
    --load-balancers "targetGroupArn=arn:aws:elasticloadbalancing:...,
        containerName=backend,
        containerPort=8000"
```

### Variables de Entorno AWS

Actualizar `.env` o configurar en AWS Secrets Manager:

```bash
DEBUG=False
SECRET_KEY=<generado-de-secrets-manager>
DB_HOST=your-rds-endpoint.us-east-1.rds.amazonaws.com
DB_NAME=erp_cajas
DB_USER=erpadmin
DB_PASSWORD=<de-secrets-manager>
DB_PORT=5432
ALLOWED_HOSTS=your-domain.com,*.elb.amazonaws.com
AWS_STORAGE_BUCKET_NAME=erp-cajas-media
AWS_S3_REGION_NAME=us-east-1
```

---

## Azure Deployment

### Arquitectura Azure Recomendada

```
┌─────────────────────────────────────────┐
│     Azure Front Door + CDN              │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│     Azure App Service (Web App)         │
│     Plan: Premium P1V2 or higher        │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│  Azure Database for PostgreSQL          │
│  Flexible Server                        │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│  Azure Blob Storage                     │
│  (Static/Media Files)                   │
└─────────────────────────────────────────┘
```

### Paso 1: Crear Resource Group

```bash
az group create \
    --name erp-cajas-rg \
    --location eastus
```

### Paso 2: Crear Azure Database for PostgreSQL

```bash
az postgres flexible-server create \
    --resource-group erp-cajas-rg \
    --name erp-cajas-db \
    --location eastus \
    --admin-user erpadmin \
    --admin-password 'TuPasswordSegura!' \
    --sku-name Standard_D2s_v3 \
    --tier GeneralPurpose \
    --storage-size 128 \
    --version 15 \
    --backup-retention 30 \
    --high-availability Enabled

# Crear base de datos
az postgres flexible-server db create \
    --resource-group erp-cajas-rg \
    --server-name erp-cajas-db \
    --database-name erp_cajas

# Configurar firewall (para App Service)
az postgres flexible-server firewall-rule create \
    --resource-group erp-cajas-rg \
    --name erp-cajas-db \
    --rule-name AllowAzureServices \
    --start-ip-address 0.0.0.0 \
    --end-ip-address 0.0.0.0
```

### Paso 3: Crear Storage Account

```bash
az storage account create \
    --name erpcajasstorage \
    --resource-group erp-cajas-rg \
    --location eastus \
    --sku Standard_LRS \
    --kind StorageV2

# Crear containers
az storage container create \
    --name static \
    --account-name erpcajasstorage \
    --public-access blob

az storage container create \
    --name media \
    --account-name erpcajasstorage \
    --public-access blob

# Obtener connection string
az storage account show-connection-string \
    --name erpcajasstorage \
    --resource-group erp-cajas-rg
```

### Paso 4: Crear App Service con Container

```bash
# Crear App Service Plan
az appservice plan create \
    --name erp-cajas-plan \
    --resource-group erp-cajas-rg \
    --location eastus \
    --is-linux \
    --sku P1V2

# Crear Container Registry
az acr create \
    --resource-group erp-cajas-rg \
    --name erpcajasregistry \
    --sku Standard \
    --admin-enabled true

# Build y push imagen
az acr build \
    --registry erpcajasregistry \
    --image erp-backend:latest \
    --file Dockerfile .

# Crear Web App
az webapp create \
    --resource-group erp-cajas-rg \
    --plan erp-cajas-plan \
    --name erp-cajas-backend \
    --deployment-container-image-name erpcajasregistry.azurecr.io/erp-backend:latest

# Habilitar CI/CD
az webapp deployment container config \
    --resource-group erp-cajas-rg \
    --name erp-cajas-backend \
    --enable-cd true
```

### Paso 5: Configurar Variables de Entorno

```bash
az webapp config appsettings set \
    --resource-group erp-cajas-rg \
    --name erp-cajas-backend \
    --settings \
        DEBUG=False \
        SECRET_KEY='<tu-secret-key>' \
        DB_HOST='erp-cajas-db.postgres.database.azure.com' \
        DB_NAME='erp_cajas' \
        DB_USER='erpadmin@erp-cajas-db' \
        DB_PASSWORD='<tu-password>' \
        DB_PORT='5432' \
        ALLOWED_HOSTS='erp-cajas-backend.azurewebsites.net' \
        AZURE_ACCOUNT_NAME='erpcajasstorage' \
        AZURE_ACCOUNT_KEY='<storage-key>'
```

### Paso 6: Configurar SSL y Dominio Personalizado

```bash
# Agregar dominio personalizado
az webapp config hostname add \
    --resource-group erp-cajas-rg \
    --webapp-name erp-cajas-backend \
    --hostname www.tu-dominio.com

# Habilitar SSL administrado
az webapp config ssl create \
    --resource-group erp-cajas-rg \
    --name erp-cajas-backend \
    --hostname www.tu-dominio.com
```

---

## Google Cloud Deployment

### Arquitectura GCP Recomendada

```
┌─────────────────────────────────────────┐
│     Cloud Load Balancer + CDN           │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│     Cloud Run (Serverless Containers)   │
│     Auto-scaling                        │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│     Cloud SQL (PostgreSQL)              │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│     Cloud Storage                       │
│     (Static/Media Files)                │
└─────────────────────────────────────────┘
```

### Paso 1: Configurar Proyecto

```bash
# Autenticarse
gcloud auth login

# Crear proyecto
gcloud projects create erp-cajas-prod --name="ERP Cajas"

# Configurar proyecto
gcloud config set project erp-cajas-prod

# Habilitar APIs
gcloud services enable \
    sqladmin.googleapis.com \
    run.googleapis.com \
    storage.googleapis.com \
    containerregistry.googleapis.com
```

### Paso 2: Crear Cloud SQL

```bash
gcloud sql instances create erp-cajas-db \
    --database-version=POSTGRES_15 \
    --tier=db-custom-2-7680 \
    --region=us-central1 \
    --storage-type=SSD \
    --storage-size=100GB \
    --backup \
    --backup-start-time=02:00 \
    --maintenance-window-day=SUN \
    --maintenance-window-hour=02

# Crear base de datos
gcloud sql databases create erp_cajas \
    --instance=erp-cajas-db

# Crear usuario
gcloud sql users create erpadmin \
    --instance=erp-cajas-db \
    --password='TuPasswordSegura!'
```

### Paso 3: Crear Cloud Storage Bucket

```bash
# Crear bucket
gsutil mb -c STANDARD -l us-central1 gs://erp-cajas-media/

# Configurar permisos públicos para static
gsutil iam ch allUsers:objectViewer gs://erp-cajas-media/static

# Habilitar versionado
gsutil versioning set on gs://erp-cajas-media/
```

### Paso 4: Build y Deploy con Cloud Run

```bash
# Build imagen
gcloud builds submit --tag gcr.io/erp-cajas-prod/backend

# Deploy a Cloud Run
gcloud run deploy erp-cajas-backend \
    --image gcr.io/erp-cajas-prod/backend \
    --platform managed \
    --region us-central1 \
    --allow-unauthenticated \
    --memory 2Gi \
    --cpu 2 \
    --min-instances 1 \
    --max-instances 10 \
    --set-env-vars "DEBUG=False,
        DB_HOST=/cloudsql/erp-cajas-prod:us-central1:erp-cajas-db,
        DB_NAME=erp_cajas,
        DB_USER=erpadmin,
        GCP_STORAGE_BUCKET=erp-cajas-media" \
    --set-secrets "SECRET_KEY=erp-secret:latest,
        DB_PASSWORD=db-password:latest" \
    --add-cloudsql-instances erp-cajas-prod:us-central1:erp-cajas-db

# Obtener URL
gcloud run services describe erp-cajas-backend \
    --region us-central1 \
    --format 'value(status.url)'
```

### Paso 5: Configurar Dominio Personalizado

```bash
# Mapear dominio
gcloud run domain-mappings create \
    --service erp-cajas-backend \
    --domain api.tu-dominio.com \
    --region us-central1
```

---

## Consideraciones Generales

### Checklist Pre-Deployment

- [ ] Variables de entorno configuradas
- [ ] SECRET_KEY generada (nunca reutilizar la de desarrollo)
- [ ] DEBUG=False en producción
- [ ] ALLOWED_HOSTS configurado correctamente
- [ ] Base de datos creada y migrada
- [ ] SSL/TLS habilitado
- [ ] Backups configurados
- [ ] Monitoreo habilitado
- [ ] Logs centralizados

### Comandos Post-Deployment

```bash
# Ejecutar migraciones
docker exec -it <container> python manage.py migrate

# Crear superusuario
docker exec -it <container> python manage.py createsuperuser

# Recolectar estáticos (si no usa S3/Azure/GCS)
docker exec -it <container> python manage.py collectstatic --noinput

# Generar datos de prueba (opcional)
docker exec -it <container> python manage.py generar_datos_prueba
```

### Monitoreo

Implementar:
- Health checks en `/admin/login/` o endpoint custom
- Logs agregados (CloudWatch / Azure Monitor / Stackdriver)
- Alertas en errores 5xx
- Métricas de latencia
- Uso de recursos (CPU/Memoria)

### Seguridad

- Usar secrets managers:
  - AWS: Secrets Manager / Parameter Store
  - Azure: Key Vault
  - GCP: Secret Manager
- Rotar credenciales regularmente
- Habilitar Web Application Firewall (WAF)
- Configurar rate limiting
- Mantener dependencias actualizadas

### Costos Estimados

**AWS (Configuración básica):**
- RDS db.t3.medium: ~$75/mes
- ECS Fargate (2 tasks): ~$60/mes
- ALB: ~$20/mes
- S3: ~$5/mes
- **Total: ~$160/mes**

**Azure (Configuración básica):**
- PostgreSQL Flexible Server: ~$100/mes
- App Service P1V2: ~$75/mes
- Blob Storage: ~$5/mes
- **Total: ~$180/mes**

**GCP (Configuración básica):**
- Cloud SQL db-custom-2-7680: ~$90/mes
- Cloud Run: ~$50/mes (variable según uso)
- Cloud Storage: ~$5/mes
- **Total: ~$145/mes**

### Escalado

Configurar auto-scaling basado en:
- CPU > 70%
- Memoria > 80%
- Latencia de peticiones > 500ms
- Cola de requests > 10

---

Para soporte adicional en deployment, contactar al equipo DevOps o consultar documentación oficial de cada proveedor.
