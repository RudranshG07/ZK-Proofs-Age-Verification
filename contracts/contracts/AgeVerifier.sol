// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./verifier.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract AgeVerifier is Ownable, ReentrancyGuard {
    Verifier public immutable verifier;
    
    struct VerificationRequest {
        address requester;
        uint256 timestamp;
        bool verified;
        uint256 commitment;
    }
    
    mapping(uint256 => VerificationRequest) public verifications;
    mapping(address => uint256[]) public userVerifications;
    
    uint256 public verificationCounter;
    uint256 public verificationFee = 0.001 ether;
    
    event VerificationRequested(
        uint256 indexed verificationId,
        address indexed requester,
        uint256 commitment
    );
    
    event VerificationCompleted(
        uint256 indexed verificationId,
        address indexed requester,
        bool verified,
        uint256 commitment
    );
    
    event FeeUpdated(uint256 newFee);
    
    constructor(address _verifier) {
        verifier = Verifier(_verifier);
        verificationCounter = 0;
    }
    
    function requestVerification(
        uint[2] memory _pA,
        uint[2][2] memory _pB,
        uint[2] memory _pC,
        uint[2] memory _publicSignals
    ) external payable nonReentrant returns (uint256) {
        require(msg.value >= verificationFee, "Insufficient fee");
        
        bool isValid = _publicSignals[0] == 1;
        uint256 commitment = _publicSignals[1];
        
        bool proofValid = verifier.verifyProof(_pA, _pB, _pC, _publicSignals);
        require(proofValid, "Invalid proof");
        
        uint256 verificationId = verificationCounter++;
        
        verifications[verificationId] = VerificationRequest({
            requester: msg.sender,
            timestamp: block.timestamp,
            verified: isValid,
            commitment: commitment
        });
        
        userVerifications[msg.sender].push(verificationId);
        
        emit VerificationRequested(verificationId, msg.sender, commitment);
        emit VerificationCompleted(verificationId, msg.sender, isValid, commitment);
        
        if (msg.value > verificationFee) {
            payable(msg.sender).transfer(msg.value - verificationFee);
        }
        
        return verificationId;
    }
    
    function getVerification(uint256 _verificationId) 
        external 
        view 
        returns (
            address requester,
            uint256 timestamp,
            bool verified,
            uint256 commitment
        ) 
    {
        VerificationRequest memory req = verifications[_verificationId];
        return (req.requester, req.timestamp, req.verified, req.commitment);
    }
    
    function getUserVerifications(address _user) 
        external 
        view 
        returns (uint256[] memory) 
    {
        return userVerifications[_user];
    }
    
    function isUserVerified(address _user) external view returns (bool) {
        uint256[] memory userVers = userVerifications[_user];
        for (uint i = 0; i < userVers.length; i++) {
            if (verifications[userVers[i]].verified) {
                return true;
            }
        }
        return false;
    }
    
    function setVerificationFee(uint256 _newFee) external onlyOwner {
        verificationFee = _newFee;
        emit FeeUpdated(_newFee);
    }
    
    function withdrawFees() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No fees to withdraw");
        payable(owner()).transfer(balance);
    }
    
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }
}