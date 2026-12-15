# Official Playwright image: Ubuntu 24.04 (noble) with Node and all browsers preinstalled.
# Keep the tag in sync with the @playwright/test version pinned in package.json.
FROM mcr.microsoft.com/playwright:v1.66.0-noble

WORKDIR /app

# Install dependencies first so this layer is cached until the lockfile changes.
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .

# Non-root user that ships with the image.
RUN chown -R pwuser:pwuser /app
USER pwuser

ENTRYPOINT ["npx", "playwright", "test"]
CMD []
