# Authorization-Governed Vault System

## Overview

This project implements a secure vault system where fund movement is permitted only after an explicit authorization flow is validated on-chain. The system consists of two smart contracts:

1. **SecureVault**: Holds and transfers funds
2. **AuthorizationManager**: Validates withdrawal permissions

The architecture intentionally separates asset custody from permission validation to reduce risk and improve security.

## Architecture

### SecureVault Contract
- Accepts deposits of native blockchain currency
- Executes withdrawals only after authorization confirmation
- Maintains internal accounting to ensure vault balance never becomes negative
- Relies exclusively on AuthorizationManager for permission validation

### AuthorizationManager Contract
- Validates withdrawal permissions originating from off-chain coordination
- Tracks authorization usage to prevent replay attacks
- Provides a verification interface for the vault contract
- Implements exactly-once semantics for authorizations

## Authorization Design

Each authorization must be bound to:
- A specific vault instance
- A specific blockchain network
- A specific recipient
- A specific withdrawal amount
- A unique authorization identifier

The system enforces replay protection by maintaining a mapping of consumed authorizations and marking each authorization as used after successful validation.

## Security Guarantees

- Each authorization is valid for exactly one successful state transition
- State updates occur before value transfers to prevent re-entrancy attacks
- The vault contract does not perform cryptographic signature verification itself
- Unauthorized callers cannot influence privileged state transitions
- Initialization logic cannot be executed more than once

## Usage

### Running with Docker

```bash
docker-compose up --build
```

This will:
1. Start a local blockchain node
2. Deploy the AuthorizationManager contract
3. Deploy the SecureVault contract
4. Output deployed contract addresses

### Running Locally

1. Install dependencies:
```bash
npm install
```

2. Start a local node:
```bash
npx hardhat node
```

3. In another terminal, deploy the contracts:
```bash
npx hardhat run scripts/deploy.js --network localhost
```

### Testing

Run the test suite:
```bash
npm test
```

## Events

The system emits events for observability:
- `Deposit`: Emitted when funds are deposited
- `Withdrawal`: Emitted when funds are withdrawn
- `AuthorizationVerified`: Emitted when an authorization is successfully validated
- `AuthorizationFailed`: Emitted when an authorization validation fails
- `AuthorizationConsumed`: Emitted when an authorization is marked as used

## Known Limitations

- The current implementation uses a simplified signature verification mechanism. In a production environment, proper cryptographic signature verification would be implemented.
- The system assumes a trusted off-chain coordinator generates valid authorizations.

## Design Rationale

The separation of concerns between the vault and authorization manager contracts ensures that:
1. The vault contract remains focused on fund custody and transfer
2. Authorization logic can be updated independently if needed
3. The attack surface is reduced by specializing each contract's responsibilities

The replay protection mechanism ensures that each authorization can only be used once, preventing double-spending attacks where an authorization could be reused multiple times.
