// SPDX-License-Identifier: MIT

pragma solidity ^0.8.20;

contract AuthorizationManager {
    address public immutable authorizer;
    mapping(bytes32 => bool) public consumed;

    event AuthorizationConsumed(bytes32 indexed authHash);

    constructor(address _authorizer) {
        require(_authorizer != address(0), "Invalid authorizer");
        authorizer = _authorizer;
    }

    function verifyAuthorization(
        address vault,
        address recipient,
        uint256 amount,
        uint256 nonce,
        bytes calldata signature
    ) external returns (bool) {
        bytes32 authHash = keccak256(
            abi.encodePacked(
                block.chainid,
                vault,
                recipient,
                amount,
                nonce
            )
        );

        require(!consumed[authHash], "Authorization already used");

        bytes32 ethSigned = keccak256(
            abi.encodePacked(
                "\x19Ethereum Signed Message:\n32",
                authHash
            )
        );

        (bytes32 r, bytes32 s, uint8 v) = _split(signature);
        address recovered = ecrecover(ethSigned, v, r, s);

        require(recovered == authorizer, "Invalid signature");

        consumed[authHash] = true;
        emit AuthorizationConsumed(authHash);

        return true;
    }
    
    function isAuthorizationUsed(bytes32 authHash) external view returns (bool) {
        return consumed[authHash];
    }

    function _split(bytes calldata sig)
        internal
        pure
        returns (bytes32 r, bytes32 s, uint8 v)
    {
        require(sig.length == 65, "Invalid signature length");
        assembly {
            r := calldataload(sig.offset)
            s := calldataload(add(sig.offset, 32))
            v := byte(0, calldataload(add(sig.offset, 64)))
        }
    }
}