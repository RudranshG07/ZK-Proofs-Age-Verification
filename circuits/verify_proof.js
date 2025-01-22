const snarkjs = require("snarkjs");
const fs = require("fs");
const path = require("path");

async function verifyProof(proofFile = "proof.json") {
    try {
        if (!fs.existsSync(proofFile)) {
            throw new Error(`Proof file ${proofFile} not found`);
        }
        
        const vKeyPath = path.join(__dirname, "verification_key.json");
        if (!fs.existsSync(vKeyPath)) {
            throw new Error("Verification key not found. Run setup first.");
        }
        
        const proofData = JSON.parse(fs.readFileSync(proofFile));
        const vKey = JSON.parse(fs.readFileSync(vKeyPath));
        
        console.log("Verifying real ZK proof...");
        console.log("Public signals:", proofData.publicSignals);
        
        const verified = await snarkjs.groth16.verify(
            vKey,
            proofData.publicSignals,
            proofData.proof
        );
        
        if (verified) {
            console.log("✓ Real ZK proof verified successfully!");
            console.log("Age verification result:", proofData.publicSignals[0] === "1" ? "VALID" : "INVALID");
            console.log("Commitment hash:", proofData.publicSignals[1]);
        } else {
            console.log("✗ Real ZK proof verification failed!");
        }
        
        return verified;
    } catch (error) {
        console.error("Error verifying real ZK proof:", error);
        throw error;
    }
}

if (require.main === module) {
    const args = process.argv.slice(2);
    const proofFile = args[0] || "proof.json";
    
    verifyProof(proofFile)
        .then((verified) => {
            process.exit(verified ? 0 : 1);
        })
        .catch((error) => {
            console.error("Failed to verify proof:", error);
            process.exit(1);
        });
}

module.exports = { verifyProof };