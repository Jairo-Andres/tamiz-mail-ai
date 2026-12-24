FROM node:22-slim AS panel
WORKDIR /src/panel
COPY panel/package.json panel/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY panel ./
COPY apps-script /src/apps-script
RUN npm run build

FROM python:3.13-slim
# CON_ML=1 añade scikit-learn. CON_CLAUDE=1 añade Claude Code (unos 350 MB más de imagen).
ARG CON_ML=0
ARG CON_CLAUDE=0
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 PATH=/home/tamiz/.local/bin:$PATH
RUN useradd --create-home tamiz
WORKDIR /srv/api
COPY api/requirements.txt api/requirements-ml.txt ./
RUN pip install --no-cache-dir -r $([ "$CON_ML" = 1 ] && echo requirements-ml.txt || echo requirements.txt)
RUN if [ "$CON_CLAUDE" = 1 ]; then apt-get update && apt-get install -y --no-install-recommends curl ca-certificates \
    && rm -rf /var/lib/apt/lists/* && su tamiz -c "curl -fsSL https://claude.ai/install.sh | bash" && su tamiz -c "/home/tamiz/.local/bin/claude --version"; fi
COPY api/app ./app
COPY api/migraciones ./migraciones
COPY config /srv/config
COPY datos /srv/datos
COPY --from=panel /src/panel/dist /srv/panel/dist
RUN chown tamiz /srv/api
USER tamiz
EXPOSE 8000
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --no-access-log"]
