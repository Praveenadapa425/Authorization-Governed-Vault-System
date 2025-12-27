const { ethers } = require("hardhat");

async function main() {
  console.log("Starting deployment...");
  
  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", await deployer.getAddress());
  console.log("Account balance:", (await deployer.provider.getBalance(await deployer.getAddress())).toString());

  // Deploy AuthorizationManager first
  console.log("Deploying AuthorizationManager...");
  const AuthorizationManager = await ethers.getContractFactory("AuthorizationManager");
  const authorizationManager = await AuthorizationManager.deploy(await deployer.getAddress());
  await authorizationManager.waitForDeployment();
  console.log("AuthorizationManager deployed to:", await authorizationManager.getAddress());

  // Deploy SecureVault with the AuthorizationManager address
  console.log("Deploying SecureVault...");
  const SecureVault = await ethers.getContractFactory("SecureVault");
  const secureVault = await SecureVault.deploy(await authorizationManager.getAddress());
  await secureVault.waitForDeployment();
  console.log("SecureVault deployed to:", await secureVault.getAddress());

  // Log deployment information
  console.log("\n--- Deployment Complete ---");
  console.log("AuthorizationManager Address:", await authorizationManager.getAddress());
  console.log("SecureVault Address:", await secureVault.getAddress());
  console.log("Network:", await deployer.provider.getNetwork());
  
  // Write deployment info to a file for docker-compose to access
  const fs = require("fs");
  const deploymentInfo = {
    authorizationManager: await authorizationManager.getAddress(),
    secureVault: await secureVault.getAddress(),
    deployer: await deployer.getAddress(),
    authorizer: await deployer.getAddress(), // The authorizer is the deployer
    timestamp: new Date().toISOString()
  };
  
  fs.writeFileSync("./deployment.json", JSON.stringify(deploymentInfo, null, 2));
  console.log("Deployment info written to deployment.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });