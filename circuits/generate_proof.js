const snarkjs = require("snarkjs");
const fs = require("fs");
const path = require("path");

async function generateProof(birthYear, birthMonth, birthDay, minAge = 18) {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;
    const currentDay = currentDate.getDate();
    
    const salt = Math.floor(Math.random() * 1000000);
    
    const input = {
        birthYear: birthYear,
        birthMonth: birthMonth,
        birthDay: birthDay,
        currentYear: currentYear,
        currentMonth: currentMonth,
        currentDay: currentDay,
        minAge: minAge,
        salt: salt
    };
    
    console.log("Generating real ZK proof with input:", input);
    
    try {
        // Use real WASM and proving key
        const wasmPath = path.join(__dirname, "build/age_verification_js/age_verification.wasm");
        const zkeyPath = path.join(__dirname, "age_verification_0001.zkey");
        
        if (!fs.existsSync(wasmPath)) {
            throw new Error(`WASM file not found at ${wasmPath}`);
        }
        if (!fs.existsSync(zkeyPath)) {
            throw new Error(`Proving key not found at ${zkeyPath}`);
        }
        
        const { proof, publicSignals } = await snarkjs.groth16.fullProve(
            input,
            wasmPath,
            zkeyPath
        );
        
        console.log("Real ZK proof generated successfully!");
        console.log("Public signals:", publicSignals);
        console.log("Is valid:", publicSignals[0]);
        console.log("Commitment:", publicSignals[1]);
        
        const proofData = {
            proof: proof,
            publicSignals: publicSignals,
            input: {
                currentYear,
                currentMonth,
                currentDay,
                minAge,
                salt
            }
        };
        
        fs.writeFileSync("proof.json", JSON.stringify(proofData, null, 2));
        console.log("Proof saved to proof.json");
        
        return proofData;
    } catch (error) {
        console.error("Error generating real ZK proof:", error);
        throw error;
    }
}

if (require.main === module) {
    const args = process.argv.slice(2);
    if (args.length < 3) {
        console.log("Usage: node generate_proof.js <birthYear> <birthMonth> <birthDay> [minAge]");
        console.log("Example: node generate_proof.js 1995 3 15 18");
        process.exit(1);
    }
    
    const birthYear = parseInt(args[0]);
    const birthMonth = parseInt(args[1]);
    const birthDay = parseInt(args[2]);
    const minAge = args[3] ? parseInt(args[3]) : 18;
    
    generateProof(birthYear, birthMonth, birthDay, minAge)
        .then(() => {
            console.log("Proof generation completed!");
        })
        .catch((error) => {
            console.error("Failed to generate proof:", error);
            process.exit(1);
        });
}

module.exports = { generateProof };