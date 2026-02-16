FROM node:18-alpine

# Install jq for reading /data/options.json and tini for signal handling
RUN apk add --no-cache jq tini

WORKDIR /app

# Copy repository into image; the add-on will ship the project files
COPY . /app

# Install production deps (if package.json present)
RUN if [ -f package.json ]; then npm ci --production || npm install --production; fi

# Expose the configured port (default 3000)
EXPOSE 3000

# Copy run script and make executable
COPY addons/po-token-runner/run.sh /run.sh
RUN chmod +x /run.sh

ENTRYPOINT ["/sbin/tini", "--", "/run.sh"]
