#!/bin/sh

export MOBILE_JAMBARS_URL=${MOBILE_JAMBARS_URL}

envsubst '${ENV_API_GATEWAY} ${PING_GATEWAY} \$MOBILE_JAMBARS_URL' < /etc/nginx/conf.d/default.conf 

exec nginx -g 'daemon off;'