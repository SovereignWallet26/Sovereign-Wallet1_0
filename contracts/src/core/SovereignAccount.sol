// SPDX-License-Identifier: MIT
pragma solidity ^0.8.23;

import "@account-abstraction/contracts/core/BaseAccount.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/MessageHashUtils.sol";

contract SovereignAccount is BaseAccount {
    using MessageHashUtils for bytes32;

    IEntryPoint private immutable _entryPoint;

    address public owner;
    address[] public guardians;
    uint256 public constant MIN_GUARDIANS = 3;
    uint256 public constant MAX_GUARDIANS = 10;

    mapping(address => bool) public installedModules;

    struct RecoveryRequest {
        address newOwner;
        uint256 timestamp;
        mapping(address => bool) approvals;
        uint256 approvalCount;
        bool executed;
    }

    mapping(uint256 => RecoveryRequest) public recoveryRequests;
    uint256 public recoveryRequestCount;

    event AccountCreated(address indexed owner, address[] guardians);
    event GuardianAdded(address indexed guardian);
    event GuardianRemoved(address indexed guardian);
    event ModuleInstalled(address indexed module);
    event ModuleUninstalled(address indexed module);
    event RecoveryRequested(uint256 indexed requestId, address indexed newOwner);
    event RecoveryApproved(uint256 indexed requestId, address indexed guardian);
    event RecoveryExecuted(uint256 indexed requestId, address indexed newOwner);
    event TransactionExecuted(address indexed target, uint256 value, bytes data);

    constructor(
        address initialOwner,
        address[] memory initialGuardians,
        IEntryPoint anEntryPoint
    ) {
        require(initialOwner != address(0), "SovereignAccount: owner cannot be zero");
        require(
            initialGuardians.length >= MIN_GUARDIANS && initialGuardians.length <= MAX_GUARDIANS,
            "SovereignAccount: invalid guardians count"
        );

        owner = initialOwner;
        _entryPoint = anEntryPoint;

        for (uint256 i = 0; i < initialGuardians.length; i++) {
            address guardian = initialGuardians[i];
            require(guardian != address(0), "SovereignAccount: guardian cannot be zero");
            require(guardian != initialOwner, "SovereignAccount: guardian cannot be owner");

            for (uint256 j = 0; j < i; j++) {
                require(guardian != initialGuardians[j], "SovereignAccount: duplicate guardian");
            }

            guardians.push(guardian);
        }

        emit AccountCreated(initialOwner, initialGuardians);
    }

    function entryPoint() public view override returns (IEntryPoint) {
        return _entryPoint;
    }

    function _validateSignature(
        UserOperation calldata userOp,
        bytes32 userOpHash
    ) internal view override returns (uint256 validationData) {
        bytes32 hash = userOpHash.toEthSignedMessageHash();
        address signer = ECDSA.recover(hash, userOp.signature);
        return signer == owner ? 0 : 1;
    }

    function execute(address dest, uint256 value, bytes calldata func) external {
        require(msg.sender == address(this) || msg.sender == owner, "SovereignAccount: not authorized");
        (bool success, ) = dest.call{value: value}(func);
        require(success, "SovereignAccount: execution failed");
        emit TransactionExecuted(dest, value, func);
    }

    function executeBatch(
        address[] calldata dests,
        uint256[] calldata values,
        bytes[] calldata funcs
    ) external {
        require(msg.sender == address(this) || msg.sender == owner, "SovereignAccount: not authorized");
        require(dests.length == values.length && values.length == funcs.length, "SovereignAccount: array length mismatch");

        for (uint256 i = 0; i < dests.length; i++) {
            (bool success, ) = dests[i].call{value: values[i]}(funcs[i]);
            require(success, "SovereignAccount: batch execution failed");
            emit TransactionExecuted(dests[i], values[i], funcs[i]);
        }
    }

    function installModule(address module) external {
        require(msg.sender == owner, "SovereignAccount: only owner");
        require(module != address(0), "SovereignAccount: module cannot be zero");
        require(!installedModules[module], "SovereignAccount: module already installed");
        installedModules[module] = true;
        emit ModuleInstalled(module);
    }

    function uninstallModule(address module) external {
        require(msg.sender == owner, "SovereignAccount: only owner");
        require(installedModules[module], "SovereignAccount: module not installed");
        installedModules[module] = false;
        emit ModuleUninstalled(module);
    }

    function addGuardian(address guardian) external {
        require(msg.sender == owner, "SovereignAccount: only owner");
        require(guardian != address(0), "SovereignAccount: guardian cannot be zero");
        require(guardian != owner, "SovereignAccount: guardian cannot be owner");
        require(guardians.length < MAX_GUARDIANS, "SovereignAccount: max guardians reached");

        for (uint256 i = 0; i < guardians.length; i++) {
            require(guardians[i] != guardian, "SovereignAccount: guardian already exists");
        }

        guardians.push(guardian);
        emit GuardianAdded(guardian);
    }

    function removeGuardian(address guardian) external {
        require(msg.sender == owner, "SovereignAccount: only owner");
        require(guardians.length > MIN_GUARDIANS, "SovereignAccount: min guardians required");

        for (uint256 i = 0; i < guardians.length; i++) {
            if (guardians[i] == guardian) {
                guardians[i] = guardians[guardians.length - 1];
                guardians.pop();
                emit GuardianRemoved(guardian);
                return;
            }
        }

        revert("SovereignAccount: guardian not found");
    }

    function requestRecovery(address newOwner) external {
        require(isGuardian(msg.sender), "SovereignAccount: only guardians");
        require(newOwner != address(0), "SovereignAccount: new owner cannot be zero");
        require(newOwner != owner, "SovereignAccount: new owner cannot be current owner");

        uint256 requestId = recoveryRequestCount++;
        RecoveryRequest storage request = recoveryRequests[requestId];
        request.newOwner = newOwner;
        request.timestamp = block.timestamp;
        emit RecoveryRequested(requestId, newOwner);
    }

    function approveRecovery(uint256 requestId) external {
        require(isGuardian(msg.sender), "SovereignAccount: only guardians");
        RecoveryRequest storage request = recoveryRequests[requestId];
        require(request.newOwner != address(0), "SovereignAccount: invalid request");
        require(!request.executed, "SovereignAccount: already executed");
        require(!request.approvals[msg.sender], "SovereignAccount: already approved");

        request.approvals[msg.sender] = true;
        request.approvalCount++;
        emit RecoveryApproved(requestId, msg.sender);

        if (request.approvalCount >= MIN_GUARDIANS) {
            _executeRecovery(requestId);
        }
    }

    function _executeRecovery(uint256 requestId) internal {
        RecoveryRequest storage request = recoveryRequests[requestId];
        require(!request.executed, "SovereignAccount: already executed");
        require(request.approvalCount >= MIN_GUARDIANS, "SovereignAccount: insufficient approvals");
        owner = request.newOwner;
        request.executed = true;
        emit RecoveryExecuted(requestId, request.newOwner);
    }

    function isGuardian(address addr) public view returns (bool) {
        for (uint256 i = 0; i < guardians.length; i++) {
            if (guardians[i] == addr) {
                return true;
            }
        }
        return false;
    }

    function getGuardians() external view returns (address[] memory) {
        return guardians;
    }

    function getRecoveryRequest(uint256 requestId)
        external
        view
        returns (address newOwner, uint256 timestamp, uint256 approvalCount, bool executed)
    {
        RecoveryRequest storage request = recoveryRequests[requestId];
        return (request.newOwner, request.timestamp, request.approvalCount, request.executed);
    }

    function hasGuardianApproved(uint256 requestId, address guardian) external view returns (bool) {
        return recoveryRequests[requestId].approvals[guardian];
    }

    receive() external payable {}

    function withdraw(uint256 amount) external {
        require(msg.sender == owner, "SovereignAccount: only owner");
        require(address(this).balance >= amount, "SovereignAccount: insufficient balance");
        payable(owner).transfer(amount);
    }
}
