#!/bin/sh

# Exit on any error
set -e

echo "Starting local blockchain node..."
npx hardhat node &
HARDHAT_PID=$!

# Wait a bit for the node to start
sleep 5

echo "Deploying contracts..."
npx hardhat run scripts/deploy.js --network localhost

echo "Deployment completed!"

# Keep the container running
wait $HARDHAT_PID