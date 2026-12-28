#!/bin/bash
set -e

cd "$(dirname "$0")"

# 모니터링 도구까지 포함해 모두 멈춘다. 컨테이너와 데이터는 남긴다
docker compose --profile monitoring-tools stop