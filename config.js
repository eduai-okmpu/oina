// Адрес веб-приложения Apps Script (заканчивается на /exec)
window.OINA_API = 'https://script.google.com/macros/s/AKfycbz1gl5w7R60GyObY1WjhT82hmiBc0Xu0XQGKDANrQl9DOlXZ1pskgUwJMFrfAKcvxTIxQ/exec';
// Эфир делдалдары (MQTT over WebSocket). Олар тек құрылғыларды таныстырады және тікелей арна ашылмаса, шифрланған хабарды жеткізеді
window.OINA_RELAYS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
// Негізгі порттар жабық желіге арналған қосалқы жол (Nostr, 443 порты)
window.OINA_BACKUP = ['wss://relay.primal.net', 'wss://relay.snort.social', 'wss://nos.lol'];
