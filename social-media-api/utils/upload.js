const multer = require('multer');
const { randomUUID } = require('node:crypto');
const { open, unlink } = require('node:fs/promises');

const extensions = new Map([
    ['image/png', '.png'],
    ['image/jpeg', '.jpg'],
    ['image/webp', '.webp']
]);

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, randomUUID() + extensions.get(file.mimetype))
});

function fileFilter(req, file, cb) {
    if (!extensions.has(file.mimetype)) return cb(new Error('only images are allowed'));
    cb(null, true);
}

const uploader = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }
});

function matchesImageType(type, bytes) {
    if (type === 'image/png') return bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'));
    if (type === 'image/jpeg') return bytes.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'));
    if (type === 'image/webp') return bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
    return false;
}

uploader.verifyImage = async function (request, response, next) {
    if (!request.file) return next();
    const { path, mimetype } = request.file;
    const file = await open(path, 'r');
    const header = Buffer.alloc(12);
    try { await file.read(header, 0, header.length, 0); }
    finally { await file.close(); }
    if (matchesImageType(mimetype, header)) return next();
    await unlink(path);
    return response.status(400).jsend.error({ message: 'only images are allowed' });
};

module.exports = uploader;
