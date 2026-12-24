# Se construye desde la raíz: docker build -f infra/aws/Dockerfile .
FROM node:22-slim AS panel
WORKDIR /src/panel
COPY panel/package.json panel/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY panel ./
COPY apps-script /src/apps-script
RUN npm run build

FROM public.ecr.aws/lambda/python:3.13
COPY api/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt mangum boto3
# config.py busca config/ y datos/ dos niveles por encima de app/.
COPY api/app ${LAMBDA_TASK_ROOT}/api/app
COPY api/migraciones ${LAMBDA_TASK_ROOT}/api/migraciones
COPY config ${LAMBDA_TASK_ROOT}/config
COPY datos ${LAMBDA_TASK_ROOT}/datos
COPY --from=panel /src/panel/dist ${LAMBDA_TASK_ROOT}/panel/dist
ENV PYTHONPATH=${LAMBDA_TASK_ROOT}/api
CMD ["app.aws.api"]
