/*
 * Jenkins Pipeline Script
 *
 * Environment Variables:
 * +-------------------------+--------+-----------------------------------------------------------------------------+
 * | Variable                | Type   | Description                                                                 |
 * +-------------------------+--------+-----------------------------------------------------------------------------+
 * | APP_NAME                | String |  The name of the application.                                               |a
 * +-------------------------+--------+-----------------------------------------------------------------------------+
 * | TEAM                    | String |  The name of your team                                                      |
 * +-------------------------+--------+-----------------------------------------------------------------------------+
 * | TECHNOLOGY              | String |  The technology that you use. The spelling must be respected; otherwise, it |
 * |                         |        | will cause a build failure.List of technologies: PHP, Java and NodeJS       |
 * +-------------------------+--------+-----------------------------------------------------------------------------+
 * | PACKAGE_FILENAME        | String |  The package file name. Ex: package.json or composer.json. This variable is |
 * |                         |        | not necessary when using Java.                                              |
 * +-------------------------+--------+-----------------------------------------------------------------------------+
 * | SONAR_VERSION           | String |  The version of SonarQube what you use.The versions of Sonar that exist are |
 * |                         |        | v8 and v10                                                                  |
 * +-------------------------+--------+-----------------------------------------------------------------------------+
 * | PROJECT_KEY             | String |  The project key that you have configured in SonarQube Server               |
 * +-------------------------+--------+-----------------------------------------------------------------------------+
 * | OPENSHIFT_TEMPLATE_NAME | String |  This is the name of the template used for deployment on OpenShift.This     |
 * |                         |        | variable is not used when a file with a .json or .yaml extension is used.   |
 * +-------------------------+--------+-----------------------------------------------------------------------------+
 * | DEPLOYMENT_DIRECTORY    | String |  Specify your deployment file directory.                                    |
 * +-------------------------+--------+-----------------------------------------------------------------------------+
 * | DEV_BRANCHES            | String |  List the names of your dev branches.Ex: develop. NB:When we need to        |
 * |                         |        | provide a list of images, a pipe (|) is used as a separator.                |
 * +-------------------------+--------+-----------------------------------------------------------------------------+
 * | REC_BRANCHES            | String |  List the names of your staging branches.Ex: staging. NB:When we need to    |
 * |                         |        | provide a list of images, a pipe (|) is used as a separator.                |
 * +-------------------------+--------+-----------------------------------------------------------------------------+
 * | RELEASE_BRANCHES        | String |  List the names of your release branches.Ex: release.NB:When we need to     |
 * |                         |        | provide a list of images, a pipe (|) is used as a separator.                |
 * +-------------------------+--------+-----------------------------------------------------------------------------+
 * | DEV_NAMESPACE           | String |  Specify the name of your development namespace on OpenShift                |
 * +-------------------------+--------+-----------------------------------------------------------------------------+
 * | REC_NAMESPACE           | String |  Specify the name of your staging namespace on OpenShift                    |
 * +-------------------------+--------+-----------------------------------------------------------------------------+
 * | ISOPROD_NAMESPACE       | String |  Specify the names of your release namespace on OpenShift                   |
 * +-------------------------+--------+-----------------------------------------------------------------------------+

 *
 * Stages:
 * +------------------------------------+-----------------------------------------------------------------------------+-----------------------------------------------------------------------------+
 * | Stage                              | Description                                                                 | Mandatory Variables                                                         |
 * +------------------------------------+-----------------------------------------------------------------------------+-----------------------------------------------------------------------------+
 * | Git SCM                            |  Function: gitscm.checkoutCode() -- This stage analyzes information about   | N/A                                                                         |
 * |                                    | code changes in the Jenkins build. It shows commit details, ignores those   |                                                                             |
 * |                                    | assigned by "Jenkins" or contain "maven-release-plugin" in the message, and |                                                                             |
 * |                                    | rolls back the build if necessary.  [Documentation](https://minify.orange-  |                                                                             |
 * |                                    | sonatel.com/UVHvr)                                                          |                                                                             |
 * +------------------------------------+-----------------------------------------------------------------------------+-----------------------------------------------------------------------------+
 * | Update version                     |  Function: versioning.updateVersion() -- This step is triggered after the   | TECHNOLOGY, PACKAGE_FILENAME, RELEASE_BRANCHES                              |
 * |                                    | SCM recovery step. It checks if the package file exists, updates the        |                                                                             |
 * |                                    | application version, commits the change, and handles tagging and pushing    |                                                                             |
 * |                                    | changes to Git.  [Documentation](https://minify.orange-sonatel.com/pWleb)   |                                                                             |
 * +------------------------------------+-----------------------------------------------------------------------------+-----------------------------------------------------------------------------+
 * | Build                              |  Function: buildApp.mainBuild() -- This step compiles the application code  | TECHNOLOGY                                                                  |
 * |                                    | and installs dependencies based on the specified technology (PHP, Java,     |                                                                             |
 * |                                    | NodeJS).  [Documentation](https://minify.orange-sonatel.com/xl7kL)          |                                                                             |
 * +------------------------------------+-----------------------------------------------------------------------------+-----------------------------------------------------------------------------+
 * | SonarQube Scan                     |  Function: scanSonar.mainScanSonar() -- This step performs code quality     | SONAR_VERSION, PROJECT_KEY                                                  |
 * |                                    | analysis using SonarQube based on the specified technology (Java, PHP,      |                                                                             |
 * |                                    | NodeJS).  [Documentation](https://minify.orange-sonatel.com/jFznl)          |                                                                             |
 * +------------------------------------+-----------------------------------------------------------------------------+-----------------------------------------------------------------------------+
 * | Build and Push Docker docker image | Function: buildDockerImage.buildDocker() -- This step builds and pushes the | TEAM, RELEASE_BRANCHES, APP_NAME                                            |
 * |                                    | Docker image to the internal registry and, if on a release branch, to       |                                                                             |
 * |                                    | Docker Hub. [Documentation](https://minify.orange-sonatel.com/OZSHy)        |                                                                             |
 * +------------------------------------+-----------------------------------------------------------------------------+-----------------------------------------------------------------------------+
 * | Update image version               |  Function: versioning.updateImageVersionDev() -- This step updates the      | DEPLOYMENT_FILE_NAME, DEPLOYMENT_DIRECTORY                                  |
 * |                                    | image version in the deployment manifest.                                   |                                                                             |
 * |                                    | [Documentation](https://minify.orange-sonatel.com/pWleb)                    |                                                                             |
 * +------------------------------------+-----------------------------------------------------------------------------+-----------------------------------------------------------------------------+
 * | Deploy                             | Function: deployment.deploy() -- This step deploys the application to       | TEAM, APP_NAME, OPENSHIFT_TEMPLATE_NAME, DEPLOYMENT_DIRECTORY,              |
 * |                                    | OpenShift based on the branch and environment profile. It uses existing     | DEV_BRANCHES, REC_BRANCHES                                                  |
 * |                                    | Docker images, retrieves the appropriate OpenShift credentials and URL,     |                                                                             |
 * |                                    | applies the deployment configuration, and manages the deployment process.   |                                                                             |
 * |                                    | [Documentation](https://minify.orange-sonatel.com/gic59)                    |                                                                             |
 * +------------------------------------+-----------------------------------------------------------------------------+-----------------------------------------------------------------------------+
 * | Release                            | Function: getReleaseFromTechno.mainBuild() -- This step build release code  | RELEASE_BRANCHES, TECHNOLOGY                                                |
 * |                                    | and install dependencies for the specified technology, excluding            |                                                                             |
 * |                                    | development dependencies. [Documentation](https://minify.orange-            |                                                                             |
 * |                                    | sonatel.com/MrVVI)                                                          |                                                                             |
 * +------------------------------------+-----------------------------------------------------------------------------+-----------------------------------------------------------------------------+
 * | Confirm deploy to pprod            | Function: deployment.confirmDeploy() -- This step indicates whether the     | RELEASE_BRANCHES                                                            |
 * |                                    | deployment should be confirmed or canceled                                  |                                                                             |
 * |                                    | [Documentation](https://minify.orange-sonatel.com/gic59)                    |                                                                             |
 * +------------------------------------+-----------------------------------------------------------------------------+-----------------------------------------------------------------------------+
 * | Deploy release on PREPROD          | Function: deployment.syncArgo() -- This step synchronizes ArgoCD to bypass  | RELEASE_BRANCHES                                                            |
 * |                                    | the limitation of setting up a webhook directly. It downloads the ArgoCD    |                                                                             |
 * |                                    | CLI, makes it executable, then waits and syncs the specified ArgoCD         |                                                                             |
 * |                                    | application. [Documentation](https://minify.orange-sonatel.com/gic59)       |                                                                             |
 * +------------------------------------+-----------------------------------------------------------------------------+-----------------------------------------------------------------------------+
 * | Sync                               | Function: deployment.syncArgo() -- This step indicates that synchronization | RELEASE_BRANCHES                                                            |
 * |                                    | with ArgoCD is in progress. [Documentation](https://minify.orange-          |                                                                             |
 * |                                    | sonatel.com/gic59)                                                          |                                                                             |
 * +------------------------------------+-----------------------------------------------------------------------------+-----------------------------------------------------------------------------+

 */

@Library("jenkins-shared-library-all") _

pipeline {
    agent {
        label 'node18'
    }

  	environment {

      APP_NAME = 'mobile-jambars'
      PACKAGE_FILENAME = 'package.json'
      TEAM = 'drps_sdn'
      TECHNOLOGY = 'NodeJS'
      SONAR_VERSION = 'v8'
      DEV_BRANCHES = 'develop'
      REC_BRANCHES = "staging"
      RELEASE_BRANCHES = 'master'
      DEV_NAMESPACE = 'drpsjambars-dev'
      OPENSHIFT_GENERIC_TEMPLATE_NAME = "sonatel-docker-image-deployment"
      OPENSHIFT_TEMPLATE_NAME = 'jambars-mobile-app-template'
      //ISOPROD_NAMESPACE = 'dsiovto-isoprod'
      PORT = 8080
      TECH_LEADS_EMAILS = 'papemandaw.diop@orange-sonatel.com, mor.sarr@orange-sonatel.com'
    }

    options {
        timeout(time: 120, unit: 'MINUTES')
    }

    stages {
        stage('Git SCM') {
            steps {
                script {
                    gitscm.checkoutCode()
                }
            }
        }

        stage('Update version') {
          steps {
            script {
              versioning.updateVersion()
            }
          }
        }

        stage('Build') {
            steps {
                script {
                    sh "echo 'THIS IS THE BUILD SECTION' "
                    // sh "npm install --legacy-peer-deps"
                    // sh "npm run build "
                    stash includes: '**/*', name: 'app'
                }
            }
        }

      	stage('Build and Push Docker docker image') {
          	agent  { label 'docker-builder' }
            steps {
              script {
                  unstash 'app'
                  customBuildDocker()
                }
            }
        }
        stage ('Deploy') {
          steps {
            script {
                customDeploy()
            }
          }
        }
    }
  	post {
      failure {
        script {
          	postAction.emailNotification()
          	postAction.postaction()
        }
      }
      cleanup{
        cleanWs()
      }
    }
}


def static getProfileFromBranch(branch) {
    if (branch == 'release') {
        return 'prod'
    } else {
        return 'recette'
    }
}




/// CUSTOMIZING DEPLOYMENT

def customDeploy() {
    def VERSION = versioning.getVersion()
    def REGISTRY_INT = "registry.tools.orange-sonatel.com"
    def APPLICATION_NAME = buildDockerImage.projectName()
    def OPENSHIFT_GENERIC_TEMPLATE_NAME = env.OPENSHIFT_GENERIC_TEMPLATE_NAME
    def OPENSHIFT_TEMPLATE_NAME = env.OPENSHIFT_TEMPLATE_NAME
    def ENV_CLUSTER = getEnvFromBranch()
    echo "DEBUG: ENV_CLUSTER = ${ENV_CLUSTER}"
    if (!ENV_CLUSTER) {
        error "getEnvFromBranch() returned null!"
    }
    def PROFILE = ENV_CLUSTER['env']
    def IMAGE_INT = "${REGISTRY_INT}/${env.TEAM}_${APPLICATION_NAME}_${PROFILE}"
    def HUB_DOCKER = "registry-1.docker.io"
    def REMOTE_IMAGE = "${HUB_DOCKER}/sonatelsn/${env.TEAM}_${APP_NAME}_${PROFILE}:${VERSION}"
    def DEPLOYMENT_FILE_NAME = ENV_CLUSTER['deploymentFileName']
    def DEST_ENV = ENV_CLUSTER['namespace']
    def openshiftUrl, openshiftToken

    if ((env.BRANCH_NAME ==~ "${env.DEV_BRANCHES}") || (env.BRANCH_NAME ==~ "${env.REC_BRANCHES}")) {
        if((PROFILE == 'dev') || (PROFILE == 'rec')) {
            withCredentials([string(credentialsId: 'malaw_rec_url', variable: 'OPENSHIFR_URL_DEV'),
                            string(credentialsId: 'openshift-rec-secret-text', variable: 'OPENSHIFT_TOKEN_DEV')]) {
            openshiftUrl = OPENSHIFR_URL_DEV
            openshiftToken = OPENSHIFT_TOKEN_DEV
        }
        } else if(PROFILE == 'release') {
            withCredentials([string(credentialsId: 'malaw_prod_url', variable: 'OPENSHIFR_URL_PROD'),
                            string(credentialsId: 'malaw-bm-jenkins-token', variable: 'OPENSHIFT_TOKEN_PROD')
            ]) {
                openshiftUrl = OPENSHIFR_URL_PROD
                openshiftToken = OPENSHIFT_TOKEN_PROD
            }
        } else {
            throw new Exception("Env name does not exist")
        }
        if(PROFILE != 'release') {
            if (env.DEPLOYMENT_DIRECTORY?.trim()) {
                def models = openshift.withCluster(openshiftUrl, openshiftToken) {
                    openshift.withProject("openshift") {
                        def models =  openshift.process("openshift//${OPENSHIFT_GENERIC_TEMPLATE_NAME}",
                        "--param=APPLICATION_NAME=${APPLICATION_NAME}",
                        "--param=IMAGE_DOCKER_NAME=${REMOTE_IMAGE}",
                        "--param=IMAGE_DOCKER_TAG=${VERSION}",
                        "--param=PORT_APPLICATION_NUMBER=${env.PORT}"
                        )
                        for ( o in models ) {
                            o.metadata.labels[ "env" ] = "${DEST_ENV}"
                            o.metadata.labels[ "type" ] = "pwa-app"
                            o.metadata.labels[ "app" ] = "${APPLICATION_NAME}"
                            o.metadata.labels[ "from" ] = "jenkins-pipeline"
                            o.metadata.labels[ "version" ] = "${VERSION}"
                        }
                        return models
                    }
                }
                openshift.withCluster(openshiftUrl, openshiftToken) {
                    openshift.withProject("${DEST_ENV}") {
                        openshift.apply(models)
                    }
                }

            }
            else {
                if (!OPENSHIFT_TEMPLATE_NAME?.trim()) {
                    error "OPENSHIFT_TEMPLATE_NAME is not defined, is null, or is only whitespace."
                } else {
                    echo "DEBUG: DESTENV = ${DEST_ENV}"
                    def models = openshift.withCluster(openshiftUrl, openshiftToken) {
                        openshift.withProject("drpsjambars-dev") {
                            def models =  openshift.process("drpsjambars-dev//${OPENSHIFT_TEMPLATE_NAME}",
                            "--param=APPLICATION_NAME=${APPLICATION_NAME}",
                            "--param=IMAGE_DOCKER_NAME=${REMOTE_IMAGE}",
                            "--param=IMAGE_DOCKER_TAG=${VERSION}",
                            "--param=PORT_APPLICATION_NUMBER=${env.PORT}"
                            )
                            for ( o in models ) {
                                o.metadata.labels[ "env" ] = "${DEST_ENV}"
                                o.metadata.labels[ "type" ] = "pwa-app"
                                o.metadata.labels[ "app" ] = "${APPLICATION_NAME}"
                                o.metadata.labels[ "from" ] = "jenkins-pipeline"
                                o.metadata.labels[ "version" ] = "${VERSION}"
                            }
                            return models
                        }
                    }
                    openshift.withCluster(openshiftUrl, openshiftToken) {
                        openshift.withProject("${DEST_ENV}") {
                            openshift.apply(models)
                        }
                    }
                }
            }
        }
        sh'oc logout'
    }
}
 def confirmDeploy() {
    timeout(time: 60, unit: 'SECONDS') {
        input(message: 'Okay to Deploy?', ok: 'Let\'s Do it!')
    }
 }

def deployPreprod() {
  try {
    def APPLICATION_NAME = buildDockerImage.projectName()
    def VERSION = versioning.getVersion()
    if (env.BRANCH_NAME ==~ "${env.RELEASE_BRANCHES}") {
        build job: "${env.CICD_JOB}", parameters: [[$class: 'StringParameterValue', name: 'MS_NAME', value: "$APPLICATION_NAME"], [$class: 'StringParameterValue', name: 'MS_VERSION', value: "$VERSION"]]
    }
  } catch (Exception e) {
    echo "sync is on going or job does not exist"
  }

}

def verifyArgoCD() {
    echo "Verifier qu'un repertoire ayant le nom du ms existe avec les fichiers kustomize/preprod/${env.APPLICATION_NAME_GITOPS}/kustomize.yaml & path_deploy_volume.yaml"
    sh "pwd && ls"
    sh "ls -hal kustomize/preprod/${env.APPLICATION_NAME_GITOPS}/"
}

def syncArgo() {
    echo "Step to synchronize with ArgoCD"
}

def argoCdSynchronize() {
    withCredentials([usernamePassword(credentialsId: 'argocd-creds', passwordVariable: 'password', usernameVariable: 'username')]) {
            echo "étape de synchronisation de argocd pour contourner l'impossibilité de configurer un webhooh directement"
            sh "curl -k -sSL  -N -o /tmp/argocd https://openshift-gitops-server-openshift-gitops.apps.malaw-prod.orange-sonatel.com/download/argocd-linux-amd64"
            sh "chmod +x /tmp/argocd"
            sh "/tmp/argocd login openshift-gitops-server-openshift-gitops.apps.malaw-prod.orange-sonatel.com --username ${username} --password ${password} --insecure"
            sh "/tmp/argocd app wait ${env.ARGOCD_PROJECT_NAME} --insecure --operation && /tmp/argocd app sync ${env.ARGOCD_PROJECT_NAME} --insecure && /tmp/argocd app wait ${env.ARGOCD_PROJECT_NAME} --insecure --operation"
        }
}




/// CUSTOMIZING IMAGE BUILD

def customBuildDocker() {
    def VERSION = versioning.getVersion()
    def APP_NAME = projectName()
    def ENV_CLUSTER = getEnvFromBranch()
    def PROFILE = ENV_CLUSTER['env']
    def REGISTRY_INT = "registry.tools.orange-sonatel.com"
    def IMAGE_INT = "${REGISTRY_INT}/${env.TEAM}_${APP_NAME}_${PROFILE}:${VERSION}"
    def HUB_DOCKER = "registry-1.docker.io"
    def REMOTE_IMAGE = "${HUB_DOCKER}/sonatelsn/${env.TEAM}_${APP_NAME}_${PROFILE}:${VERSION}"
    // boolean failOnVul = (env.FAIL_ON_VUL?.toBoolean() ?: false)
    // def exitCode = failOnVul ? 1 : 0

  	sh "docker build --build-arg APP_NAME=${APP_NAME} --build-arg VERSION=${VERSION} -t ${IMAGE_INT} -t ${REMOTE_IMAGE} ."
    //sh "trivy image --skip-db-update --no-progress --severity HIGH,CRITICAL --exit-code ${exitCode} ${IMAGE_INT} --server http://trivy-server.apps.malaw-prod.orange-sonatel.com"
    sh "docker push ${IMAGE_INT}"

    if(env.BRANCH_NAME ==~ "${env.RELEASE_BRANCHES}"){
        withCredentials([usernamePassword(credentialsId: 'docker-hub-creds', usernameVariable: 'DOCKER_HUB_USERNAME', passwordVariable: 'DOCKER_HUB_PASSWORD')]) {
            sh 'echo image est: ${REMOTE_IMAGE} ${APP_NAME} ${VERSION}'
            sh 'echo "$DOCKER_HUB_PASSWORD" | docker login ${HUB_DOCKER} --username $DOCKER_HUB_USERNAME --password-stdin && docker push ${REMOTE_IMAGE} && docker logout &'
            //sh 'echo "$DOCKER_HUB_PASSWORD" | docker login ${HUB_DOCKER} --username $DOCKER_HUB_USERNAME --password-stdin'
            sh 'echo ${REMOTE_IMAGE} ${APP_NAME} ${VERSION}'
          	//sh 'docker push ${REMOTE_IMAGE}'
          	//sh 'docker logout &'
        }
    }
}

def projectName() {
    def appName = ""
    if (env.TECHNOLOGY == 'Java') {
        appName = "${readMavenPom().getArtifactId()}"
    } else {
        appName = "${env.APP_NAME}"
    }
    return appName
}

def buildDockerTrivyScan() {
    def VERSION = versioning.getVersion()
    def APP_NAME = projectName()
    def REGISTRY_INT = "registry.tools.orange-sonatel.com"
    def IMAGE_INT = "${REGISTRY_INT}/${env.TEAM}_${APP_NAME}:${VERSION}"
    def HUB_DOCKER = "registry-1.docker.io"
    def REMOTE_IMAGE = "${HUB_DOCKER}/sonatelsn/${env.TEAM}_${APP_NAME}:${VERSION}"
    def exitCode = env.FAIL_ON_VULNERABILITY?.toBoolean() ? 1 : 0

    sh "docker build -t ${IMAGE_INT} -t ${REMOTE_IMAGE} ."

    sh """
        trivy image \
        --format template \
        --template "@/usr/local/share/trivy/templates/html.tpl" \
        -o trivy-image-report.html \
        --exit-code ${exitCode} \
        ${IMAGE_INT} \
        --server http://trivy-server.apps.malaw-prod.orange-sonatel.com
    """
     //--skip-db-update \
    archiveArtifacts artifacts: 'trivy-image-report.html', allowEmptyArchive: true
    sh 'chmod 755 trivy-image-report.html'
    publishHTML(target: [
        allowMissing: false,
        alwaysLinkToLastBuild: true,
        keepAll: false,
        reportDir: '',
        reportFiles: 'trivy-image-report.html',
        reportName: 'HTML Report',
        reportTitles: '',
        useWrapperFileDirectly: true
    ])
    sh "docker push ${IMAGE_INT}"

    if(env.BRANCH_NAME ==~ "${env.RELEASE_BRANCHES}"){
        withCredentials([usernamePassword(credentialsId: 'docker-hub-creds', usernameVariable: 'DOCKER_HUB_USERNAME', passwordVariable: 'DOCKER_HUB_PASSWORD')]) {
            sh 'echo "$DOCKER_HUB_PASSWORD" | docker login ${HUB_DOCKER} --username $DOCKER_HUB_USERNAME --password-stdin && docker push ${REMOTE_IMAGE} && docker logout &'
        }
    }
}
