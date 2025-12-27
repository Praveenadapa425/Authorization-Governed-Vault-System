#!/bin/sh

# Start the Hardhat node in the background
npx hardhat node > /tmp/hardhat.log 2>&1 &

# Wait for the node to be ready
echo "Waiting for Hardhat node to start..."
while ! nc -z localhost 8545; do
  sleep 1
done

echo "Hardhat node is ready. Starting deployment..."

# Deploy the contracts
npx hardhat run scripts/deploy.js --network localhost

# Keep the container running
tail -f /tmp/hardhat.log