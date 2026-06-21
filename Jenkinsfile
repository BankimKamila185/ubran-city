pipeline {
  agent any

  options {
    ansiColor('xterm')
    buildDiscarder(logRotator(numToKeepStr: '20'))
    disableConcurrentBuilds()
    timestamps()
  }

  // BUG 1 FIX: Use AWS ECR — the registry provisioned by Terraform.
  // Set AWS_ACCOUNT_ID and AWS_REGION as Jenkins credentials / global env vars.
  environment {
    AWS_REGION          = "${env.AWS_REGION ?: 'ap-south-1'}"
    AWS_ACCOUNT_ID      = credentials('metrocore-aws-account-id')
    // ECR base URL: <account>.dkr.ecr.<region>.amazonaws.com
    CONTAINER_REGISTRY  = "${env.AWS_ACCOUNT_ID}.dkr.ecr.${env.AWS_REGION}.amazonaws.com"
    IMAGE_TAG           = "${env.BUILD_NUMBER}-${env.GIT_COMMIT.take(7)}"
    // ECR repo names match the Terraform resource names: metrocore/backend, metrocore/frontend
    BACKEND_IMAGE       = "${env.CONTAINER_REGISTRY}/metrocore/backend:${env.IMAGE_TAG}"
    FRONTEND_IMAGE      = "${env.CONTAINER_REGISTRY}/metrocore/frontend:${env.IMAGE_TAG}"
    KUBE_CONFIG         = credentials('metrocore-kubeconfig')
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Backend Quality Gate') {
      steps {
        dir('backend') {
          sh 'npm ci'
          sh 'npm run build'
          sh 'npx prisma validate'
        }
      }
    }

    stage('Frontend Quality Gate') {
      steps {
        dir('frontend') {
          sh 'npm ci'
          sh 'npm run lint'
          sh 'npm run build'
        }
      }
    }

    stage('Build Images') {
      steps {
        sh 'docker build -t "$BACKEND_IMAGE" backend'
        sh 'docker build -t "$FRONTEND_IMAGE" frontend'
      }
    }

    stage('Push Images') {
      when {
        anyOf {
          branch 'main'
          branch 'master'
        }
      }
      steps {
        // BUG 1 FIX: ECR login uses aws-cli get-login-password, not username/password.
        // The Jenkins agent must have an IAM role or AWS credentials with ecr:GetAuthorizationToken.
        sh '''
          aws ecr get-login-password --region "$AWS_REGION" \
            | docker login --username AWS --password-stdin "$CONTAINER_REGISTRY"
          docker push "$BACKEND_IMAGE"
          docker push "$FRONTEND_IMAGE"
        '''
      }
    }

    stage('Run Database Migrations') {
      // BUG 2 FIX: Migrations run once here in the pipeline — before scaling the deployment —
      // instead of inside every container's CMD, which would cause concurrent migration races.
      when {
        anyOf {
          branch 'main'
          branch 'master'
        }
      }
      steps {
        withEnv(["KUBECONFIG=${env.KUBE_CONFIG}"]) {
          sh '''
            kubectl -n metrocore apply -f k8s/jobs/migrate-job.yaml
            kubectl -n metrocore wait --for=condition=complete \
              job/metrocore-migrate --timeout=120s
            kubectl -n metrocore delete job metrocore-migrate --ignore-not-found
          '''
        }
      }
    }

    stage('Deploy to Kubernetes') {
      when {
        anyOf {
          branch 'main'
          branch 'master'
        }
      }
      steps {
        withEnv(["KUBECONFIG=${env.KUBE_CONFIG}"]) {
          sh '''
            kubectl apply -k k8s/overlays/production
            kubectl -n metrocore set image deployment/metrocore-backend backend="$BACKEND_IMAGE"
            kubectl -n metrocore set image deployment/metrocore-frontend frontend="$FRONTEND_IMAGE"
            kubectl -n metrocore rollout status deployment/metrocore-backend --timeout=180s
            kubectl -n metrocore rollout status deployment/metrocore-frontend --timeout=180s
          '''
        }
      }
    }
  }

  post {
    always {
      archiveArtifacts artifacts: 'backend/prisma/migrations/**/*.sql,k8s/**/*.yaml,monitoring/**/*.yml,monitoring/**/*.json', allowEmptyArchive: true
    }
  }
}
