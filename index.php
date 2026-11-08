<?php
// Tenta conectar no Node.js (se a aplicação estiver rodando na porta 3000 ou PORT configurada)
$nodePort = getenv('PORT') ? getenv('PORT') : 3000;
$nodeHost = "http://127.0.0.1:{$nodePort}";

$requestUri = $_SERVER['REQUEST_URI'] ?? '/';
$requestMethod = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// 1. Tenta o proxy reverso para o Node.js se estiver em execução
if (function_exists('curl_init')) {
    $ch = @curl_init("{$nodeHost}{$requestUri}");
    if ($ch) {
        @curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        @curl_setopt($ch, CURLOPT_TIMEOUT, 3);
        @curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 1);
        @curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $requestMethod);

        $headers = [];
        if (function_exists('getallheaders')) {
            foreach (getallheaders() as $name => $value) {
                if (strtolower($name) !== 'host') {
                    $headers[] = "{$name}: {$value}";
                }
            }
        }
        if (!empty($headers)) {
            @curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
        }

        if (in_array($requestMethod, ['POST', 'PUT', 'PATCH', 'DELETE'])) {
            $input = file_get_contents('php://input');
            if ($input) {
                @curl_setopt($ch, CURLOPT_POSTFIELDS, $input);
            }
        }

        $response = @curl_exec($ch);
        $httpCode = @curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $contentType = @curl_getinfo($ch, CURLINFO_CONTENT_TYPE);
        @curl_close($ch);

        if ($httpCode && $httpCode >= 200 && $httpCode < 500) {
            if ($contentType) {
                header("Content-Type: {$contentType}");
            }
            http_response_code($httpCode);
            echo $response;
            exit;
        }
    }
}

// 2. Fallback Estático do Next.js: se o Node.js não estiver rodando na porta local
$baseDir = __DIR__ . '/obras-sociais-padre-romeu';

// Rota para /_next/image (Next.js Image Optimization)
$requestPath = parse_url($requestUri, PHP_URL_PATH);
if ($requestPath === '/_next/image') {
    parse_str(parse_url($requestUri, PHP_URL_QUERY) ?? '', $queryParams);
    if (!empty($queryParams['url'])) {
        $imageUrl = parse_url($queryParams['url'], PHP_URL_PATH);
        $publicFile = $baseDir . '/public' . $imageUrl;
        if (file_exists($publicFile) && !is_dir($publicFile)) {
            $ext = strtolower(pathinfo($publicFile, PATHINFO_EXTENSION));
            $mimes = [
                'png' => 'image/png',
                'jpg' => 'image/jpeg',
                'jpeg' => 'image/jpeg',
                'svg' => 'image/svg+xml',
                'ico' => 'image/x-icon',
                'webp' => 'image/webp',
                'gif' => 'image/gif',
            ];
            header('Content-Type: ' . ($mimes[$ext] ?? 'application/octet-stream'));
            header('Cache-Control: public, max-age=31536000, immutable');
            readfile($publicFile);
            exit;
        }
    }
}

// Rota estática _next
if (preg_match('#^/_next/static/(.*)$#', $requestUri, $matches)) {
    $filePath = $baseDir . '/.next/static/' . $matches[1];
    if (file_exists($filePath) && !is_dir($filePath)) {
        $ext = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));
        $mimes = [
            'css' => 'text/css',
            'js' => 'application/javascript',
            'json' => 'application/json',
            'png' => 'image/png',
            'jpg' => 'image/jpeg',
            'jpeg' => 'image/jpeg',
            'svg' => 'image/svg+xml',
            'woff2' => 'font/woff2',
            'woff' => 'font/woff',
            'ico' => 'image/x-icon',
        ];
        header('Content-Type: ' . ($mimes[$ext] ?? 'application/octet-stream'));
        readfile($filePath);
        exit;
    }
}

// Rota para arquivos públicos (imagens, retratos, fotos de projetos)
$publicFile = $baseDir . '/public' . parse_url($requestUri, PHP_URL_PATH);
if (file_exists($publicFile) && !is_dir($publicFile)) {
    $ext = strtolower(pathinfo($publicFile, PATHINFO_EXTENSION));
    $mimes = [
        'png' => 'image/png',
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'svg' => 'image/svg+xml',
        'ico' => 'image/x-icon',
        'webp' => 'image/webp',
        'gif' => 'image/gif',
        'txt' => 'text/plain',
    ];
    header('Content-Type: ' . ($mimes[$ext] ?? 'application/octet-stream'));
    readfile($publicFile);
    exit;
}

// Servir a página principal pré-renderizada do Next.js
$renderedHtml = $baseDir . '/.next/server/app/index.html';
if (file_exists($renderedHtml)) {
    header('Content-Type: text/html; charset=utf-8');
    readfile($renderedHtml);
    exit;
}

echo "Aplicação em inicialização. Por favor, recarregue em alguns instantes.";

