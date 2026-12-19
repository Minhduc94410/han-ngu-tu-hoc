---
layout: null
---
<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#194b40">
  <title>H?n Ng? Studio</title>
  <style>
    * { box-sizing: border-box }
    body {
      margin: 0;
      min-height: 100svh;
      display: grid;
      place-items: center;
      background: #f7f5ee;
      color: #183c32;
      font-family: "Segoe UI", system-ui, sans-serif;
    }
    main { width: min(94%, 870px); padding: 40px 16px }
    header { display: flex; align-items: center; gap: 16px; margin-bottom: 34px }
    .stamp {
      color: white;
      background: #aa452a;
      padding: 7px;
      font: 23px/1.05 KaiTi, serif;
      border-radius: 5px;
      writing-mode: vertical-rl;
      letter-spacing: 2px;
    }
    h1 { font: 500 clamp(32px, 6vw, 60px)/1.2 Georgia, serif; letter-spacing: -0.04em; margin: 0 }
    nav { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px }
    a {
      color: #fffcf4;
      text-decoration: none;
      background: #194b40;
      border-radius: 18px;
      padding: clamp(22px, 4vw, 34px);
      transition: transform .18s;
    }
    a + a { background: #973f29 }
    a:hover { transform: translateY(-4px) }
    a:focus-visible { outline: 3px solid currentColor; outline-offset: -7px }
    .symbol {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      font: 74px/1 KaiTi, STKaiti, serif;
      margin-bottom: 52px;
    }
    .symbol span { font: 30px/1 system-ui, sans-serif }
    h2 { margin: 0; font-size: clamp(21px, 3vw, 27px) }
    p { margin: 8px 0 0; line-height: 1.55; opacity: .9 }
    @media(max-width: 640px) {
      nav { grid-template-columns: 1fr }
      .symbol { font-size: 50px; margin-bottom: 24px }
    }
    @media(prefers-color-scheme: dark) {
      body { background: #101b1a; color: #f7f5ee }
    }
  </style>
</head>
<body>
  <main>
    <header>
      <div class="stamp" lang="zh" aria-hidden="true">??</div>
      <h1>H?n Ng? Studio</h1>
    </header>
    <nav aria-label="Ch?n c?ng c? h?c ti?ng Trung">
      <a href="https://han-ngu-luyen-doc.vercel.app/" target="_blank" rel="noopener">
        <div class="symbol" aria-hidden="true" lang="zh">?<span>?</span></div>
        <h2>Luy?n ??c t? v?ng</h2>
        <p>Nghe t?ng ch?, ??c n?i ti?p v? luy?n ng?t c?u theo c?m.</p>
      </a>
      <a href="https://han-ngu-kiem-tra.vercel.app/" target="_blank" rel="noopener">
        <div class="symbol" aria-hidden="true" lang="zh">?<span>?</span></div>
        <h2>Ki?m tra ti?ng Trung</h2>
        <p>Luy?n t?p theo ??, thi th? v? ?n l?i nh?ng c?u ?? l?m sai.</p>
      </a>
    </nav>
  </main>
</body>
</html>
