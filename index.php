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

// Rota para a API do Chatbot (/api/chat)
$requestPath = parse_url($requestUri, PHP_URL_PATH);
if ($requestPath === '/api/chat') {
    header('Content-Type: text/plain; charset=utf-8');
    header('Cache-Control: no-cache');

    $rawInput = file_get_contents('php://input');
    if (empty($rawInput) && php_sapi_name() === 'cli') {
        $rawInput = file_get_contents('php://stdin');
    }
    $payload = json_decode($rawInput, true);
    $messages = $payload['messages'] ?? [];
    
    // Pega a última mensagem enviada pelo usuário
    $lastUserMsg = '';
    for ($i = count($messages) - 1; $i >= 0; $i--) {
        if (($messages[$i]['role'] ?? '') === 'user') {
            $lastUserMsg = trim($messages[$i]['content'] ?? '');
            break;
        }
    }

    if (empty($lastUserMsg)) {
        echo "Paz e bem! Como posso ajudar você hoje?";
        exit;
    }

    // Tenta carregar a chave GEMINI_API_KEY do ambiente ou do arquivo .env se existir
    $geminiApiKey = getenv('GEMINI_API_KEY');
    if (!$geminiApiKey) {
        $envFiles = [__DIR__ . '/.env', $baseDir . '/.env'];
        foreach ($envFiles as $envFile) {
            if (file_exists($envFile)) {
                $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
                foreach ($lines as $line) {
                    if (strpos(trim($line), 'GEMINI_API_KEY=') === 0) {
                        $parts = explode('=', $line, 2);
                        $geminiApiKey = trim($parts[1], " \t\n\r\0\x0B\"'");
                        break 2;
                    }
                }
            }
        }
    }

    // Se houver chave Gemini, tenta chamar a API do Gemini
    if (!empty($geminiApiKey)) {
        $geminiModel = getenv('GEMINI_MODEL') ?: 'gemini-2.5-flash';
        $endpoint = "https://generativelanguage.googleapis.com/v1beta/models/{$geminiModel}:generateContent?key=" . urlencode($geminiApiKey);

        $contents = [];
        foreach ($messages as $msg) {
            $role = ($msg['role'] ?? '') === 'assistant' ? 'model' : 'user';
            $contents[] = [
                'role' => $role,
                'parts' => [['text' => $msg['content'] ?? '']]
            ];
        }

        $systemInstruction = "Você é o assistente virtual das Obras Sociais Padre Romeu da Fonte, no bairro da Torre, Recife. Seja acolhedor, respeitoso e claro, com respostas curtas (máximo 4 a 5 frases). Responda sempre em português do Brasil, em texto simples sem markdown.";

        $reqBody = json_encode([
            'contents' => $contents,
            'systemInstruction' => [
                'parts' => [['text' => $systemInstruction]]
            ]
        ]);

        $ch = @curl_init($endpoint);
        if ($ch) {
            @curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            @curl_setopt($ch, CURLOPT_POST, true);
            @curl_setopt($ch, CURLOPT_POSTFIELDS, $reqBody);
            @curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
            @curl_setopt($ch, CURLOPT_TIMEOUT, 10);
            $res = @curl_exec($ch);
            $code = @curl_getinfo($ch, CURLINFO_HTTP_CODE);
            @curl_close($ch);

            if ($code === 200 && $res) {
                $jsonRes = json_decode($res, true);
                $reply = $jsonRes['candidates'][0]['content']['parts'][0]['text'] ?? null;
                if (!empty($reply)) {
                    echo trim($reply);
                    exit;
                }
            }
        }
    }

    // Base de conhecimento e respostas inteligentes caso o Gemini não esteja configurado
    $msgLower = mb_strtolower($lastUserMsg, 'UTF-8');

    // 1. Voluntariado
    if (preg_match('/(volunt|ajudar|participar|trabalhar|apoio|colaborar)/iu', $msgLower)) {
        echo "Paz e bem! Nossos projetos sociais estão sempre de portas abertas para novos voluntários nas áreas de saúde, educação, alimentação e acolhimento comunitário. Para se voluntariar, você pode entrar em contato com nossa coordenação pelo WhatsApp (81) 98945-7785 ou visitar nossa sede na Rua Conde de Irajá, 1052 - Torre, Recife.";
        exit;
    }

    // 2. Doações e PIX
    if (preg_match('/(doar|doa[çc]|pix|dinheiro|contribui|transfer|banco|conta|ajuda financeira)/iu', $msgLower)) {
        echo "Agradecemos imensamente pelo seu gesto de amor e solidariedade! Você pode contribuir via PIX pela chave E-mail: obrassociaispadreromeu@gmail.com ou por transferência bancária: SICOOB (Banco 756) • Agência 4293 • Conta Corrente 206.715-3. Também recebemos doações de alimentos e roupas diretamente em nossa sede.";
        exit;
    }

    // 3. Endereço e Localização
    if (preg_match('/(onde|endere[çc]o|local|fica|como chegar|bairro|rua|cep)/iu', $msgLower)) {
        echo "Nossa sede principal fica na Rua Conde de Irajá, 1052 – Torre, Recife – PE (CEP: 50710-310). Já o Ambulatório Santa Luzia está localizado na Rua José de Holanda, 1025 – Torre, e o Espaço de Cursos na Rua Aiapuá, 14 – Torre (Vila Santa Luzia).";
        exit;
    }

    // 4. Ambulatório e Atendimento Médico / Saúde
    if (preg_match('/(ambul|m[ée]dic|sa[úu]de|dent|odonto|psic|consult|exame|doutor|rem[ée]dio)/iu', $msgLower)) {
        echo "O Ambulatório Santa Luzia oferece atendimento médico, odontológico e psicológico totalmente gratuito, contando com cerca de 50 profissionais voluntários. O funcionamento é de segunda a sexta-feira, das 8h às 17h, na Rua José de Holanda, 1025 – Torre. Informações e agendamentos pelo telefone: (81) 3225-9194.";
        exit;
    }

    // 5. Projetos e Atividades
    if (preg_match('/(projeto|servi[çc]o|atividad|meu renascer|casa do p[ãa]o|comipa|crian[çc]|curso|alfabetiza)/iu', $msgLower)) {
        echo "Mantemos nove projetos sociais ativos: Meu Renascer (apoio escolar e inclusão digital para crianças), Ambulatório Santa Luzia (saúde gratuita), Pastoral do Sorriso e do Pão (refeições semanais), Ação Social (350 cestas básicas mensais), Evangelização 2000 (cursos profissionalizantes de corte e costura), COMIPA Casa do Pão e as Pastorais da Pessoa Idosa e da Pessoa com Deficiência.";
        exit;
    }

    // 6. Contato e Telefones
    if (preg_match('/(contato|telefone|whatsapp|zap|fone|email|e-mail|falar|secretaria)/iu', $msgLower)) {
        echo "Você pode entrar em contato conosco pelo WhatsApp (81) 98945-7785, pelo telefone fixo (81) 3225-9194 ou pelo e-mail obrassociaispadreromeu@gmail.com. Será uma alegria atender você!";
        exit;
    }

    // 7. Padre Romeu
    if (preg_match('/(padre|monsenhor|romeu|hist[óo]ria|biografia|quem foi)/iu', $msgLower)) {
        echo "Monsenhor Romeu Gusmão da Fonte dedicou 65 anos de sua vida ao sacerdócio e ao cuidado com a comunidade na Paróquia da Torre, batizando mais de 90 mil pessoas e criando obras de caridade eternas. Hoje, o Instituto das Obras Sociais Padre Romeu da Fonte dá continuidade a esse legado de fé, amor e solidariedade.";
        exit;
    }

    // Resposta Padrão Acolhedora
    echo "Paz e bem! Sou o assistente virtual das Obras Sociais Padre Romeu da Fonte. Posso tirar dúvidas sobre como doar (PIX), como ser voluntário, sobre os atendimentos no Ambulatório Santa Luzia, nossos projetos sociais ou localização. Como posso te orientar hoje?";
    exit;
}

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
        'pdf' => 'application/pdf',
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

