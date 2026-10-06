/**
 * Spotena legal copy — EN / ID. Not a substitute for professional legal review.
 *
 * The platform pivoted from paid Q&A to live-streaming chat, so the
 * document language no longer references wallets, top-ups, or paid messages.
 * What remains is standard SaaS terms + a few clauses specific to ephemeral
 * (non-persistent) chat and YouTube embedding.
 */

export type LegalSection = { title?: string; paragraphs: string[] };

export type LegalDoc = {
  title: string;
  lastUpdated: string;
  sections: LegalSection[];
};

const LAST_UPDATED_EN = 'Last updated: June 18, 2026';
const LAST_UPDATED_ID = 'Terakhir diperbarui: 18 Juni 2026';

export const legalDocuments: Record<'en' | 'id', { terms: LegalDoc; privacy: LegalDoc; cookies: LegalDoc }> = {
  en: {
    terms: {
      title: 'User Agreement',
      lastUpdated: LAST_UPDATED_EN,
      sections: [
        {
          title: '1. About Spotena',
          paragraphs: [
            'Spotena (“we”, “us”, “our”) operates a live-streaming chat platform (the “Services”) that lets streamers embed an existing third-party live broadcast (e.g. a YouTube live video) and host a moderated chat alongside it. By accessing or using Spotena, you agree to this User Agreement.',
            'If you do not agree, do not use the Services.',
          ],
        },
        {
          title: '2. Eligibility & accounts',
          paragraphs: [
            'You must be legally able to enter a binding contract in your jurisdiction. You sign in with Google; you are responsible for activity on your account and for keeping your device secure.',
            'Anyone may watch a stream and read public chat without an account. To send chat messages or to host a stream, you must be signed in. We may suspend or terminate accounts that violate these terms or harm other users or the platform.',
          ],
        },
        {
          title: '3. Streamer (host) responsibilities',
          paragraphs: [
            'When you go live on Spotena, you confirm that you have all necessary rights to the underlying broadcast you embed (including the YouTube video) and to display it in the manner Spotena enables.',
            'You are responsible for the content of your stream, the chat that occurs in your stream, and for using the host controls (including ending the stream) to comply with these terms.',
          ],
        },
        {
          title: '4. Chat content & conduct',
          paragraphs: [
            'You retain rights to chat messages you post, but you grant Spotena a non-exclusive licence to display, transmit, and process them solely to operate the chat in real time. We do not retain chat after a stream ends.',
            'You will not use Spotena for unlawful, harassing, hateful, threatening, sexually exploitative, fraudulent, or harmful activity; to distribute malware; to spam; or to circumvent moderation, rate limits, or security.',
            'Spotena uses two-stage moderation (a wordlist filter and an optional asynchronous AI classifier). Moderation tools are imperfect; messages that pass moderation are not endorsed by Spotena.',
          ],
        },
        {
          title: '5. Ephemeral chat & no retention',
          paragraphs: [
            'Chat is intentionally ephemeral. We do not write live chat messages to a database. When a stream ends, the entire chat room is dropped from server memory and any unrecorded messages are gone — by you, by the host, and by Spotena.',
            'If you want a record of something said in chat, save it yourself before the stream ends. Spotena does not provide chat exports or recovery.',
          ],
        },
        {
          title: '6. Beta & pricing',
          paragraphs: [
            'During beta the Services are provided at no charge. We may charge for hosting streams in the future. Pricing displayed in the product (including any list price shown alongside a discount) is illustrative; the price you actually pay is the price the product confirms at the moment you subscribe.',
            'You are responsible for any taxes that apply to you. We may modify or discontinue features with notice where required.',
          ],
        },
        {
          title: '7. Third-party content',
          paragraphs: [
            'Spotena embeds third-party media (such as YouTube videos) at the host’s direction. Use of those services is governed by the third party’s own terms (e.g. YouTube Terms of Service, Google Privacy Policy). Spotena is not responsible for the underlying broadcast or its availability.',
          ],
        },
        {
          title: '8. Intellectual property',
          paragraphs: [
            'The Spotena name, logo, UI, and software are protected. Do not copy or misuse our branding or code except as allowed by law or written permission.',
          ],
        },
        {
          title: '9. Disclaimers & limitation of liability',
          paragraphs: [
            'The Services are provided “as is” without warranties of any kind to the fullest extent permitted by law. We are not liable for indirect, incidental, special, or consequential damages, or for loss of profits or data, except where liability cannot be excluded by law.',
          ],
        },
        {
          title: '10. Changes & termination',
          paragraphs: [
            'We may modify this Agreement or the Services. Continued use after changes constitutes acceptance where permitted by law. We may suspend or terminate access for breach or risk.',
          ],
        },
        {
          title: '11. Contact',
          paragraphs: [
            'Questions: contact us through the contact options shown on spotena.com (or as we may publish from time to time).',
          ],
        },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      lastUpdated: LAST_UPDATED_EN,
      sections: [
        {
          title: '1. Who we are',
          paragraphs: [
            'Spotena (“we”) respects your privacy. This Policy explains how we collect, use, and share personal information when you use our website and Services.',
          ],
        },
        {
          title: '2. Information we collect',
          paragraphs: [
            'Account & identity: when you sign in with Google, we receive identifiers and profile information Google shares (such as email, name, and profile image) according to your Google settings.',
            'Usage & device: we may collect log data, IP address, browser type, language, and similar diagnostics to secure and improve the Services.',
            'Chat content: chat messages are processed transiently in server memory while a stream is live, only to fan them out to other viewers and to run moderation. We do not write chat messages to a database. They are not retained after the stream ends.',
            'Stream metadata: the title, description, host, YouTube video id, and start/end timestamps of your streams are stored to power the browse list and the host’s history.',
          ],
        },
        {
          title: '3. How we use information',
          paragraphs: [
            'We use information to provide and improve the Services, authenticate users, deliver chat in real time, run moderation (including, when configured, an asynchronous AI classifier provided by HuggingFace), prevent fraud and abuse, comply with law, and communicate with you about the product.',
          ],
        },
        {
          title: '4. Sharing',
          paragraphs: [
            'We may share information with service providers (e.g. hosting, email, analytics, security, AI moderation) who process data on our instructions.',
            'We may disclose information if required by law or to protect rights, safety, and integrity of users and Spotena.',
            'We do not sell your personal information in the conventional sense of “selling” personal data for money.',
          ],
        },
        {
          title: '5. Retention & security',
          paragraphs: [
            'Chat messages are not retained — they live only in process memory while a stream is active and disappear when the stream ends.',
            'Account data is retained for as long as your account is active and as required by law. We use reasonable technical and organisational measures to protect data; no method is 100% secure.',
          ],
        },
        {
          title: '6. Your rights',
          paragraphs: [
            'Depending on your location, you may have rights to access, correct, delete, or restrict processing of your personal data, or to object to certain processing. Contact us to exercise rights; we may verify your request. Note that chat messages are not retained, so we cannot provide a transcript of past chats.',
          ],
        },
        {
          title: '7. International transfers',
          paragraphs: [
            'If we process data across borders, we take steps consistent with applicable law to protect the information.',
          ],
        },
        {
          title: '8. Children',
          paragraphs: [
            'Spotena is not directed at children under the age required by law in your country. Do not use the Services if you are not old enough.',
          ],
        },
        {
          title: '9. Changes',
          paragraphs: [
            'We may update this Policy. We will post the updated version and adjust the “last updated” date.',
          ],
        },
      ],
    },
    cookies: {
      title: 'Cookie Policy',
      lastUpdated: LAST_UPDATED_EN,
      sections: [
        {
          title: '1. What are cookies?',
          paragraphs: [
            'Cookies and similar technologies are small files or identifiers stored on your device. They help websites remember preferences, keep you signed in, and understand how services are used.',
          ],
        },
        {
          title: '2. How Spotena uses cookies',
          paragraphs: [
            'Essential: required for sign-in, session management, and security.',
            'Preferences: remember settings such as language.',
            'Analytics (if enabled): help us understand usage in aggregate to improve performance and reliability.',
          ],
        },
        {
          title: '3. Third parties',
          paragraphs: [
            'When you use “Sign in with Google”, Google’s services may set or read cookies according to Google’s policies. The embedded YouTube player may also set cookies for video playback. We do not control third-party cookies.',
          ],
        },
        {
          title: '4. Your choices',
          paragraphs: [
            'You can control cookies through your browser settings (block, delete, or alert). Blocking essential cookies may affect how Spotena works.',
          ],
        },
        {
          title: '5. Updates',
          paragraphs: [
            'We may update this Cookie Policy. Check this page periodically for changes.',
          ],
        },
      ],
    },
  },
  id: {
    terms: {
      title: 'Perjanjian Pengguna',
      lastUpdated: LAST_UPDATED_ID,
      sections: [
        {
          title: '1. Tentang Spotena',
          paragraphs: [
            'Spotena (“kami”) menyediakan platform live chat untuk streaming langsung (“Layanan”). Streamer menyematkan siaran langsung pihak ketiga (mis. YouTube Live) dan menjalankan chat yang dimoderasi di sampingnya. Dengan mengakses atau menggunakan Spotena, Anda menyetujui Perjanjian Pengguna ini.',
            'Jika Anda tidak setuju, mohon tidak menggunakan Layanan.',
          ],
        },
        {
          title: '2. Kelayakan & akun',
          paragraphs: [
            'Anda harus cakap secara hukum untuk mengikat kontrak di yurisdiksi Anda. Anda masuk dengan Google; Anda bertanggung jawab atas aktivitas di akun Anda dan keamanan perangkat Anda.',
            'Siapa pun boleh menonton siaran dan membaca chat publik tanpa akun. Untuk mengirim pesan chat atau menjadi host siaran, Anda harus masuk. Kami dapat menangguhkan atau menghentikan akun yang melanggar ketentuan ini atau merugikan pengguna lain atau platform.',
          ],
        },
        {
          title: '3. Tanggung jawab streamer (host)',
          paragraphs: [
            'Saat Anda mulai live di Spotena, Anda menyatakan memiliki seluruh hak yang diperlukan atas siaran yang disematkan (termasuk video YouTube) dan untuk menampilkannya melalui cara yang difasilitasi Spotena.',
            'Anda bertanggung jawab atas konten siaran, chat yang berlangsung dalam siaran Anda, dan penggunaan kontrol host (termasuk mengakhiri siaran) sesuai ketentuan ini.',
          ],
        },
        {
          title: '4. Konten & perilaku chat',
          paragraphs: [
            'Anda tetap memiliki hak atas pesan chat yang Anda kirim, tetapi Anda memberikan kepada Spotena lisensi non-eksklusif untuk menampilkan, mengirim, dan memproses pesan tersebut semata-mata untuk menjalankan chat secara real-time. Kami tidak menyimpan chat setelah siaran berakhir.',
            'Anda tidak akan menggunakan Spotena untuk aktivitas melawan hukum, pelecehan, kebencian, ancaman, eksploitasi seksual, penipuan, atau merugikan; menyebarkan malware; spam; atau menghindari moderasi, batas kecepatan, dan keamanan.',
            'Spotena menggunakan moderasi dua tahap (filter kata + klasifikator AI asinkron opsional). Moderasi tidak sempurna; pesan yang lolos moderasi bukan berarti didukung Spotena.',
          ],
        },
        {
          title: '5. Chat sementara & tidak disimpan',
          paragraphs: [
            'Chat dirancang sementara. Kami tidak menulis pesan chat live ke database. Saat siaran berakhir, seluruh ruang chat dihapus dari memori server dan pesan yang tidak Anda simpan ikut hilang — bagi Anda, bagi host, dan bagi Spotena.',
            'Jika Anda ingin menyimpan sesuatu yang dikatakan di chat, simpan sendiri sebelum siaran selesai. Spotena tidak menyediakan ekspor atau pemulihan chat.',
          ],
        },
        {
          title: '6. Beta & harga',
          paragraphs: [
            'Selama beta, Layanan disediakan tanpa biaya. Di kemudian hari kami dapat mengenakan biaya untuk hosting siaran. Harga yang ditampilkan di produk (termasuk harga normal yang ditampilkan di samping diskon) bersifat ilustratif; harga yang Anda bayarkan adalah harga yang dikonfirmasi produk pada saat Anda berlangganan.',
            'Anda bertanggung jawab atas pajak yang berlaku. Kami dapat memodifikasi atau menghentikan fitur dengan pemberitahuan bila diwajibkan.',
          ],
        },
        {
          title: '7. Konten pihak ketiga',
          paragraphs: [
            'Spotena menyematkan media pihak ketiga (mis. video YouTube) atas arahan host. Penggunaan layanan tersebut tunduk pada ketentuan pihak ketiga (mis. Ketentuan Layanan YouTube, Kebijakan Privasi Google). Spotena tidak bertanggung jawab atas siaran yang mendasarinya atau ketersediaannya.',
          ],
        },
        {
          title: '8. Kekayaan intelektual',
          paragraphs: [
            'Nama, logo, antarmuka, dan perangkat lunak Spotena dilindungi. Dilarang menyalin atau menyalahgunakan merek atau kode kami kecuali diizinkan hukum atau izin tertulis.',
          ],
        },
        {
          title: '9. Penafian & batas tanggung jawab',
          paragraphs: [
            'Layanan disediakan “sebagaimana adanya” tanpa jaminan apa pun sejauh diizinkan oleh hukum. Kami tidak bertanggung jawab atas kerugian tidak langsung, insidental, khusus, atau konsekuensial, atau kehilangan keuntungan atau data, kecuali jika tanggung jawab tidak dapat dikecualikan menurut hukum.',
          ],
        },
        {
          title: '10. Perubahan & penghentian',
          paragraphs: [
            'Kami dapat mengubah Perjanjian ini atau Layanan. Penggunaan berkelanjutan setelah perubahan dianggap penerimaan sejauh diizinkan hukum. Kami dapat menangguhkan atau menghentikan akses karena pelanggaran atau risiko.',
          ],
        },
        {
          title: '11. Kontak',
          paragraphs: [
            'Pertanyaan: hubungi kami melalui saluran yang tercantum di spotena.com (atau sebagaimana kami umumkan dari waktu ke waktu).',
          ],
        },
      ],
    },
    privacy: {
      title: 'Kebijakan Privasi',
      lastUpdated: LAST_UPDATED_ID,
      sections: [
        {
          title: '1. Siapa kami',
          paragraphs: [
            'Spotena (“kami”) menghormati privasi Anda. Kebijakan ini menjelaskan bagaimana kami mengumpulkan, menggunakan, dan membagikan informasi pribadi ketika Anda menggunakan situs dan Layanan kami.',
          ],
        },
        {
          title: '2. Informasi yang kami kumpulkan',
          paragraphs: [
            'Akun & identitas: saat Anda masuk dengan Google, kami menerima pengidentifikasi dan informasi profil yang Google bagikan (seperti email, nama, dan gambar profil) sesuai pengaturan Google Anda.',
            'Penggunaan & perangkat: kami dapat mengumpulkan data log, alamat IP, jenis browser, bahasa, dan diagnostik serupa untuk mengamankan dan meningkatkan Layanan.',
            'Konten chat: pesan chat hanya diproses sementara di memori server selama siaran berlangsung, semata untuk disalurkan ke viewer lain dan untuk moderasi. Kami tidak menulis pesan chat ke database. Pesan tidak disimpan setelah siaran selesai.',
            'Metadata siaran: judul, deskripsi, host, ID video YouTube, serta waktu mulai/akhir siaran disimpan untuk mendukung daftar siaran dan riwayat host.',
          ],
        },
        {
          title: '3. Cara kami menggunakan informasi',
          paragraphs: [
            'Kami menggunakan informasi untuk menyediakan dan meningkatkan Layanan, mengautentikasi pengguna, mengirimkan chat secara real-time, menjalankan moderasi (termasuk, jika diaktifkan, klasifikator AI asinkron dari HuggingFace), mencegah penipuan dan penyalahgunaan, mematuhi hukum, dan berkomunikasi dengan Anda tentang produk.',
          ],
        },
        {
          title: '4. Pembagian',
          paragraphs: [
            'Kami dapat membagikan informasi kepada penyedia layanan (mis. hosting, email, analitik, keamanan, moderasi AI) yang memproses data atas instruksi kami.',
            'Kami dapat mengungkapkan informasi jika diwajibkan oleh hukum atau untuk melindungi hak, keselamatan, dan integritas pengguna serta Spotena.',
            'Kami tidak menjual informasi pribadi Anda dalam arti “menjual” data pribadi untuk uang.',
          ],
        },
        {
          title: '5. Penyimpanan & keamanan',
          paragraphs: [
            'Pesan chat tidak disimpan — hanya berada di memori proses selama siaran aktif dan hilang saat siaran berakhir.',
            'Data akun disimpan selama akun Anda aktif dan sesuai ketentuan hukum. Kami menerapkan langkah teknis dan organisasi yang wajar untuk melindungi data; tidak ada metode yang 100% aman.',
          ],
        },
        {
          title: '6. Hak Anda',
          paragraphs: [
            'Tergantung lokasi Anda, Anda dapat memiliki hak untuk mengakses, memperbaiki, menghapus, atau membatasi pemrosesan data pribadi Anda, atau menolak pemrosesan tertentu. Hubungi kami untuk menggunakan hak; kami dapat memverifikasi permintaan Anda. Karena pesan chat tidak disimpan, kami tidak dapat menyediakan transkrip chat masa lalu.',
          ],
        },
        {
          title: '7. Transfer internasional',
          paragraphs: [
            'Jika kami memproses data lintas negara, kami mengambil langkah yang selaras dengan hukum yang berlaku untuk melindungi informasi.',
          ],
        },
        {
          title: '8. Anak-anak',
          paragraphs: [
            'Spotena tidak ditujukan untuk anak di bawah umur menurut hukum di negara Anda. Jangan menggunakan Layanan jika Anda belum cukup umur.',
          ],
        },
        {
          title: '9. Perubahan',
          paragraphs: [
            'Kami dapat memperbarui Kebijakan ini. Kami akan memposting versi terbaru dan memperbarui tanggal “terakhir diperbarui”.',
          ],
        },
      ],
    },
    cookies: {
      title: 'Kebijakan Cookie',
      lastUpdated: LAST_UPDATED_ID,
      sections: [
        {
          title: '1. Apa itu cookie?',
          paragraphs: [
            'Cookie dan teknologi serupa adalah berkas atau pengidentifikasi kecil yang disimpan di perangkat Anda. Cookie membantu situs mengingat preferensi, menjaga sesi masuk, dan memahami penggunaan layanan.',
          ],
        },
        {
          title: '2. Bagaimana Spotena menggunakan cookie',
          paragraphs: [
            'Esensial: diperlukan untuk login, manajemen sesi, dan keamanan.',
            'Preferensi: mengingat pengaturan seperti bahasa.',
            'Analitik (jika diaktifkan): membantu kami memahami penggunaan secara agregat untuk meningkatkan kinerja dan keandalan.',
          ],
        },
        {
          title: '3. Pihak ketiga',
          paragraphs: [
            'Saat Anda menggunakan “Masuk dengan Google”, layanan Google dapat menetapkan atau membaca cookie sesuai kebijakan Google. Pemutar YouTube yang disematkan juga dapat menetapkan cookie untuk pemutaran video. Kami tidak mengontrol cookie pihak ketiga.',
          ],
        },
        {
          title: '4. Pilihan Anda',
          paragraphs: [
            'Anda dapat mengontrol cookie melalui pengaturan browser (memblokir, menghapus, atau memperingatkan). Memblokir cookie esensial dapat memengaruhi cara kerja Spotena.',
          ],
        },
        {
          title: '5. Pembaruan',
          paragraphs: [
            'Kami dapat memperbarui Kebijakan Cookie ini. Periksa halaman ini secara berkala.',
          ],
        },
      ],
    },
  },
};

export type LegalKind = 'terms' | 'privacy' | 'cookies';

export const legalPathToKind: Record<string, LegalKind> = {
  'user-agreement': 'terms',
  privacy: 'privacy',
  cookies: 'cookies',
};
