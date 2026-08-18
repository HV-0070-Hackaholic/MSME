(() => {
  const form = document.getElementById('loginForm');
  const email = document.getElementById('email');
  const password = document.getElementById('password');
  const error = document.getElementById('loginError');
  const translations = {
    en: { welcome: 'Welcome back', title: 'Sign in to your workspace', intro: 'Use your work email and password to continue to the dashboard.', language: 'Language', email: 'Work email', password: 'Password', placeholderEmail: 'you@business.com', placeholderPassword: 'Enter your password', signIn: 'Sign in', security: 'New to MSME BI? ', create: 'Create account', error: 'Enter a valid email and a password with at least 4 characters.' },
    hi: { welcome: 'वापसी पर स्वागत है', title: 'अपने कार्यक्षेत्र में साइन इन करें', intro: 'डैशबोर्ड पर जाने के लिए अपना ईमेल और पासवर्ड दर्ज करें।', language: 'भाषा', email: 'कार्य ईमेल', password: 'पासवर्ड', placeholderEmail: 'you@business.com', placeholderPassword: 'अपना पासवर्ड दर्ज करें', signIn: 'साइन इन करें', security: 'MSME BI में नए हैं? ', create: 'खाता बनाएं', error: 'मान्य ईमेल और कम से कम 4 अक्षरों वाला पासवर्ड दर्ज करें।' },
    te: { welcome: 'తిరిగి స్వాగతం', title: 'మీ వర్క్‌స్పేస్‌లో సైన్ ఇన్ చేయండి', intro: 'డ్యాష్‌బోర్డ్‌కు వెళ్లడానికి మీ ఇమెయిల్ మరియు పాస్‌వర్డ్‌ను నమోదు చేయండి.', language: 'భాష', email: 'వర్క్ ఇమెయిల్', password: 'పాస్‌వర్డ్', placeholderEmail: 'you@business.com', placeholderPassword: 'మీ పాస్‌వర్డ్‌ను నమోదు చేయండి', signIn: 'సైన్ ఇన్ చేయండి', security: 'MSME BIకి కొత్తా? ', create: 'ఖాతా సృష్టించండి', error: 'చెల్లుబాటు అయ్యే ఇమెయిల్ మరియు కనీసం 4 అక్షరాల పాస్‌వర్డ్‌ను నమోదు చేయండి.' }
  };
  const accountLink = document.createElement('p');
  accountLink.className = 'security-note';
  accountLink.innerHTML = 'New to MSME BI? <a href="register.html" style="color:#236fd1;font-weight:700">Create account</a>';
  form.insertAdjacentElement('afterend', accountLink);
  const languageLabel = document.createElement('label');
  languageLabel.htmlFor = 'language';
  languageLabel.textContent = 'Language';
  const language = document.createElement('select');
  language.id = 'language';
  language.style.cssText = 'width:100%;padding:12px 13px;border:1px solid #dbe3ed;border-radius:7px;background:#fff;color:#172236;outline:none';
  language.innerHTML = '<option value="en">English</option><option value="hi">हिंदी</option><option value="te">తెలుగు</option>';
  form.insertBefore(language, form.firstElementChild);
  form.insertBefore(languageLabel, language);
  const applyLanguage = (value) => {
    const text = translations[value] || translations.en;
    document.querySelector('.login-card .eyebrow').textContent = text.welcome;
    document.querySelector('.login-card h2').textContent = text.title;
    document.querySelector('.login-card .muted').textContent = text.intro;
    document.querySelector('label[for="email"]').textContent = text.email;
    document.querySelector('label[for="password"]').textContent = text.password;
    email.placeholder = text.placeholderEmail;
    password.placeholder = text.placeholderPassword;
    document.querySelector('.login-submit').innerHTML = `${text.signIn} <span>→</span>`;
    accountLink.innerHTML = `${text.security}<a href="register.html" style="color:#236fd1;font-weight:700">${text.create}</a>`;
    error.textContent = '';
    localStorage.setItem('msmeBiLanguage', value);
  };
  language.value = localStorage.getItem('msmeBiLanguage') || 'en';
  language.addEventListener('change', (event) => applyLanguage(event.target.value));
  applyLanguage(language.value);
  document.getElementById('togglePassword').addEventListener('click', () => { const visible = password.type === 'text'; password.type = visible ? 'password' : 'text'; document.getElementById('togglePassword').textContent = visible ? 'Show' : 'Hide'; });
  form.addEventListener('submit', (event) => { event.preventDefault(); if (!email.value.trim() || password.value.length < 4) { error.textContent = translations[language.value].error; return; } error.textContent = ''; localStorage.setItem('msmeBiLoggedIn', 'true'); localStorage.setItem('msmeBiUser', email.value.split('@')[0]); window.location.href = 'index.html'; });
})();
