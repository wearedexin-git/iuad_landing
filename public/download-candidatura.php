<?php
/**
 * Download protetto degli allegati candidatura.
 * Accesso solo con token opaco + id file; cartella uploads/ non è raggiungibile direttamente.
 */
declare(strict_types=1);

const IUAD_DOWNLOAD_UPLOADS = __DIR__ . DIRECTORY_SEPARATOR . 'uploads';

function iuad_download_fail(int $code, string $message): void {
  http_response_code($code);
  header('Content-Type: text/plain; charset=UTF-8');
  header('X-Content-Type-Options: nosniff');
  echo $message;
  exit;
}

$token = isset($_GET['t']) ? trim((string) $_GET['t']) : '';
$fileId = isset($_GET['f']) ? trim((string) $_GET['f']) : '';

if ($token === '' || !preg_match('/^[a-f0-9]{64}$/', $token)) {
  iuad_download_fail(400, 'Token non valido.');
}
if ($fileId === '' || !preg_match('/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,120}$/', $fileId)) {
  iuad_download_fail(400, 'File non valido.');
}

$batchDir = IUAD_DOWNLOAD_UPLOADS . DIRECTORY_SEPARATOR . $token;
$metaPath = $batchDir . DIRECTORY_SEPARATOR . 'meta.json';
$filesDir = $batchDir . DIRECTORY_SEPARATOR . 'files';

if (!is_file($metaPath) || !is_dir($filesDir)) {
  iuad_download_fail(404, 'Candidatura non trovata o scaduta.');
}

$metaRaw = file_get_contents($metaPath);
$meta = is_string($metaRaw) ? json_decode($metaRaw, true) : null;
if (!is_array($meta) || empty($meta['files']) || !is_array($meta['files'])) {
  iuad_download_fail(500, 'Metadati non validi.');
}

$expiresAt = (int) ($meta['expires_at'] ?? 0);
if ($expiresAt > 0 && time() > $expiresAt) {
  iuad_download_fail(410, 'Link scaduto.');
}

$fileMeta = null;
foreach ($meta['files'] as $row) {
  if (!is_array($row)) continue;
  if ((string) ($row['id'] ?? '') === $fileId) {
    $fileMeta = $row;
    break;
  }
}
if ($fileMeta === null) {
  iuad_download_fail(404, 'File non trovato.');
}

$storedName = (string) ($fileMeta['stored'] ?? '');
if ($storedName === '' || strpos($storedName, '..') !== false || strpos($storedName, '/') !== false || strpos($storedName, '\\') !== false) {
  iuad_download_fail(400, 'Nome file non valido.');
}

$fullPath = $filesDir . DIRECTORY_SEPARATOR . $storedName;
$realFile = realpath($fullPath);
$realFilesDir = realpath($filesDir);
if ($realFile === false || $realFilesDir === false || strpos($realFile, $realFilesDir . DIRECTORY_SEPARATOR) !== 0) {
  iuad_download_fail(404, 'File non disponibile.');
}
if (!is_file($realFile) || !is_readable($realFile)) {
  iuad_download_fail(404, 'File non disponibile.');
}

$originalName = (string) ($fileMeta['original'] ?? $storedName);
$originalName = str_replace(["\r", "\n", '"'], '', $originalName);
if ($originalName === '') $originalName = $storedName;

// Forza download: non eseguire / non inline
$mime = 'application/octet-stream';
$size = filesize($realFile);
if ($size === false) {
  iuad_download_fail(500, 'Impossibile leggere il file.');
}

header('Content-Type: ' . $mime);
header('X-Content-Type-Options: nosniff');
header('Content-Disposition: attachment; filename="' . $originalName . '"; filename*=UTF-8\'\'' . rawurlencode($originalName));
header('Content-Length: ' . (string) $size);
header('Cache-Control: no-store, no-cache, must-revalidate');
header('Pragma: no-cache');

$fp = fopen($realFile, 'rb');
if ($fp === false) {
  iuad_download_fail(500, 'Impossibile aprire il file.');
}
fpassthru($fp);
fclose($fp);
exit;
