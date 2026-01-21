"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.upload = void 0;
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const uuid_1 = require("uuid");
const uploadDir = path_1.default.join(__dirname, '../../..', process.env.UPLOAD_DIR || 'uploads');
// Ensure upload directory exists
if (!fs_1.default.existsSync(uploadDir)) {
    fs_1.default.mkdirSync(uploadDir, { recursive: true });
}
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Preserve original extension, prefix with UUID for uniqueness
        const uniqueId = (0, uuid_1.v4)();
        const ext = path_1.default.extname(file.originalname);
        const sanitizedName = path_1.default.basename(file.originalname, ext).replace(/[^a-z0-9]/gi, '_').toLowerCase();
        cb(null, `${uniqueId}-${sanitizedName}${ext}`);
    }
});
const fileFilter = (req, file, cb) => {
    // Allow all files for now, specific validation happens in converter
    cb(null, true);
};
exports.upload = (0, multer_1.default)({
    storage: storage,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE || '104857600'), // 100MB default
    },
    fileFilter: fileFilter
});
