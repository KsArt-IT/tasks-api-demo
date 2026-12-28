# deploy.sh
set -eu
export IMAGE_TAG="$1"
docker compose -f compose.prod.yaml pull --policy missing api
docker compose -f compose.prod.yaml run --rm migrate
docker compose -f compose.prod.yaml up -d --wait
echo "$IMAGE_TAG" >> releases.log
