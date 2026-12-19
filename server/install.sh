#!/bin/sh
set -eu
cd /opt/botayu
docker run --rm -v "$PWD:/app" python:3.13-slim pip install --upgrade --target /app/deps -r /app/requirements.txt
docker compose up -d --force-recreate
