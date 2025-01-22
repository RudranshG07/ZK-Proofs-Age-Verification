const hre = require("hardhat");

async function main() {
    console.log("Deploying ZK Age Verification contracts...");
    
    const [deployer] = await hre.ethers.getSigners();
    console.log("Deploying contracts with account:", deployer.address);
    console.log("Account balance:", (await deployer.getBalance()).toString());
    
    const Verifier = await hre.ethers.getContractFactory("Verifier");
    console.log("Deploying Verifier contract...");
    const verifier = await Verifier.deploy();
    await verifier.deployed();
    console.log("Verifier deployed to:", verifier.address);
    
    const AgeVerifier = await hre.ethers.getContractFactory("AgeVerifier");
    console.log("Deploying AgeVerifier contract...");
    const ageVerifier = await AgeVerifier.deploy(verifier.address);
    await ageVerifier.deployed();
    console.log("AgeVerifier deployed to:", ageVerifier.address);
    
    console.log("\n=== Deployment Summary ===");
    console.log("Verifier:", verifier.address);
    console.log("AgeVerifier:", ageVerifier.address);
    console.log("Network:", hre.network.name);
    
    const deploymentInfo = {
        network: hre.network.name,
        verifier: verifier.address,
        ageVerifier: ageVerifier.address,
        deployer: deployer.address,
        timestamp: new Date().toISOString()
    };
    
    const fs = require('fs');
    fs.writeFileSync(
        'deployment.json', 
        JSON.stringify(deploymentInfo, null, 2)
    );
    console.log("Deployment info saved to deployment.json");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });