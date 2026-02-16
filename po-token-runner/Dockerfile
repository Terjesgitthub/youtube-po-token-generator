FROM node:18-alpine

# Small runtime for the webhook runner
RUN apk add --no-cache jq tini

WORKDIR /app

# Copy only the files needed for the add-on
COPY run.sh /run.sh
COPY scripts /app/scripts
COPY package.json /app/package.json
COPY package-lock.json /app/package-lock.json

RUN chmod +x /run.sh || true

# Install production deps if present
RUN if [ -f package.json ]; then npm ci --production || npm install --production; fi

EXPOSE 3000

ENTRYPOINT ["/sbin/tini", "--", "/run.sh"]
