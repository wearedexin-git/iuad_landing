<?php
header('Content-Type: text/html; charset=UTF-8');

$sede = isset($_GET['sede']) ? trim((string) $_GET['sede']) : '';
$allowed = ['Milano', 'Napoli'];
if (!in_array($sede, $allowed, true)) {
  $sede = 'Milano';
}

$sedeEsc = htmlspecialchars($sede, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
?>
<!DOCTYPE html>
<html lang="it">
<head>
  <!-- iubenda dismesso
  <script type="text/javascript">
    var _iub = _iub || [];
    _iub.csConfiguration = {"siteId":3719206,"cookiePolicyId":68761295,"lang":"it"};
  </script>
  <script type="text/javascript" src="https://cs.iubenda.com/autoblocking/3719206.js"></script>
  <script type="text/javascript" src="//cdn.iubenda.com/cs/gpp/stub.js"></script>
  <script type="text/javascript" src="//cdn.iubenda.com/cs/iubenda_cs.js" charset="UTF-8" async></script>
  -->
  <!-- Google Tag Manager -->
  <script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
  new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
  j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
  'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
  })(window,document,'script','dataLayer','GTM-WC7LGZ4B');</script>
  <!-- End Google Tag Manager -->
  <!--
  Google Tag Manager (legacy GTM-TG4VGWW)
  <script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
    })(window,document,'script','dataLayer','GTM-TG4VGWW');</script>

  Google tag (gtag.js) AW-1001604186
  <script async src="https://www.googletagmanager.com/gtag/js?id=AW-1001604186"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'AW-1001604186');
  </script>
  -->

  <!-- Facebook Pixel Code -->
    <script>
      !function(f,b,e,v,n,t,s)
      {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
      n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t,s)}(window, document,'script',
      'https://connect.facebook.net/en_US/fbevents.js');
      
      fbq('init', '200101197259749');
      fbq('track', 'PageView');
      fbq('track', 'Lead', {
        content_name: 'Landing - Content Creator',
      });
    </script>
    <!-- End Facebook Pixel Code -->
    <!--
    Event snippet for Invio modulo da sito web conversion page (AW-1001604186)
    <script>
      gtag('event', 'conversion', {
        'send_to': 'AW-1001604186/uFRTCIf4hoMcENqIzd0D',
        'value': 1.0,
        'currency': 'EUR'
      });
    </script>
    -->

  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="index,follow" />
  <title>Candidatura inviata – Content Creator con IUAD e la The Jackal Academy</title>
  <style>
    @font-face {
      font-family: 'Tiempos Headline';
      src: url('/assets/fonts/TiemposHeadline-Bold.woff2') format('woff2');
      font-weight: 700;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: 'Sarabun';
      src: url('/assets/fonts/Sarabun-Light.woff2') format('woff2');
      font-weight: 300;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: 'Sarabun';
      src: url('/assets/fonts/Sarabun-Regular.woff2') format('woff2');
      font-weight: 400;
      font-style: normal;
      font-display: swap;
    }

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      background: #f6e1dd;
      font-family: 'Sarabun', sans-serif;
      min-height: 100dvh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
    }

    .card {
      background: #ffffff;
      border-radius: 40px;
      padding: 60px 48px;
      max-width: 600px;
      width: 100%;
      text-align: center;
      box-shadow: 0 8px 48px rgba(32,31,31,0.08);
    }

    .logo {
      width: 80px;
      margin: 0 auto 40px;
      display: block;
    }

    h1 {
      font-family: 'Tiempos Headline', Georgia, serif;
      font-weight: 700;
      font-size: clamp(30px, 5vw, 46px);
      color: #ca352d;
      line-height: 1.2;
      margin-bottom: 24px;
    }

    p {
      font-family: 'Sarabun', sans-serif;
      font-size: clamp(16px, 2vw, 20px);
      color: #201f1f;
      line-height: 1.7;
      font-weight: 300;
      margin-bottom: 12px;
    }

    .back-btn {
      display: inline-block;
      margin-top: 32px;
      background: #ca352d;
      color: #ffffff;
      text-decoration: none;
      font-family: 'Tiempos Headline', Georgia, serif;
      font-weight: 700;
      font-size: clamp(18px, 2.5vw, 26px);
      line-height: 1;
      padding: 20px 32px;
      border-radius: 100px;
      transition: opacity 0.2s;
      white-space: nowrap;
    }
    .back-btn:hover { opacity: 0.9; }
    .back-btn:active { transform: scale(0.98); }
  </style>
</head>
<body>
  <!-- Google Tag Manager (noscript) -->
  <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-WC7LGZ4B"
  height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
  <!-- End Google Tag Manager (noscript) -->
  <noscript><img height="1" width="1" style="display:none"
    src="https://www.facebook.com/tr?id=200101197259749&ev=PageView&noscript=1"
  /></noscript>

  <div class="card">

    <img
      class="logo"
      src="https://www.accademiamoda.it/wp-content/uploads/2025/10/cropped-logo_iuad_black.png"
      alt="IUAD Accademia di Moda e Design"
    />

    <h1>Candidatura inviata!</h1>

    <p>Grazie per aver completato la candidatura per il <strong>Master di I Livello in Content Creation, Storytelling e Produzione Digitale </strong> di IUAD. Ti abbiamo inviato una mail di conferma con i prossimi passi.</p>

    <p><strong>Sede:</strong> <?php echo $sedeEsc; ?></p>

    <a class="back-btn" href="index.html">Torna alla pagina</a>

  </div>

</body>
</html>

