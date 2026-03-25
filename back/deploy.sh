#!/bin/bash

# Configuration
IMAGE_NAME="technohaos-backend"
REGISTRY="registry.digitalocean.com/your-registry" # Replace with your actual registry
TAG="latest"

echo "Deploying $IMAGE_NAME..."

# 1. Build Docker Image
echo "Building Docker image..."
docker build -t $IMAGE_NAME:$TAG .

# 2. Push to Registry (Optional - Uncomment if using a registry)
# echo "Pushing image to registry..."
# docker tag $IMAGE_NAME:$TAG $REGISTRY/$IMAGE_NAME:$TAG
# docker push $REGISTRY/$IMAGE_NAME:$TAG

# 3. Deploy (Sample SSH command - Replace with actual server details)
# echo "Deploying to server..."
# ssh user@your-server-ip "docker pull $REGISTRY/$IMAGE_NAME:$TAG && docker stop $IMAGE_NAME && docker rm $IMAGE_NAME && docker run -d --name $IMAGE_NAME -p 3000:3000 $REGISTRY/$IMAGE_NAME:$TAG"

echo "Build complete. Ready for deployment."
