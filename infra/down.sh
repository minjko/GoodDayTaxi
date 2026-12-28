#!/bin/bash
set -e

cd "$(dirname "$0")"

# 모니터링 도구까지 포함해 모두 멈춘다. 컨테이너와 데이터는 남긴다
docker compose --profile monitoring-tools stop


# Git Bash에서 실행한다. PowerShell의 bash는 WSL을 실행해 docker를 찾지 못한다
# Git bash에서 실행할 경우 bash infra/down.sh
# Power Shell에서 실행할 경우 & "C:\Program Files\Git\bin\bash.exe" infra/down.sh