<?php
ob_start();
header('Content-Type: application/json; charset=UTF-8');

// CORS – solo sviluppo locale
$allowedOrigins = ['http://localhost:5173', 'http://localhost:3000'];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowedOrigins, true)) {
  header("Access-Control-Allow-Origin: $origin");
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(200);
  exit();
}

$GLOBALS['iuad_handled_fail'] = false;

function landingDebugLogPaths(): array {
  // Preferenza: /landing/debug-landing.txt ; fallback nella cartella della landing
  return [
    dirname(__DIR__) . DIRECTORY_SEPARATOR . 'debug-landing.txt',
    __DIR__ . DIRECTORY_SEPARATOR . 'debug-landing.txt',
  ];
}

function landingDebugLog(int $code, string $message, array $extra = []): void {
  $landingSlug = basename(__DIR__);
  $requestUri = (string) ($_SERVER['REQUEST_URI'] ?? '');
  $scriptName = (string) ($_SERVER['SCRIPT_NAME'] ?? '');
  $contentLength = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);

  $filesSummary = [];
  foreach ($_FILES as $key => $f) {
    if (!is_array($f)) continue;
    $filesSummary[$key] = [
      'name' => (string) ($f['name'] ?? ''),
      'size' => (int) ($f['size'] ?? 0),
      'error' => (int) ($f['error'] ?? -1),
    ];
  }

  $safeExtra = $extra;
  if (isset($safeExtra['recaptcha']) && is_array($safeExtra['recaptcha'])) {
    unset($safeExtra['recaptcha']['google']);
  }

  $entry = [
    'datetime' => date('Y-m-d H:i:s'),
    'landing' => $landingSlug,
    'path' => $requestUri !== '' ? $requestUri : $scriptName,
    'script' => basename(__FILE__),
    'http_code' => $code,
    'message' => $message,
    'ip' => (string) ($_SERVER['REMOTE_ADDR'] ?? ''),
    'content_length_bytes' => $contentLength,
    'memory_usage_bytes' => memory_get_usage(true),
    'memory_peak_bytes' => memory_get_peak_usage(true),
    'post_keys' => array_keys($_POST),
    'post_preview' => [
      'email' => (string) ($_POST['email'] ?? ''),
      'sede' => (string) ($_POST['sede'] ?? ''),
      'video_link' => (string) ($_POST['video_link'] ?? ''),
      'privacy' => (string) ($_POST['privacy'] ?? ''),
    ],
    'files' => $filesSummary,
    'php' => [
      'post_max_size' => (string) ini_get('post_max_size'),
      'upload_max_filesize' => (string) ini_get('upload_max_filesize'),
      'memory_limit' => (string) ini_get('memory_limit'),
    ],
    'extra' => $safeExtra,
  ];

  $flags = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT;
  if (defined('JSON_INVALID_UTF8_SUBSTITUTE')) {
    $flags |= JSON_INVALID_UTF8_SUBSTITUTE;
  }

  $line = "====\n" . json_encode($entry, $flags) . "\n";
  $written = false;
  foreach (landingDebugLogPaths() as $logFile) {
    if (!is_dir(dirname($logFile))) continue;
    if (@file_put_contents($logFile, $line, FILE_APPEND | LOCK_EX) !== false) {
      $written = true;
      break;
    }
  }
  if (!$written) {
    error_log('[IUAD candidatura] debug-landing.txt non scrivibile: ' . $message);
  }
}

function fail(int $code, string $message, array $extra = []) {
  $GLOBALS['iuad_handled_fail'] = true;
  landingDebugLog($code, $message, $extra);
  while (ob_get_level() > 0) {
    ob_end_clean();
  }
  http_response_code($code);
  header('Content-Type: application/json; charset=UTF-8');
  echo json_encode(array_merge(['success' => false, 'message' => $message], $extra));
  exit();
}

register_shutdown_function(static function () {
  if (!empty($GLOBALS['iuad_handled_fail'])) return;
  $err = error_get_last();
  if (!$err || !is_array($err)) return;
  $fatalTypes = [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR, E_USER_ERROR];
  if (!in_array((int) ($err['type'] ?? 0), $fatalTypes, true)) return;
  landingDebugLog(500, 'PHP fatal: ' . (string) ($err['message'] ?? 'unknown'), [
    'fatal' => [
      'type' => (int) ($err['type'] ?? 0),
      'file' => (string) ($err['file'] ?? ''),
      'line' => (int) ($err['line'] ?? 0),
    ],
  ]);
});

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  fail(405, 'Metodo non consentito.');
}

function parseIniSizeToBytes(string $v): int {
  $v = trim($v);
  if ($v === '') return 0;
  $last = strtolower(substr($v, -1));
  $num = (int) preg_replace('/[^0-9]/', '', $v);
  switch ($last) {
    case 'g': return $num * 1024 * 1024 * 1024;
    case 'm': return $num * 1024 * 1024;
    case 'k': return $num * 1024;
    default:  return (int) $v;
  }
}

function recaptchaV3Verify(string $token, ?string $remoteIp = null): array {
  if ($token === '') return ['ok' => false, 'reason' => 'missing_token'];
  if (!defined('IUAD_RECAPTCHA_V3_SECRET_KEY') || IUAD_RECAPTCHA_V3_SECRET_KEY === '') {
    return ['ok' => false, 'reason' => 'missing_secret'];
  }

  $secret = (string) IUAD_RECAPTCHA_V3_SECRET_KEY;
  $actionExpected = defined('IUAD_RECAPTCHA_V3_ACTION') ? (string) IUAD_RECAPTCHA_V3_ACTION : 'candidatura';
  $minScore = defined('IUAD_RECAPTCHA_V3_MIN_SCORE') ? (float) IUAD_RECAPTCHA_V3_MIN_SCORE : 0.5;

  $postFields = [
    'secret' => $secret,
    'response' => $token,
  ];
  if ($remoteIp) $postFields['remoteip'] = $remoteIp;

  $ch = curl_init('https://www.google.com/recaptcha/api/siteverify');
  curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => http_build_query($postFields),
    CURLOPT_TIMEOUT => 10,
  ]);

  $resp = curl_exec($ch);
  $err = curl_error($ch);
  $http = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);

  if ($resp === false || $err !== '') {
    return ['ok' => false, 'reason' => 'curl_error', 'curl_error' => $err, 'http_code' => $http];
  }

  $json = json_decode((string) $resp, true);
  if (!is_array($json)) {
    return ['ok' => false, 'reason' => 'invalid_json', 'http_code' => $http];
  }

  $success = (bool) ($json['success'] ?? false);
  $score = (float) ($json['score'] ?? 0);
  $action = (string) ($json['action'] ?? '');

  if (!$success) return ['ok' => false, 'reason' => 'google_fail', 'google' => $json];
  if ($action !== '' && $action !== $actionExpected) return ['ok' => false, 'reason' => 'action_mismatch', 'google' => $json];
  if ($score < $minScore) return ['ok' => false, 'reason' => 'low_score', 'google' => $json, 'min_score' => $minScore];

  return ['ok' => true, 'google' => $json];
}

// Se PHP non riesce a parsare il body (es. post_max_size troppo basso),
// $_POST e $_FILES risultano vuoti: evitiamo messaggi fuorvianti tipo "manca nome".
if (empty($_POST) && empty($_FILES)) {
  $contentLength = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
  $postMax = parseIniSizeToBytes((string) ini_get('post_max_size'));
  $uploadMax = parseIniSizeToBytes((string) ini_get('upload_max_filesize'));
  $memoryLimit = (string) ini_get('memory_limit');

  $hint = 'Nessun dato ricevuto dal server. ';
  if ($postMax > 0 && $contentLength > $postMax) {
    $hint .= "Probabile superamento di post_max_size (" . ini_get('post_max_size') . ").";
  } elseif ($uploadMax > 0 && $contentLength > $uploadMax) {
    $hint .= "Probabile superamento di upload_max_filesize (" . ini_get('upload_max_filesize') . ").";
  } else {
    $hint .= 'Verifica che il server accetti richieste multipart/form-data e che i limiti di upload siano sufficienti.';
  }

  fail(413, $hint, [
    'debug' => [
      'content_length_bytes' => $contentLength,
      'post_max_size' => (string) ini_get('post_max_size'),
      'upload_max_filesize' => (string) ini_get('upload_max_filesize'),
      'memory_limit' => $memoryLimit,
    ],
  ]);
}

// ── Config email ─────────────────────────────────────────────────────────────
$to = 'ufficioculturale@accademiamoda.it';
$from = 'no-reply@accademiamoda.it';
$fromName = 'IUAD Accademia della Moda';
$subject = 'Nuova candidatura – Master in Content Creation, Storytelling e Produzione Digitale';

// ── Validazione campi ────────────────────────────────────────────────────────
$fields = [
  'nome' => trim($_POST['nome'] ?? ''),
  'cognome' => trim($_POST['cognome'] ?? ''),
  'email' => trim($_POST['email'] ?? ''),
  'telefono' => trim($_POST['telefono'] ?? ''),
  'sede' => trim($_POST['sede'] ?? ''),
  'video_link' => trim($_POST['video_link'] ?? ''),
  'privacy' => trim($_POST['privacy'] ?? ''),
];

$required = ['nome', 'cognome', 'email', 'telefono', 'sede', 'privacy'];
foreach ($required as $k) {
  if ($fields[$k] === '') fail(422, "Campo obbligatorio mancante: $k");
}
if (!filter_var($fields['email'], FILTER_VALIDATE_EMAIL)) {
  fail(422, 'Email non valida.');
}
if (!in_array($fields['sede'], ['Napoli', 'Milano'], true)) {
  fail(422, 'Sede non valida.');
}
if ($fields['privacy'] !== 'true' && $fields['privacy'] !== '1' && strtolower($fields['privacy']) !== 'on') {
  fail(422, 'Devi accettare la privacy.');
}

// ── reCAPTCHA v3 server-side (config locale) ────────────────────────────────
$recaptchaConfigPath = __DIR__ . '/recaptcha-config.local.php';
if (is_file($recaptchaConfigPath)) {
  require_once $recaptchaConfigPath;
}

if (defined('IUAD_RECAPTCHA_V3_SECRET_KEY') && IUAD_RECAPTCHA_V3_SECRET_KEY !== '') {
  $token = trim((string) ($_POST['g-recaptcha-response'] ?? ''));
  $remoteIp = $_SERVER['REMOTE_ADDR'] ?? null;
  $verify = recaptchaV3Verify($token, is_string($remoteIp) ? $remoteIp : null);
  if (empty($verify['ok'])) {
    fail(403, 'Verifica reCAPTCHA fallita.', [
      'recaptcha' => $verify,
    ]);
  }
}

// ── Validazione file ─────────────────────────────────────────────────────────
// CV, autocertificazione, liberatoria: obbligatori; documento idea e portfolio zip: opzionali
$fileKeys = [
  'cv' => true,
  'autocertificazione' => true,
  'liberatoria' => true,
  'documento_idea' => false,
  'portfolio_zip' => false,
];

// Allowlist estensioni per tipo campo (mitiga upload eseguibili / double-ext pericolose)
$allowedExtByKey = [
  'cv' => ['pdf', 'doc', 'docx'],
  'autocertificazione' => ['pdf', 'doc', 'docx'],
  'liberatoria' => ['pdf', 'doc', 'docx'],
  'documento_idea' => ['pdf', 'doc', 'docx', 'ppt', 'pptx'],
  'portfolio_zip' => ['zip'],
];

// Limite allineato al frontend: 30MB (richiede post_max_size / upload_max_filesize adeguati sul server, es. >= 32M)
$maxBytes = 30 * 1024 * 1024;

function iuadSanitizeUploadBaseName(string $name): string {
  $name = basename(str_replace(["\0", "\r", "\n"], '', $name));
  $name = preg_replace('/[^a-zA-Z0-9._\\-]+/', '_', $name) ?? 'file';
  $name = trim($name, '._-');
  if ($name === '' || $name === '.' || $name === '..') $name = 'file';
  // Evita nomi che iniziano con punto (file nascosti)
  $name = ltrim($name, '.');
  if ($name === '') $name = 'file';
  return substr($name, 0, 180);
}

function iuadUploadExtension(string $name): string {
  $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));
  return preg_match('/^[a-z0-9]{1,10}$/', $ext) ? $ext : '';
}

$attachments = [];
$hasDocumentoIdea = false;

foreach ($fileKeys as $key => $isRequired) {
  if (!isset($_FILES[$key]) || $_FILES[$key]['error'] === UPLOAD_ERR_NO_FILE) {
    if ($isRequired) fail(422, "File obbligatorio mancante: $key");
    continue;
  }

  $f = $_FILES[$key];
  if ($f['error'] !== UPLOAD_ERR_OK) {
    fail(422, "Errore upload file ($key): " . $f['error']);
  }
  if ($f['size'] > $maxBytes) {
    fail(413, "File troppo grande ($key).");
  }
  if (!is_uploaded_file($f['tmp_name'])) {
    fail(400, "Upload non valido ($key).");
  }

  $originalName = iuadSanitizeUploadBaseName((string) $f['name']);
  $ext = iuadUploadExtension($originalName);
  $allowed = $allowedExtByKey[$key] ?? [];
  if ($ext === '' || !in_array($ext, $allowed, true)) {
    fail(422, "Estensione non consentita per $key. Consentite: " . implode(', ', $allowed));
  }

  // Rifiuta double-extension sospette tipo file.php.pdf (controlliamo solo ultima ext),
  // e nomi con .php/.phtml/.exe ovunque.
  $lowerOriginal = strtolower($originalName);
  foreach (['.php', '.phtml', '.phar', '.exe', '.js', '.html', '.htm', '.shtml', '.cgi', '.pl'] as $bad) {
    if (strpos($lowerOriginal, $bad) !== false) {
      fail(422, "Nome file non consentito ($key).");
    }
  }

  if ($key === 'documento_idea') {
    $hasDocumentoIdea = true;
  }

  $attachments[] = [
    'key' => $key,
    'name' => $originalName,
    'tmp' => $f['tmp_name'],
    'type' => $f['type'] ?: 'application/octet-stream',
    'size' => (int) $f['size'],
    'ext' => $ext,
  ];
}

// Link video e documento idea devono essere entrambi presenti oppure entrambi assenti.
$hasVideoLink = $fields['video_link'] !== '';
if ($hasVideoLink !== $hasDocumentoIdea) {
  fail(422, 'Per la richiesta Bando sono obbligatori sia il link del video sia il documento idea.');
}

// Bando: solo se presenti entrambi (link + documento)
$hasBando = $hasVideoLink && $hasDocumentoIdea;
if ($hasBando) {
  $subject = 'Nuova Candidatura con richiesta Bando';
}

// ── Salvataggio sicuro allegati + link download (niente allegati binari in email) ──
$uploadRoot = __DIR__ . DIRECTORY_SEPARATOR . 'uploads';
$downloadToken = '';
$downloadBaseUrl = '';
$savedUploads = [];
$batchDir = '';
$expiresAt = time() + (30 * 24 * 60 * 60); // 30 giorni

$scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$host = (string) ($_SERVER['HTTP_HOST'] ?? 'www.accademiamoda.it');
$scriptDir = str_replace('\\', '/', dirname((string) ($_SERVER['SCRIPT_NAME'] ?? '')));
$scriptDir = rtrim($scriptDir, '/');
$downloadBaseUrl = $scheme . '://' . $host . $scriptDir . '/download-candidatura.php';

$metaFiles = [];
if (count($attachments) > 0) {
  if (!is_dir($uploadRoot) && !@mkdir($uploadRoot, 0750, true) && !is_dir($uploadRoot)) {
    fail(500, 'Impossibile creare la cartella uploads. Verificare i permessi.');
  }

  try {
    $downloadToken = bin2hex(random_bytes(32));
  } catch (Throwable $e) {
    fail(500, 'Impossibile generare token di download.');
  }

  $batchDir = $uploadRoot . DIRECTORY_SEPARATOR . $downloadToken;
  $filesDir = $batchDir . DIRECTORY_SEPARATOR . 'files';
  if (!@mkdir($filesDir, 0750, true) && !is_dir($filesDir)) {
    fail(500, 'Impossibile creare la cartella di storage candidatura.');
  }

  foreach ($attachments as $idx => $a) {
    $id = sprintf('%02d', $idx + 1);
    $stored = $id . '_' . $a['key'] . '.' . $a['ext'];
    $dest = $filesDir . DIRECTORY_SEPARATOR . $stored;
    if (!@move_uploaded_file($a['tmp'], $dest)) {
      fail(500, 'Salvataggio file fallito: ' . $a['key']);
    }
    @chmod($dest, 0640);
    $sha = @hash_file('sha256', $dest) ?: '';
    $savedUploads[] = $dest;
    $metaFiles[] = [
      'id' => $id,
      'key' => $a['key'],
      'stored' => $stored,
      'original' => $a['name'],
      'size' => (int) $a['size'],
      'sha256' => $sha,
    ];
    $attachments[$idx]['tmp'] = $dest;
    $attachments[$idx]['download_id'] = $id;
  }

  $meta = [
    'token' => $downloadToken,
    'created_at' => date('c'),
    'expires_at' => $expiresAt,
    'landing' => basename(__DIR__),
    'email' => $fields['email'],
    'nome' => $fields['nome'],
    'cognome' => $fields['cognome'],
    'sede' => $fields['sede'],
    'has_bando' => $hasBando,
    'files' => $metaFiles,
  ];
  $metaJson = json_encode($meta, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
  if ($metaJson === false || @file_put_contents($batchDir . DIRECTORY_SEPARATOR . 'meta.json', $metaJson) === false) {
    fail(500, 'Impossibile salvare i metadati della candidatura.');
  }
  @chmod($batchDir . DIRECTORY_SEPARATOR . 'meta.json', 0640);
}

$safe = fn($v) => htmlspecialchars((string) $v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');

$videoLinkRow = $fields['video_link'] !== ''
  ? "<p style='margin:0 0 6px;'><strong>Video link:</strong> {$safe($fields['video_link'])}</p>"
  : '';

$attachmentsListHtml = '';
if (count($metaFiles) > 0) {
  $expLabel = date('d/m/Y H:i', $expiresAt);
  $attachmentsListHtml .= "<p style='margin:12px 0 6px;'><strong>File ricevuti</strong> (download protetto, scadono il {$safe($expLabel)}):</p>";
  $attachmentsListHtml .= "<ul style='margin:0 0 6px; padding-left:18px;'>";
  foreach ($metaFiles as $mf) {
    $szLabel = round(((int) $mf['size']) / (1024 * 1024), 2) . ' MB';
    $href = $downloadBaseUrl . '?t=' . rawurlencode($downloadToken) . '&f=' . rawurlencode((string) $mf['id']);
    $attachmentsListHtml .= '<li style="margin-bottom:6px;">'
      . $safe((string) $mf['original']) . ' (' . $safe($szLabel) . ') — '
      . '<a href="' . $safe($href) . '" style="color:#ca352d;">Scarica</a>'
      . '</li>';
  }
  $attachmentsListHtml .= '</ul>';
}

// ── Costruzione email admin (solo HTML + link, senza allegati binari) ─────────
$boundary = '=_IUAD_' . md5((string) microtime(true));

$headers = "MIME-Version: 1.0\r\n";
$headers .= "From: $fromName <$from>\r\n";
$headers .= "Reply-To: {$fields['email']}\r\n";
$headers .= "Content-Type: multipart/mixed; boundary=\"$boundary\"\r\n";

$htmlBody = "
<!doctype html>
<html lang='it'>
<head><meta charset='utf-8'></head>
<body style='font-family:Arial,sans-serif; color:#201f1f;'>
  <h2 style='margin:0 0 12px;'>" . ($hasBando ? 'Nuova Candidatura con richiesta Bando' : 'Nuova candidatura') . "</h2>
  <p style='margin:0 0 6px;'><strong>Nome:</strong> {$safe($fields['nome'])}</p>
  <p style='margin:0 0 6px;'><strong>Cognome:</strong> {$safe($fields['cognome'])}</p>
  <p style='margin:0 0 6px;'><strong>Email:</strong> {$safe($fields['email'])}</p>
  <p style='margin:0 0 6px;'><strong>Telefono:</strong> {$safe($fields['telefono'])}</p>
  <p style='margin:0 0 6px;'><strong>Sede:</strong> {$safe($fields['sede'])}</p>
  $videoLinkRow
  $attachmentsListHtml
  <p style='margin:12px 0 0; font-size:12px; opacity:.8;'>
    Inviato automaticamente dalla landing · " . date('d/m/Y H:i') . "
  </p>
</body>
</html>";

$attachTotalBytes = array_sum(array_map(static fn($a) => (int) ($a['size'] ?? 0), $attachments));

landingDebugLog(0, 'checkpoint: pre-mail', [
  'checkpoint' => 'pre_mail',
  'has_bando' => $hasBando,
  'attachments_count' => count($attachments),
  'attachments_total_bytes' => $attachTotalBytes,
  'download_token_set' => $downloadToken !== '',
  'batch_dir' => $batchDir !== '' ? ('uploads/' . basename($batchDir)) : '',
]);

$message = "";
$message .= "--$boundary\r\n";
$message .= "Content-Type: text/html; charset=UTF-8\r\n";
$message .= "Content-Transfer-Encoding: 8bit\r\n\r\n";
$message .= $htmlBody . "\r\n";
$message .= "--$boundary--\r\n";

$ok = @mail($to, $subject, $message, $headers);
if (!$ok) {
  fail(500, "Invio email fallito. Verifica la configurazione mail() del server.", [
    'attachments_total_bytes' => $attachTotalBytes,
  ]);
}

// Libera memoria prima della mail utente / CRM
unset($message);

// ── Email di conferma all'utente ───────────────────────────────────────────
// Usa il design di public/grazie-per-aver-compilato-il-form.html (allineando una larghezza min. 1000px)
$userTo = $fields['email'];
$userSubject = 'Candidatura al Master in Content Creation, Storytelling e Produzione Digitale confermata! – IUAD Accademia della Moda';
$userNewsUrl = 'https://www.accademiamoda.it/news/';
$userCourseUrl = 'https://www.accademiamoda.it/corso/il-master-di-i-livello-in-content-creation-storytelling-e-produzione-digitale/';

$thanksTemplatePath = __DIR__ . '/grazie-per-aver-compilato-il-form.html';
$userHtml = file_get_contents($thanksTemplatePath);
if ($userHtml !== false) {
  // Larghezza card/body per visualizzazione email
  $userHtml = str_replace('max-width: 600px;', 'max-width: 1000px;', $userHtml);

  // Testi richiesti
  $userHtml = str_replace('Candidatura confermata!', 'Grazie per la tua candidatura!', $userHtml);

  $userP = 'Le selezioni concluderanno il 22 maggio. Consulta la graduatoria finale nella sezione '
    . '<a href="' . htmlspecialchars($userNewsUrl, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '" target="_blank" rel="noreferrer" style="color:#ca352d;text-decoration:underline;">News</a>'
    . ' e, se risulti idoneo, '
    . '<a href="' . htmlspecialchars($userCourseUrl, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '" target="_blank" rel="noreferrer" style="color:#ca352d;text-decoration:underline;">procedi con l&apos;iscrizione</a>'
    . ' ufficiale per confermare la tua partecipazione al Master.';

  // Sostituisci la prima riga di testo (il primo <p> dentro la card).
  $userHtml = preg_replace(
    '/<p>Grazie per aver completato.*?<\/p>/s',
    '<p>' . $userP . '</p>',
    (string) $userHtml
  );

  // Aggiorna la sede nel template (quando rimuoviamo lo script, lo span resterebbe su "Milano").
  $userSedeEsc = htmlspecialchars((string) ($fields['sede'] ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
  $userHtml = preg_replace(
    '/<span id="selected-sede">.*?<\/span>/s',
    '<span id="selected-sede">' . $userSedeEsc . '</span>',
    (string) $userHtml
  );

  // Rimuovi "Corso" e sostituisci la label "Sede" senza <strong>.
  $userHtml = preg_replace(
    '/<p><strong>Corso:.*?<\/p>\s*/s',
    '',
    (string) $userHtml
  );
  $userHtml = preg_replace(
    '/<p><strong>Sede:<\/strong>\s*/s',
    '<p><strong>Sede selezionata:</strong> ',
    (string) $userHtml
  );

  // Rimuovi parti non richieste: script, bottone di ritorno.
  $userHtml = preg_replace(
    '/<script>.*?<\/script>\s*/s',
    '',
    (string) $userHtml
  );
  // Sostituisci il bottone di ritorno con il link al master.
  $userHtml = preg_replace(
    '/<a class="back-btn" href="index\.html">Torna alla pagina<\/a>\s*/s',
    '<a class="back-btn" href="' . htmlspecialchars($userCourseUrl, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '" style="color:#ffffff;">Vai al master</a>',
    (string) $userHtml
  );

  $userHeaders = "MIME-Version: 1.0\r\n";
  $userHeaders .= "From: $fromName <$from>\r\n";
  $userHeaders .= "Content-Type: text/html; charset=UTF-8\r\n";

  // Non blocchiamo la risposta API se l'email all'utente fallisce.
  // In questo modo non si rompe l'esperienza utente (redirezione grazie-per-aver-compilato-il-form.php).
  @mail($userTo, $userSubject, $userHtml, $userHeaders);
}

// ── Invio lead al CRM (Eduarth) ─────────────────────────────────────────────
// Best-effort: non blocchiamo la UX se il CRM fallisce.
// Nota: con upload fino a 30MB, il server deve avere limiti adeguati (post_max_size, upload_max_filesize, client_max_body_size).
$crmPayload = [
  'location' => $fields['sede'], // "Napoli" | "Milano" (selezione utente)
  'request_description' => $hasBando
    ? 'Richiesta da Landing – Candidatura - Bando'
    : 'Richiesta da Landing – Candidatura',
  'first_name' => $fields['nome'],
  'last_name' => $fields['cognome'],
  'email' => $fields['email'],
  'phone_number' => $fields['telefono'],
  'lang' => 'it',
  'course' => ['content creation storytelling e produzione digitale'],
  'origin' => ['website', 'landing'],
  // Nel form non esiste "how_you_knows": inviamo "Altro" come fallback.
  'how_you_knows' => 7,
];

// ⚠️ Token/API: ripresi da public/submit.php per mantenere la stessa integrazione
$stagingToken = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsImp0aSI6ImJlZTQ3NjEzOTg3Mzc3YzZhZjYzY2EyYjBlMGUxMDJkOWU5M2U5ZmQyYWQwZDU1MWM2OTZjNjc5MGVhZTNjNzU5OGM5NmIwOWY4MjE0YTc1In0.eyJhdWQiOiIxIiwianRpIjoiYmVlNDc2MTM5ODczNzdjNmFmNjNjYTJiMGUwZTEwMmQ5ZTkzZTlmZDJhZDBkNTUxYzY5NmM2NzkwZWFlM2M3NTk4Yzk2YjA5ZjgyMTRhNzUiLCJpYXQiOjE3NzE1NzQ5MjcsIm5iZiI6MTc3MTU3NDkyNywiZXhwIjo0OTI3MjQ4NTI0LCJzdWIiOiI5MjAyNiIsInNjb3BlcyI6W119.ECRkbGiwQQia7i4lqKPh64vfVeakY8Jy19Ar3ZEwqDL7xvmMXVCpBNqe6D9AkhD-V9CGWMxxzKtpGqLGQAbcxUbI1ad4873MnWivWIUUQQcfwiGEelm4RfWKvezw_WKBDK5jShkZfCzBYOSD3V-X_GXpwtb2uBr9cu4JCulhhd_qJRZehKs_soW9A1dZJ8WOqnr_wBpoMyUPd7TVjQxcwbV7ZXAGIn7Qn0RwnrHLloXtoNcVhjcx38SqIgUFB7tZQsQ7vgdGNuW5Wxaz02jV_9HgFgJfum_qcev2yK-cOYjZ48oUVx6_g66jtnniKB7uLN8qTAlLup5ZbWVrmU3p0P9WCW9LtarGpkI2nfqdOeNi9PXAtHRlA9yj5ODBGRM0m9zs5x1R2mOY9OAHGRoG8voulsDpivmu0bws4QgddceAD_3bydlp92STMEZ5SNYkc17wvKTqjX_5jecO4vABjsQzH_fHenZBEDDz8NQY9tAHYxYRWWjsNJOd8j-hXVpUPYdG3fOEbVeMq2FxNj_BzuU6-DbCsibKzmm32HBTC7xtzVCrCFhWBowHmEt1soio8DBnOGL461xD4k5ArSEs_a0IzHpgwlE7SwaIrUm9C1eQLQxwIq8t4fiExToKcAHi5cUJHl7TfjmTRv1devKOCiswCJ-zjb7wBgGa_UnHBCI';
$prodToken = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsImp0aSI6IjFjMzRhYTE0NGMyN2U2OGRjNmIwYTNhNTU4NjY2YmY2OWExNGUxMTcxZDdhZGZiYWM3ZDI4NjdkYjY3MjJmZmU2NzNiNjU3MWIxYzVkNTBlIn0.eyJhdWQiOiIxIiwianRpIjoiMWMzNGFhMTQ0YzI3ZTY4ZGM2YjBhM2E1NTg2NjZiZjY5YTE0ZTExNzFkN2FkZmJhYzdkMjg2N2RiNjcyMmZmZTY3M2I2NTcxYjFjNWQ1MGUiLCJpYXQiOjE3MTgxODA1MDUsIm5iZiI6MTcxODE4MDUwNSwiZXhwIjo0ODczODU3NjcxLCJzdWIiOiI5MjAyNiIsInNjb3BlcyI6W119.mWLwa-R4Dn4tX-9EIazne_czQfhr-a_r51bmkLvDBGkEKdI7uWYSISSiLwUqqIxx92E-yj9Pjfq6qBnVZ4_KUuy4h9_exDIHRmwdwXwH4X9XZHp3nFV8vHRs35F0mQTyxq92Hh7YRW2dKUvr7-pV5e62d8SpFekAvs-PdI1I128L0nj_oNVzHbgf_geg8DMhFdyRi7_jhx0JhmnzOtWhuwAQCiB7NknHKlbT5DdVbeai_iqCVG-fzhF0cxlfySIyvlQijHrCyI2kRHzqWPrnY_Dt66A5y1jT-1JwWxEx60QP1ZwZ6-EmHThRMPBx5J5aAj1br8C8PVAf5mEUjTqJI1SIKU5nKMMXArj4GH6xprZIVEvG7InLPUnP1HSUXbOY5JLFuZ0pXelbQsLgNmzXmGZVfxiDAXJy8g1awp8hQE0srH6Yw722HJ7Sy6dR6qsxkTvCQcQ8c-KIw5p_07ymTrt3SKiCfvfTbMCOqNNbgX4tiyVOU9BbMjll5p_PwBZUvOALyqCgoprMoFL2HJJ388V7z3x37LZHOq9m2-aSX0YsNfb28kyxDGM7bp8fXg7ZNi1BajfIRZoFBcRY5oe3YM48LTXQX1YM4aZcdnFABjd1mdBlflkfrmfT1efjmjrF6dxALi63nd_JMOysQtoQ4OH9ID82VdOgWWSPymmKJNI';

$isStaging = false;
$crmApiUrl = $isStaging
  ? 'https://staging-eduarth.accademiamoda.it/api/leads/steps/create'
  : 'https://eduarth.accademiamoda.it/api/leads/steps/create';
$crmBearerToken = $isStaging ? $stagingToken : $prodToken;

$crmOk = false;
$crmHttpCode = null;
$crmDebug = [
  'success' => false,
  'is_staging' => $isStaging,
  'api_url' => $crmApiUrl,
  'request_payload' => $crmPayload,
  'http_code' => null,
  'curl_error' => null,
  'response_raw' => null,
  'response_json' => null,
];

try {
  $ch = curl_init($crmApiUrl);
  curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => json_encode($crmPayload),
    CURLOPT_HTTPHEADER => [
      "Authorization: Bearer $crmBearerToken",
      'Accept: application/json',
      'Content-Type: application/json',
    ],
    CURLOPT_TIMEOUT => 15,
  ]);

  $crmResponse = curl_exec($ch);
  $crmCurlError = curl_error($ch);
  $crmHttpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
  $crmDebug['http_code'] = $crmHttpCode;
  $crmDebug['curl_error'] = $crmCurlError !== '' ? $crmCurlError : null;

  if ($crmResponse !== false && $crmCurlError === '') {
    $raw = (string) $crmResponse;
    if (strlen($raw) > 12000) {
      $raw = substr($raw, 0, 12000) . '…[truncated]';
    }
    $crmDebug['response_raw'] = $raw;

    $crmResponseData = json_decode((string) $crmResponse, true);
    if (is_array($crmResponseData)) {
      $crmDebug['response_json'] = $crmResponseData;
    }

    if ($crmHttpCode === 200 && is_array($crmResponseData) && !empty($crmResponseData['steps_created'])) {
      $crmOk = true;
    } else {
      error_log('[IUAD candidatura] CRM non OK. HTTP ' . $crmHttpCode . ' body=' . (string) $crmResponse);
    }
  } else {
    error_log('[IUAD candidatura] Errore connessione CRM: ' . (string) $crmCurlError);
  }
} catch (Throwable $e) {
  $crmDebug['exception'] = $e->getMessage();
  error_log('[IUAD candidatura] Eccezione CRM: ' . $e->getMessage());
}

$crmDebug['success'] = $crmOk;

ob_end_clean();
$jsonFlags = JSON_UNESCAPED_UNICODE;
if (defined('JSON_INVALID_UTF8_SUBSTITUTE')) {
  $jsonFlags |= JSON_INVALID_UTF8_SUBSTITUTE;
}
echo json_encode([
  'success' => true,
  'crm' => $crmDebug,
], $jsonFlags);

