const express = require('express');
const cors = require('cors');
const multer = require('multer');
const Tesseract = require('tesseract.js');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests from this IP'
});
app.use(limiter);

const uploadLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: 'Too many upload requests from this IP'
});

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = './uploads';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|pdf/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only images (JPEG, JPG, PNG) and PDF files are allowed'));
        }
    }
});

const documentPatterns = {
    birthDate: [
        /(?:birth|born|dob|date of birth)[\s:]*(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})/gi,
        /(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})/g,
        /(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})/g
    ],
    documentTypes: [
        /driver.?s?\s?licen[sc]e/i,
        /passport/i,
        /id\s?card/i,
        /identification/i,
        /birth\s?certificate/i
    ]
};

function extractBirthDate(text) {
    const dates = [];
    
    for (const pattern of documentPatterns.birthDate) {
        const matches = text.matchAll(pattern);
        for (const match of matches) {
            if (match[3] && match[3].length === 4) {
                const year = parseInt(match[3]);
                const month = parseInt(match[1]);
                const day = parseInt(match[2]);
                
                if (year >= 1900 && year <= 2010 && month >= 1 && month <= 12 && day >= 1 && day <= 31) {
                    dates.push({ year, month, day, confidence: 0.9 });
                }
            }
        }
    }
    
    if (dates.length === 0) {
        const yearMatches = text.match(/\b(19|20)\d{2}\b/g);
        if (yearMatches) {
            const year = parseInt(yearMatches[0]);
            if (year >= 1900 && year <= 2010) {
                dates.push({ year, month: 1, day: 1, confidence: 0.5 });
            }
        }
    }
    
    return dates.length > 0 ? dates[0] : null;
}

function validateDocument(text) {
    const hasDocumentType = documentPatterns.documentTypes.some(pattern => 
        pattern.test(text)
    );
    
    const hasPersonalInfo = /name|address|signature/i.test(text);
    const hasOfficialMarkers = /state|department|government|official|issued/i.test(text);
    
    return {
        isValid: hasDocumentType || (hasPersonalInfo && hasOfficialMarkers),
        documentType: documentPatterns.documentTypes.find(pattern => pattern.test(text))?.source || 'unknown',
        confidence: hasDocumentType ? 0.9 : (hasPersonalInfo && hasOfficialMarkers ? 0.7 : 0.3)
    };
}

app.post('/api/upload-document', uploadLimiter, upload.single('document'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        
        console.log('Processing document:', req.file.filename);
        
        let imagePath = req.file.path;
        
        // Process image for better OCR results
        if (req.file.mimetype.startsWith('image/')) {
            const processedPath = `${req.file.path}.processed.jpg`;
            try {
                await sharp(req.file.path)
                    .jpeg({ quality: 90 })
                    .resize(1500, null, { withoutEnlargement: true })
                    .sharpen()
                    .normalize()
                    .grayscale()
                    .toFile(processedPath);
                imagePath = processedPath;
            } catch (sharpError) {
                console.log('Sharp processing failed, using original file:', sharpError.message);
                // Continue with original file if processing fails
            }
        }
        
        console.log('Starting OCR processing...');
        const { data: { text } } = await Tesseract.recognize(imagePath, 'eng', {
            logger: m => console.log(m)
        });
        
        console.log('OCR completed. Extracted text length:', text.length);
        
        const birthDate = extractBirthDate(text);
        const documentValidation = validateDocument(text);
        
        fs.unlinkSync(req.file.path);
        if (imagePath !== req.file.path) {
            try {
                fs.unlinkSync(imagePath);
            } catch (e) {}
        }
        
        const response = {
            success: true,
            extractedText: text.substring(0, 500),
            birthDate,
            documentValidation,
            filename: req.file.filename
        };
        
        console.log('Document processing completed:', {
            birthDate,
            documentValid: documentValidation.isValid
        });
        
        res.json(response);
        
    } catch (error) {
        console.error('Document processing error:', error);
        
        if (req.file) {
            try {
                fs.unlinkSync(req.file.path);
            } catch (e) {}
        }
        
        res.status(500).json({
            error: 'Failed to process document',
            details: error.message
        });
    }
});

app.post('/api/generate-proof', async (req, res) => {
    try {
        const { birthYear, birthMonth, birthDay, minAge = 18 } = req.body;
        
        if (!birthYear || !birthMonth || !birthDay) {
            return res.status(400).json({ error: 'Birth date components are required' });
        }
        
        console.log('Generating REAL ZK proof for:', { birthYear, birthMonth, birthDay, minAge });
        
        // Import the real proof generation function
        const { generateProof } = require('../circuits/generate_proof.js');
        
        try {
            const proofData = await generateProof(
                parseInt(birthYear), 
                parseInt(birthMonth), 
                parseInt(birthDay), 
                parseInt(minAge)
            );
            
            const isValid = proofData.publicSignals[0] === "1";
            const currentDate = new Date();
            const calculatedAge = currentDate.getFullYear() - parseInt(birthYear);
            
            // Ensure all large numbers are converted to strings for JSON safety
            const responseData = {
                success: true,
                proof: proofData.proof,
                publicSignals: proofData.publicSignals.map(signal => signal.toString()),
                isValid,
                calculatedAge,
                commitment: proofData.publicSignals[1].toString(),
                input: proofData.input
            };
            
            res.json(responseData);
            
        } catch (proofError) {
            console.error('ZK proof generation failed:', proofError);
            res.status(500).json({
                error: 'Failed to generate ZK proof',
                details: proofError.message
            });
        }
        
    } catch (error) {
        console.error('Proof generation error:', error);
        res.status(500).json({
            error: 'Failed to generate proof',
            details: error.message
        });
    }
});

app.post('/api/verify-proof', async (req, res) => {
    try {
        const { proof, publicSignals } = req.body;
        
        if (!proof || !publicSignals) {
            return res.status(400).json({ error: 'Proof and public signals are required' });
        }
        
        console.log('Verifying REAL ZK proof...');
        
        try {
            const snarkjs = require('snarkjs');
            const fs = require('fs');
            const path = require('path');
            
            const vKeyPath = path.join(__dirname, '../circuits/verification_key.json');
            
            if (!fs.existsSync(vKeyPath)) {
                throw new Error('Verification key not found');
            }
            
            const vKey = JSON.parse(fs.readFileSync(vKeyPath));
            
            const verified = await snarkjs.groth16.verify(
                vKey,
                publicSignals,
                proof
            );
            
            const isAgeValid = publicSignals[0] === "1";
            
            console.log('Real ZK proof verification result:', verified);
            
            const responseData = {
                success: true,
                verified,
                isAgeValid,
                commitment: publicSignals[1].toString(),
                timestamp: new Date().toISOString()
            };
            
            res.json(responseData);
            
        } catch (verifyError) {
            console.error('ZK proof verification failed:', verifyError);
            res.status(500).json({
                error: 'Failed to verify ZK proof',
                details: verifyError.message
            });
        }
        
    } catch (error) {
        console.error('Proof verification error:', error);
        res.status(500).json({
            error: 'Failed to verify proof',
            details: error.message
        });
    }
});

app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        error: 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

app.listen(PORT, () => {
    console.log(`🚀 ZK Age Verification Backend running on port ${PORT}`);
    console.log(`📋 Health check: http://localhost:${PORT}/api/health`);
    console.log(`📁 Upload endpoint: http://localhost:${PORT}/api/upload-document`);
    console.log(`🔐 Proof generation: http://localhost:${PORT}/api/generate-proof`);
    console.log(`✅ Proof verification: http://localhost:${PORT}/api/verify-proof`);
});