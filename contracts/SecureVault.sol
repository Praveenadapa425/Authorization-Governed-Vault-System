// SPDX-License-Identifier: MIT

pragma solidity ^0.8.20;

interface IAuthorizationManager {
    function verifyAuthorization(
        address vault,
        address recipient,
        uint256 amount,
        uint256 nonce,
        bytes calldata signature
    ) external returns (bool);
}

contract SecureVault {
    IAuthorizationManager public immutable authManager;
    
    // Track total balance to ensure it never goes negative
    uint256 private _totalBalance;

    event Deposit(address indexed from, uint256 amount);
    event Withdrawal(address indexed to, uint256 amount);

    constructor(address _authManager) {
        require(_authManager != address(0), "Invalid auth manager");
        authManager = IAuthorizationManager(_authManager);
    }

    receive() external payable {
        _totalBalance += msg.value;
        emit Deposit(msg.sender, msg.value);
    }

    function withdraw(
        address recipient,
        uint256 amount,
        uint256 nonce,
        bytes calldata signature
    ) external {
        require(amount > 0, "Amount must be greater than 0");
        require(_totalBalance >= amount, "Insufficient vault balance");

        bool ok = authManager.verifyAuthorization(
            address(this),
            recipient,
            amount,
            nonce,
            signature
        );
        require(ok, "Authorization failed");

        // Update state before transfer to prevent re-entrancy
        _totalBalance -= amount;

        (bool sent, ) = recipient.call{value: amount}("");
        require(sent, "Transfer failed");

        emit Withdrawal(recipient, amount);
    }
    
    // Getter functions for observability
    function getTotalBalance() external view returns (uint256) {
        return _totalBalance;
    }
    
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }
}