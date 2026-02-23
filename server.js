const express = require('express');
const multer = require('multer');
const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Multer configuration
const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const allowedExtensions = ['.xls', '.xlsx', '.csv'];

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Formato não suportado. Envie .xls, .xlsx ou .csv'));
    }
  }
});

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Upload and process route
app.post('/upload', (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'Arquivo excede o tamanho máximo de 50MB' });
      }
      return res.status(400).json({ error: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo enviado' });
    }

    const inputPath = req.file.path;
    const ext = path.extname(req.file.originalname).toLowerCase();
    const outputName = 'processed-' + req.file.filename;
    const outputPath = path.join(uploadsDir, outputName);

    try {
      const workbook = xlsx.readFile(inputPath);

      workbook.SheetNames.forEach((sheetName) => {
        const sheet = workbook.Sheets[sheetName];
        const data = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: null });

        const filtered = data.filter((row) => {
          return !row.every((cell) => cell === null || cell === undefined || cell === '');
        });

        workbook.Sheets[sheetName] = xlsx.utils.aoa_to_sheet(filtered);
      });

      if (ext === '.csv') {
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const csvContent = xlsx.utils.sheet_to_csv(firstSheet);
        fs.writeFileSync(outputPath, csvContent, 'utf8');
      } else {
        const bookType = ext === '.xls' ? 'xls' : 'xlsx';
        xlsx.writeFile(workbook, outputPath, { bookType });
      }

      const downloadName = 'limpo_' + req.file.originalname;
      res.download(outputPath, downloadName, () => {
        // Cleanup temp files
        fs.unlink(inputPath, () => {});
        fs.unlink(outputPath, () => {});
      });
    } catch (e) {
      console.error('Erro ao processar arquivo:', e);
      fs.unlink(inputPath, () => {});
      res.status(500).json({ error: 'Erro ao processar o arquivo. Verifique se é uma planilha válida.' });
    }
  });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
