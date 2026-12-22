FROM node:24-bookworm-slim
WORKDIR /app
COPY backend/validation.mjs backend/validation.mjs
COPY console/vendor/ console/vendor/
COPY pilot/*.mjs pilot/
COPY pilot/web/ pilot/web/
RUN mkdir -p /data && chown node:node /data
ENV GC_DATA=/data PILOT_BIND=0.0.0.0 PILOT_PORT=3100
USER node
EXPOSE 3100
CMD ["node","pilot/server.mjs"]
