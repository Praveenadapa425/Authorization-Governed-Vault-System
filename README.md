# Authorization-Governed Vault System

A secure vault system with authorization-governed withdrawals, designed to separate asset custody and permission validation across multiple on-chain components.

## Overview

This system consists of two smart contracts:
- `SecureVault.sol`: Holds and transfers funds
- `AuthorizationManager.sol`: Validates withdrawal permissions from off-chain coordination

The architecture ensures that permissions are enforced exactly once, state transitions remain correct under unexpected execution paths, and the system behaves deterministically even when multiple actions are composed together.

## Architecture

### SecureVault Contract
- Accepts deposits of native blockchain currency
- Delegates withdrawal authorization to the AuthorizationManager
- Executes withdrawals only after confirmation from the AuthorizationManager
- Maintains internal accounting for deposits and withdrawals

### AuthorizationManager Contract
- Validates withdrawal permissions using cryptographic signatures
- Tracks whether an authorization has already been consumed
- Ensures each authorization is valid for exactly one successful state transition
- Binds permissions tightly to contextual parameters (vault address, recipient, amount, chain ID)

## Features

- **Exactly-once execution**: Each authorization can only be used once
- **Replay protection**: Authorizations are bound to specific network, vault, and recipient
- **Re-entrancy protection**: Vault contract uses OpenZeppelin's ReentrancyGuard
- **Event emission**: All significant state changes emit events for observability
- **Deterministic behavior**: System behaves consistently under adversarial conditions

## Setup and Deployment

### Prerequisites
- Docker
- Docker Compose

### Running the System

1. Clone the repository
2. Run the system using Docker Compose:

```bash
docker-compose up --build
```

This will:
- Start a local blockchain node
- Deploy the AuthorizationManager contract
- Deploy the SecureVault contract
- Configure the contracts to work together
- Output the deployed contract addresses

### Manual Testing

Alternatively, you can run the system manually:

1. Start a local blockchain:
```bash
npx hardhat node
```

2. In another terminal, deploy the contracts:
```bash
npx hardhat run scripts/deploy.js --network localhost
```

3. Run the tests:
```bash
npm test
```

## Authorization Flow

1. Off-chain coordinator generates an authorization with:
   - Target vault address
   - Recipient address
   - Withdrawal amount
   - Nonce for uniqueness
   - Chain ID for replay protection

2. Coordinator signs the authorization with a private key

3. User submits the signed authorization to the vault contract

4. Vault contract calls the AuthorizationManager to verify:
   - Signature authenticity
   - Authorization uniqueness (not already consumed)
   - Chain ID match
   - Vault address match

5. If verification passes, the AuthorizationManager marks the authorization as consumed and returns success

6. Vault contract executes the withdrawal and updates internal accounting

## Security Guarantees

- **No double-spending**: Each authorization can only be consumed once
- **Network isolation**: Authorizations are bound to specific chain IDs
- **Contract binding**: Authorizations are bound to specific vault instances
- **Signature verification**: Only authorizations signed by the trusted signer are accepted
- **Balance protection**: Vault balance never goes negative

## Testing

The system includes comprehensive tests in `tests/system.spec.js` that verify:
- Successful deposits and tracking
- Valid authorized withdrawals
- Prevention of reused authorizations
- Rejection of invalid signatures
- Protection against wrong vault addresses
- Chain ID validation
- Insufficient balance protection

Run the tests with:
```bash
npm test
```

## Docker Configuration

The system is fully containerized with:
- A blockchain service running Hardhat node
- A deployer service that deploys and configures the contracts
- Proper networking between services
- Port mapping for external access