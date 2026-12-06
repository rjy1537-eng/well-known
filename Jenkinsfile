// well-known 개발 서버 배포. 운영은 Jenkinsfile-prod 로 분리한다 (APP_ENV, BRANCH, ENV_CREDENTIALS 만 다르다).
// 단계: Checkout → Prepare Env → Guard Test → Docker Build → Stop Existing → Deploy → Health Check
pipeline {
  agent any

  environment {
    REPO_URL        = 'https://github.com/rjy1537-eng/well-known.git'
    BRANCH          = 'development'
    APP_NAME        = 'well-known'
    APP_ENV         = 'development'
    APP_PORT        = '3000'
    APP_ROOT        = "/home/deploy/${APP_NAME}/${APP_ENV}"
    IMAGE_TAG       = "${BUILD_NUMBER}"
    GIT_CREDENTIALS = 'github-well-known'          // Jenkins Credentials ID (수동 등록)
    ENV_CREDENTIALS = 'well-known-env-development' // Secret file: .env 내용 (수동 등록)
  }

  options {
    timestamps()
    timeout(time: 30, unit: 'MINUTES')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '10'))
  }

  triggers {
    pollSCM('0 8,12,17 * * *') // 새 커밋이 있을 때만 빌드
  }

  stages {
    stage('Checkout') {
      steps {
        git branch: "${BRANCH}", url: "${REPO_URL}", credentialsId: "${GIT_CREDENTIALS}"
      }
    }

    stage('Prepare Env') {
      steps {
        withCredentials([file(credentialsId: "${ENV_CREDENTIALS}", variable: 'ENV_FILE')]) {
          sh 'cp "$ENV_FILE" ".env.${APP_ENV}" && chmod 600 ".env.${APP_ENV}"'
        }
      }
    }

    stage('Guard Test') {
      // AGENTS.md 의 인증·권한 규칙(G1~G6)을 이미지 빌드 전에 확인한다.
      steps {
        sh '''
          docker run --rm -v "$PWD":/app -w /app node:24.22.1-alpine sh -c \
            "corepack enable && corepack prepare pnpm@10.18.0 --activate && pnpm install --frozen-lockfile && pnpm test"
        '''
      }
    }

    stage('Docker Build') {
      steps {
        sh 'APP_ENV=${APP_ENV} APP_PORT=${APP_PORT} IMAGE_TAG=${IMAGE_TAG} docker compose build'
      }
    }

    stage('Stop Existing') {
      steps {
        sh 'APP_ENV=${APP_ENV} docker compose down || true'
      }
    }

    stage('Deploy') {
      steps {
        sh 'mkdir -p "${APP_ROOT}/uploads_data"'
        sh 'APP_ENV=${APP_ENV} APP_PORT=${APP_PORT} APP_ROOT=${APP_ROOT} IMAGE_TAG=${IMAGE_TAG} docker compose up -d'
      }
    }

    stage('Health Check') {
      steps {
        sh '''
          for i in $(seq 1 20); do
            if curl -fsS "http://127.0.0.1:${APP_PORT}/api/health" > /dev/null; then echo "healthy"; exit 0; fi
            sleep 3
          done
          echo "health check 실패"; exit 1
        '''
      }
    }
  }

  post {
    always {
      sh 'rm -f ".env.${APP_ENV}"'
    }
  }
}
