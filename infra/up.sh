#!/bin/bash
# 로컬 개발에 필요한 최소 인프라와 가짜 Slack, 토스 서버(WireMock)를 실행한다
set -e

# 이 파일이 있는 infra 폴더로 이동
cd "$(dirname "$0")"

# Docker가 켜져 있는지 확인
if ! docker info > /dev/null 2>&1; then
    echo "Docker가 꺼져 있습니다. Docker Desktop을 켠 뒤 다시 실행하세요."
    exit 1
fi

docker compose up -d --wait

echo "인프라가 모두 준비되었습니다. 이제 IntelliJ에서 서비스를 실행하세요."


# Git Bash에서 실행한다. PowerShell의 bash는 WSL을 실행해 docker를 찾지 못한다
# Git bash에서 실행할 경우 bash infra/up.sh
# Power Shell에서 실행할 경우 & "C:\Program Files\Git\bin\bash.exe" infra/up.sh