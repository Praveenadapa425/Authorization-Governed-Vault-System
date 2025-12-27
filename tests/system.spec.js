const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Authorization-Governed Vault System", function () {
  let authorizationManager;
  let secureVault;
  let owner;
  let user1;
  let user2;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    // Deploy AuthorizationManager
    const AuthorizationManager = await ethers.getContractFactory("AuthorizationManager");
    authorizationManager = await AuthorizationManager.deploy(owner.address);
    await authorizationManager.waitForDeployment();

    // Deploy SecureVault with AuthorizationManager
    const SecureVault = await ethers.getContractFactory("SecureVault");
    secureVault = await SecureVault.deploy(await authorizationManager.getAddress());
    await secureVault.waitForDeployment();
  });

  describe("allows withdrawal with valid authorization", function () {
    it("Should allow withdrawal with valid authorization", async function () {
      // Fund the vault first
      const vaultFunding = ethers.parseEther("5.0");
      await owner.sendTransaction({
        to: await secureVault.getAddress(),
        value: vaultFunding
      });

      // Prepare authorization parameters
      const withdrawalAmount = ethers.parseEther("1.0");
      const recipient = user1.address;
      const nonce = 1;
      
      // Create a proper signature by the authorizer (owner)
      const chainId = await ethers.provider.getNetwork().then(net => net.chainId);
      const vaultAddress = await secureVault.getAddress();
      
      // Create the message hash that would be signed
      const messageHash = ethers.solidityPackedKeccak256(
        ["uint256", "address", "address", "uint256", "uint256"],
        [chainId, vaultAddress, recipient, withdrawalAmount, nonce]
      );
      
      // Sign the message hash with the authorizer's private key
      const signature = await owner.signMessage(ethers.getBytes(messageHash));
      
      // Perform withdrawal
      await expect(
        secureVault.withdraw(
          recipient,
          withdrawalAmount,
          nonce,
          signature
        )
      ).to.changeEtherBalance(user1, withdrawalAmount);
      
      // Check that the vault balance decreased
      expect(await ethers.provider.getBalance(await secureVault.getAddress())).to.equal(vaultFunding - withdrawalAmount);
    });
  });

  describe("rejects reused authorization (replay protection)", function () {
    it("Should reject reused authorization (replay protection)", async function () {
      // Fund the vault first
      const vaultFunding = ethers.parseEther("5.0");
      await owner.sendTransaction({
        to: await secureVault.getAddress(),
        value: vaultFunding
      });

      // Prepare authorization parameters
      const withdrawalAmount = ethers.parseEther("1.0");
      const recipient = user1.address;
      const nonce = 1;
      
      // Create a proper signature by the authorizer (owner)
      const chainId = await ethers.provider.getNetwork().then(net => net.chainId);
      const vaultAddress = await secureVault.getAddress();
      
      // Create the message hash that would be signed
      const messageHash = ethers.solidityPackedKeccak256(
        ["uint256", "address", "address", "uint256", "uint256"],
        [chainId, vaultAddress, recipient, withdrawalAmount, nonce]
      );
      
      // Sign the message hash with the authorizer's private key
      const signature = await owner.signMessage(ethers.getBytes(messageHash));

      // First withdrawal should succeed
      await expect(
        secureVault.withdraw(
          recipient,
          withdrawalAmount,
          nonce,
          signature
        )
      ).to.changeEtherBalance(user1, withdrawalAmount);

      // Second withdrawal with same nonce should fail
      await expect(
        secureVault.withdraw(
          recipient,
          withdrawalAmount,
          nonce, // Same nonce
          signature
        )
      ).to.be.revertedWith("Authorization already used");
    });
  });
});