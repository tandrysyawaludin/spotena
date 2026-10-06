export type GuideLocale = 'en' | 'id' | 'ja';

export interface FeatureGuide {
  id: string;
  title: string;
  audience: string;
  summary: string;
  steps: string[];
  notes: string[];
}

export const guideIntro: Record<GuideLocale, { heading: string; lede: string; stepsLabel: string }> = {
  en: {
    heading: 'How to use each feature',
    lede: 'The homepage is the overview. These steps are the exact clicks for every feature on Spotena.',
    stepsLabel: 'Full steps',
  },
  id: {
    heading: 'Cara memakai setiap fitur',
    lede: 'Beranda hanya ringkasan. Langkah di bawah ini adalah klik yang sebenarnya untuk setiap fitur Spotena.',
    stepsLabel: 'Langkah lengkap',
  },
  ja: {
    heading: '各機能の使い方',
    lede: 'ホームページは概要です。ここにある手順が、Spotena の各機能で実際に押す操作です。',
    stepsLabel: '詳しい手順',
  },
};

const en: FeatureGuide[] = [
  {
    id: 'accounts',
    title: 'Create an account',
    audience: 'Everyone',
    summary:
      'You pick influencer if you are a creator, or brand if you want to request rate cards. Sign-in is Google, or email and a password.',
    steps: [
      'Open Sign up.',
      'Choose influencer or brand. You can hold both roles later and switch them from the account menu.',
      'Continue with Google, or register with your email and a password.',
      'If you used email, open the confirmation link in that inbox before you request a rate card.',
      'After you are signed in, open the round account menu at the top right. Creator tools and Brand tools live in different workspaces. If you have both, use the Creator / Brand switch.',
    ],
    notes: [
      'A brand cannot send a rate-card request until the email is confirmed and the account is active.',
    ],
  },
  {
    id: 'channel',
    title: 'Your public channel page',
    audience: 'Influencers',
    summary:
      'Every creator gets a page at spotena.com/username. Fans can open it when you are live or offline. Your prices are not on this page.',
    steps: [
      'Open the account menu and choose Profile.',
      'Set your username, bio, and photo, then save. The username is the last part of your public link.',
      'On the same profile page, use Profile page style to set colors, button style, card style, animations, and a background image.',
      'Copy spotena.com/your-username into your social bio and your YouTube description.',
    ],
    notes: [
      'When you go live, that same page shows the YouTube video and the chat. When you are offline, it stays up as your profile.',
    ],
  },
  {
    id: 'rate-cards',
    title: 'Rate cards',
    audience: 'Influencers',
    summary:
      'A rate card is your private price list: packages, platforms, and prices. A brand sees it only after you approve their request.',
    steps: [
      'Open the account menu and choose Rate cards.',
      'Choose Use Spotena Template, or Start from Blank.',
      'Name the card, pick a currency, and write About you.',
      'Under Packages & pricing, add each offer: package name, platform, what is included, quantity, days, and price.',
      'Save. The card stays a draft until you press Publish.',
      'Use Duplicate to copy a card, or Archive when you no longer offer it.',
    ],
    notes: [
      'Only a published card can be shared. A draft cannot be attached to a request.',
      'The public channel page does not list these prices.',
    ],
  },
  {
    id: 'brand-profile',
    title: 'Brand profile and email',
    audience: 'Brands',
    summary:
      'Creators read your company profile when they decide whether to share a rate card. Your email has to be confirmed first.',
    steps: [
      'Sign in as a brand. If the dashboard says to verify your email, open the confirmation link or press Resend verification email.',
      'Open the account menu and choose Brand profile.',
      'Fill in the brand name, legal company name, business type, industry, and company description. Website, phone, size, and location are there too.',
      'Save. That profile is what the creator sees with your request.',
    ],
    notes: [],
  },
  {
    id: 'verification',
    title: 'Company verification',
    audience: 'Brands',
    summary:
      'Get Verified is a separate review of your company documents. Creators can see the status on your request.',
    steps: [
      'Open the account menu, choose Dashboard, then Get Verified.',
      'Enter the legal company name, trade name, business type, registered address, website, and authorized representative.',
      'Paste one document URL per line. These are links to proof you host yourself, such as a registration document.',
      'Press Submit Verification. The status becomes pending review until an admin accepts or rejects it.',
    ],
    notes: [
      'You can request a rate card once your email is confirmed and the account is active. Verification is how you show the company documents, and the creator sees that status.',
    ],
  },
  {
    id: 'request',
    title: 'Request a rate card',
    audience: 'Brands',
    summary:
      'You ask from the creator’s public page. They choose whether to share a published rate card.',
    steps: [
      'Open spotena.com/username for that creator.',
      'Sign in with the brand workspace.',
      'Write the campaign brief: what you want produced, the platform, and the timing.',
      'Press Request Rate Card.',
      'Track it from the account menu under Requests. While it is pending you can cancel it.',
      'After the creator approves, open the request and use Download rate card to read the prices.',
    ],
    notes: [],
  },
  {
    id: 'approve',
    title: 'Approve or decline a request',
    audience: 'Influencers',
    summary:
      'Incoming requests show the brand and the campaign brief. You pick which published rate card to share, or you decline.',
    steps: [
      'Open the account menu and choose Requests. The same list is linked as Incoming Requests on the rate card page.',
      'Read the campaign brief and the brand’s company profile.',
      'Select a published rate card.',
      'Press Approve & share, or Decline.',
    ],
    notes: [
      'If you have no published card, publish one before you approve. The button tells you when that is required.',
    ],
  },
  {
    id: 'contract',
    title: 'The collaboration contract',
    audience: 'Both sides',
    summary:
      'After a rate card is approved, the brand releases a contract. The creator reviews the terms, then both people sign.',
    steps: [
      'The brand opens the approved request and presses Release contract. That builds the agreement from the campaign brief and the shared rate card.',
      'The creator opens Review contract and reads the brief and the rate card terms.',
      'The creator presses Accept terms, Request changes with a written note, or Decline contract.',
      'If changes were requested, the brand revises and presses Revise & re-release, or presses End process.',
      'After the terms are accepted, the brand signs, then the creator signs. You draw the signature on the contract page.',
      'When both have signed, the contract is executed. The page shows a SHA-256 fingerprint so you can check the document still matches what was signed.',
    ],
    notes: [
      'Either side can end the process before it is finished. That marks the contract ended. A new contract can be released afterward.',
      'Signature history is under Signatures in the account menu.',
    ],
  },
  {
    id: 'delivery',
    title: 'Deliver the work',
    audience: 'Both sides, after both have signed',
    summary:
      'The creator submits the work, the brand reviews a preview, then uploads payment proof. Spotena does not hold the money. The clean file opens after the creator confirms payment.',
    steps: [
      'The creator submits the deliverable as a photo, a video, or a file, with a title and a note for the brand.',
      'Photos and videos are shown to the brand as a watermarked preview. A plain file is the file you uploaded.',
      'The brand presses Accept preview, or Request changes and describes what to fix. The creator can submit again.',
      'After the preview is accepted, the brand presses Upload payment proof. Pay the creator directly, then upload the proof.',
      'The creator presses Confirm payment received after the money arrives.',
      'The final photo or video, without the watermark, becomes available. Press Mark collaboration complete when you are done.',
    ],
    notes: [
      'Spotena records the proof and the files. The payment itself happens between the brand and the creator.',
    ],
  },
  {
    id: 'live',
    title: 'Go live with YouTube',
    audience: 'Influencers',
    summary:
      'You keep broadcasting on YouTube. Spotena embeds that video on your channel page and puts moderated chat beside it.',
    steps: [
      'Start the live broadcast on YouTube and copy the video URL. A watch link, a youtu.be link, a youtube.com/live link, an embed link, or the 11-character video id all work.',
      'On Spotena, open the account menu, choose Live, then Go Live.',
      'Enter a title, an optional description, paste the YouTube URL, and press Go live now.',
      'Share spotena.com/your-username. Viewers watch the video and the chat on that page. Anyone can also browse who is live at spotena.com/live.',
      'When you finish, press End stream on Spotena. Ending the broadcast on YouTube does not end the Spotena stream by itself.',
    ],
    notes: [
      'You can have one live stream at a time.',
    ],
  },
  {
    id: 'chat',
    title: 'Chat moderation',
    audience: 'Hosts and viewers',
    summary:
      'Anyone can watch. A viewer signs in to send a message. The host and signed-in viewers can hide scam phrases for the whole room.',
    steps: [
      'On your profile, Chat moderation words are phrases you always want blocked in your live chat. Add a word or phrase and it applies to your streams.',
      'During a stream, hover a message and use the shield to submit a scam phrase. A short piece such as xyz also matches splits like x . y . z, X-Y-Z, and x_y_z.',
      'Matching messages are replaced with “blocked”, including ones already in the chat. Each viewer can add up to 10 phrases per stream. The host can remove any of them.',
      'The host’s Allowed in chat boxes turn off alphabet, numbers, symbols, or emoji. Untick a box to reject messages that contain those characters. The host’s own messages skip that rule.',
      'A message can also be rejected for a blocked phrase, for all-caps shouting, for being longer than 500 characters, or for sending about five messages in a few seconds.',
    ],
    notes: [
      'The stream’s contributed phrase list resets when the stream ends. Words you saved on your profile stay.',
      'When AI moderation is enabled for the site, a toxic message can be removed after it is posted. The chat header shows when that check is on.',
    ],
  },
];

const id: FeatureGuide[] = [
  {
    id: 'accounts',
    title: 'Buat akun',
    audience: 'Semua orang',
    summary:
      'Pilih influencer jika Anda kreator, atau brand jika Anda ingin meminta rate card. Masuk lewat Google, atau email dan kata sandi.',
    steps: [
      'Buka Daftar.',
      'Pilih influencer atau brand. Nanti Anda bisa memegang kedua peran dan beralih dari menu akun.',
      'Lanjutkan dengan Google, atau daftar dengan email dan kata sandi.',
      'Jika memakai email, buka tautan konfirmasi di kotak masuk sebelum meminta rate card.',
      'Setelah masuk, buka menu akun bulat di kanan atas. Alat kreator dan alat brand ada di workspace yang berbeda. Jika Anda punya keduanya, pakai sakelar Creator / Brand.',
    ],
    notes: [
      'Brand tidak bisa mengirim permintaan rate card sebelum email dikonfirmasi dan akun berstatus aktif.',
    ],
  },
  {
    id: 'channel',
    title: 'Halaman channel publik',
    audience: 'Influencer',
    summary:
      'Setiap kreator mendapat halaman di spotena.com/username. Penonton bisa membukanya saat Anda live maupun offline. Harga tidak ada di halaman ini.',
    steps: [
      'Buka menu akun dan pilih Profil.',
      'Isi username, bio, dan foto, lalu simpan. Username adalah bagian akhir tautan publik Anda.',
      'Di halaman profil yang sama, pakai Gaya halaman profil untuk warna, gaya tombol, gaya kartu, animasi, dan gambar latar.',
      'Salin spotena.com/username-Anda ke bio media sosial dan deskripsi YouTube.',
    ],
    notes: [
      'Saat Anda live, halaman yang sama menampilkan video YouTube dan chat. Saat offline, halaman itu tetap menjadi profil Anda.',
    ],
  },
  {
    id: 'rate-cards',
    title: 'Rate card',
    audience: 'Influencer',
    summary:
      'Rate card adalah daftar harga privat: paket, platform, dan harga. Brand melihatnya hanya setelah Anda menyetujui permintaan mereka.',
    steps: [
      'Buka menu akun dan pilih Rate cards.',
      'Pilih Use Spotena Template, atau Start from Blank.',
      'Beri nama kartu, pilih mata uang, dan tulis About you.',
      'Di Packages & pricing, tambahkan setiap penawaran: nama paket, platform, isi paket, jumlah, hari, dan harga.',
      'Simpan. Kartu tetap draft sampai Anda menekan Publish.',
      'Pakai Duplicate untuk menyalin kartu, atau Archive jika Anda tidak lagi menawarkannya.',
    ],
    notes: [
      'Hanya kartu yang sudah Publish yang bisa dibagikan. Draft tidak bisa dilampirkan ke permintaan.',
      'Halaman channel publik tidak mencantumkan harga ini.',
    ],
  },
  {
    id: 'brand-profile',
    title: 'Profil brand dan email',
    audience: 'Brand',
    summary:
      'Kreator membaca profil perusahaan Anda saat memutuskan apakah rate card dibagikan. Email harus dikonfirmasi lebih dulu.',
    steps: [
      'Masuk sebagai brand. Jika dasbor meminta verifikasi email, buka tautan konfirmasi atau tekan Resend verification email.',
      'Buka menu akun dan pilih Brand profile.',
      'Isi nama brand, nama legal perusahaan, jenis usaha, industri, dan deskripsi perusahaan. Situs, telepon, ukuran, dan lokasi juga ada di sana.',
      'Simpan. Profil itulah yang dilihat kreator bersama permintaan Anda.',
    ],
    notes: [],
  },
  {
    id: 'verification',
    title: 'Verifikasi perusahaan',
    audience: 'Brand',
    summary:
      'Get Verified adalah peninjauan terpisah atas dokumen perusahaan. Kreator bisa melihat statusnya pada permintaan Anda.',
    steps: [
      'Buka menu akun, pilih Dashboard, lalu Get Verified.',
      'Isi nama legal perusahaan, nama dagang, jenis usaha, alamat terdaftar, situs, dan perwakilan yang berwenang.',
      'Tempel satu URL dokumen per baris. Itu tautan ke bukti yang Anda simpan sendiri, misalnya dokumen pendaftaran.',
      'Tekan Submit Verification. Status menjadi pending review sampai admin menerima atau menolaknya.',
    ],
    notes: [
      'Anda bisa meminta rate card setelah email dikonfirmasi dan akun aktif. Verifikasi menunjukkan dokumen perusahaan, dan kreator melihat status itu.',
    ],
  },
  {
    id: 'request',
    title: 'Minta rate card',
    audience: 'Brand',
    summary:
      'Anda meminta dari halaman publik kreator. Mereka yang memilih apakah rate card yang sudah dipublikasikan dibagikan.',
    steps: [
      'Buka spotena.com/username kreator itu.',
      'Masuk dengan workspace brand.',
      'Tulis ringkasan kampanye: apa yang ingin diproduksi, platform, dan waktunya.',
      'Tekan Request Rate Card.',
      'Pantau dari menu akun di Requests. Selama masih pending, Anda bisa membatalkannya.',
      'Setelah kreator menyetujui, buka permintaan itu dan pakai Download rate card untuk membaca harga.',
    ],
    notes: [],
  },
  {
    id: 'approve',
    title: 'Setujui atau tolak permintaan',
    audience: 'Influencer',
    summary:
      'Permintaan masuk menampilkan brand dan ringkasan kampanye. Anda memilih rate card yang sudah dipublikasikan, atau menolak.',
    steps: [
      'Buka menu akun dan pilih Requests. Daftar yang sama tertaut sebagai Incoming Requests di halaman rate card.',
      'Baca ringkasan kampanye dan profil perusahaan brand.',
      'Pilih rate card yang sudah Publish.',
      'Tekan Approve & share, atau Decline.',
    ],
    notes: [
      'Jika belum ada kartu yang dipublikasikan, publikasikan dulu sebelum menyetujui. Tombolnya memberi tahu jika itu diperlukan.',
    ],
  },
  {
    id: 'contract',
    title: 'Kontrak kolaborasi',
    audience: 'Kedua pihak',
    summary:
      'Setelah rate card disetujui, brand merilis kontrak. Kreator meninjau syaratnya, lalu keduanya menandatangani.',
    steps: [
      'Brand membuka permintaan yang disetujui dan menekan Release contract. Perjanjian itu disusun dari ringkasan kampanye dan rate card yang dibagikan.',
      'Kreator membuka Review contract dan membaca ringkasan serta syarat rate card.',
      'Kreator menekan Accept terms, Request changes dengan catatan tertulis, atau Decline contract.',
      'Jika ada permintaan perubahan, brand merevisi lalu menekan Revise & re-release, atau menekan End process.',
      'Setelah syarat diterima, brand menandatangani, lalu kreator menandatangani. Tanda tangan digambar di halaman kontrak.',
      'Ketika keduanya sudah menandatangani, kontrak dilaksanakan. Halaman menampilkan sidik jari SHA-256 supaya Anda bisa memeriksa dokumennya masih sama dengan yang ditandatangani.',
    ],
    notes: [
      'Salah satu pihak bisa mengakhiri proses sebelum selesai. Itu menandai kontrak berakhir. Kontrak baru bisa dirilis sesudahnya.',
      'Riwayat tanda tangan ada di Signatures pada menu akun.',
    ],
  },
  {
    id: 'delivery',
    title: 'Kirim hasil kerja',
    audience: 'Kedua pihak, setelah keduanya menandatangani',
    summary:
      'Kreator mengirim hasil kerja, brand meninjau pratinjau, lalu mengunggah bukti pembayaran. Spotena tidak menyimpan uangnya. Berkas bersih terbuka setelah kreator mengonfirmasi pembayaran.',
    steps: [
      'Kreator mengirim hasil sebagai foto, video, atau berkas, dengan judul dan catatan untuk brand.',
      'Foto dan video ditampilkan ke brand sebagai pratinjau ber-watermark. Berkas biasa adalah berkas yang Anda unggah.',
      'Brand menekan Accept preview, atau Request changes dan menjelaskan yang harus diperbaiki. Kreator bisa mengirim ulang.',
      'Setelah pratinjau diterima, brand menekan Upload payment proof. Bayar kreator secara langsung, lalu unggah buktinya.',
      'Kreator menekan Confirm payment received setelah uang masuk.',
      'Foto atau video akhir, tanpa watermark, menjadi tersedia. Tekan Mark collaboration complete saat selesai.',
    ],
    notes: [
      'Spotena mencatat bukti dan berkas. Pembayarannya terjadi antara brand dan kreator.',
    ],
  },
  {
    id: 'live',
    title: 'Siaran live dengan YouTube',
    audience: 'Influencer',
    summary:
      'Anda tetap siaran di YouTube. Spotena menanamkan video itu di halaman channel dan menaruh chat termoderasi di sampingnya.',
    steps: [
      'Mulai siaran live di YouTube dan salin URL videonya. Tautan watch, youtu.be, youtube.com/live, tautan embed, atau ID video 11 karakter semuanya bisa dipakai.',
      'Di Spotena, buka menu akun, pilih Live, lalu Go Live.',
      'Isi judul, deskripsi opsional, tempel URL YouTube, lalu tekan Go live now.',
      'Bagikan spotena.com/username-Anda. Penonton menonton video dan chat di halaman itu. Siapa pun juga bisa melihat siapa yang sedang live di spotena.com/live.',
      'Saat selesai, tekan End stream di Spotena. Mengakhiri siaran di YouTube saja tidak mengakhiri stream Spotena.',
    ],
    notes: [
      'Anda bisa punya satu stream live pada satu waktu.',
    ],
  },
  {
    id: 'chat',
    title: 'Moderasi chat',
    audience: 'Host dan penonton',
    summary:
      'Siapa pun boleh menonton. Penonton masuk untuk mengirim pesan. Host dan penonton yang sudah masuk bisa menyembunyikan frasa scam untuk seluruh ruangan.',
    steps: [
      'Di profil Anda, Chat moderation words adalah frasa yang selalu ingin Anda blokir di live chat. Tambahkan kata atau frasa dan itu berlaku untuk siaran Anda.',
      'Selama siaran, arahkan kursor ke pesan dan pakai ikon perisai untuk mengirim frasa scam. Potongan pendek seperti xyz juga cocok dengan pemisahan seperti x . y . z, X-Y-Z, dan x_y_z.',
      'Pesan yang cocok diganti menjadi “blocked”, termasuk yang sudah ada di chat. Setiap penonton bisa menambah hingga 10 frasa per siaran. Host bisa menghapus frasa mana pun.',
      'Kotak Allowed in chat milik host mematikan huruf, angka, simbol, atau emoji. Hapus centang untuk menolak pesan yang memuat karakter itu. Pesan host sendiri tidak kena aturan itu.',
      'Pesan juga bisa ditolak karena frasa yang diblokir, karena huruf besar semua, karena lebih panjang dari 500 karakter, atau karena mengirim sekitar lima pesan dalam beberapa detik.',
    ],
    notes: [
      'Daftar frasa yang disumbangkan selama siaran direset saat siaran berakhir. Kata yang Anda simpan di profil tetap ada.',
      'Jika moderasi AI diaktifkan untuk situs ini, pesan toksik bisa dihapus setelah terkirim. Header chat menunjukkan saat pemeriksaan itu menyala.',
    ],
  },
];

const ja: FeatureGuide[] = [
  {
    id: 'accounts',
    title: 'アカウントを作る',
    audience: '全員',
    summary:
      'クリエイターなら influencer、レートカードを依頼するなら brand を選びます。ログインは Google、またはメールとパスワードです。',
    steps: [
      'Sign up を開きます。',
      'influencer か brand を選びます。あとから両方の役割を持ち、アカウントメニューで切り替えられます。',
      'Google で続けるか、メールとパスワードで登録します。',
      'メールを使った場合は、レートカードを依頼する前に受信箱の確認リンクを開きます。',
      'ログイン後、右上の丸いアカウントメニューを開きます。クリエイター用とブランド用は別のワークスペースです。両方あるときは Creator / Brand の切り替えを使います。',
    ],
    notes: [
      'ブランドは、メールが確認され、アカウントが有効になるまでレートカードを依頼できません。',
    ],
  },
  {
    id: 'channel',
    title: '公開チャンネルページ',
    audience: 'インフルエンサー',
    summary:
      'クリエイターごとに spotena.com/username のページがあります。ライブ中でもオフラインでも開けます。料金はこのページに出ません。',
    steps: [
      'アカウントメニューから Profile を開きます。',
      'ユーザー名、自己紹介、写真を設定して保存します。ユーザー名が公開リンクの末尾になります。',
      '同じプロフィールページの Profile page style で、色、ボタン、カード、アニメーション、背景画像を設定します。',
      'spotena.com/あなたのユーザー名 を、SNS のプロフィールと YouTube の説明欄に置きます。',
    ],
    notes: [
      'ライブ配信を始めると、同じページに YouTube の動画とチャットが出ます。オフラインのときはプロフィールのまま残ります。',
    ],
  },
  {
    id: 'rate-cards',
    title: 'レートカード',
    audience: 'インフルエンサー',
    summary:
      'レートカードは非公開の料金表です。パッケージ、媒体、料金を書きます。ブランドが見られるのは、依頼を承認したあとだけです。',
    steps: [
      'アカウントメニューから Rate cards を開きます。',
      'Use Spotena Template か Start from Blank を選びます。',
      'カード名、通貨、About you を記入します。',
      'Packages & pricing で、パッケージ名、媒体、内容、数量、日数、料金を追加します。',
      '保存します。Publish を押すまで下書きのままです。',
      'コピーするときは Duplicate、提供をやめるときは Archive を使います。',
    ],
    notes: [
      '共有できるのは公開済みのカードだけです。下書きは依頼に付けられません。',
      '公開チャンネルページにはこの料金は出ません。',
    ],
  },
  {
    id: 'brand-profile',
    title: 'ブランドプロフィールとメール',
    audience: 'ブランド',
    summary:
      'クリエイターは、レートカードを共有するか決めるときに会社プロフィールを読みます。先にメール確認が必要です。',
    steps: [
      'ブランドとしてログインします。ダッシュボードがメール確認を求めたら、確認リンクを開くか Resend verification email を押します。',
      'アカウントメニューから Brand profile を開きます。',
      'ブランド名、法人名、事業種別、業種、会社説明を記入します。サイト、電話、規模、所在地もあります。',
      '保存します。依頼と一緒にクリエイターへ見えるのはこのプロフィールです。',
    ],
    notes: [],
  },
  {
    id: 'verification',
    title: '会社確認',
    audience: 'ブランド',
    summary:
      'Get Verified は、会社書類の別審査です。クリエイターは依頼のうえでその状態を見られます。',
    steps: [
      'アカウントメニューから Dashboard を開き、Get Verified を開きます。',
      '法人名、屋号、事業種別、登記住所、サイト、権限のある担当者を入力します。',
      '書類の URL を1行に1つ貼ります。登記書類など、自分で公開している証明へのリンクです。',
      'Submit Verification を押します。管理者が承認または却下するまで、状態は pending review です。',
    ],
    notes: [
      'メールが確認され、アカウントが有効ならレートカードは依頼できます。確認は会社書類を示すためのもので、クリエイターはその状態を見ます。',
    ],
  },
  {
    id: 'request',
    title: 'レートカードを依頼する',
    audience: 'ブランド',
    summary:
      'クリエイターの公開ページから依頼します。公開済みのレートカードを共有するかは、相手が決めます。',
    steps: [
      'そのクリエイターの spotena.com/username を開きます。',
      'ブランドのワークスペースでログインします。',
      'キャンペーン概要に、作りたいもの、媒体、時期を書きます。',
      'Request Rate Card を押します。',
      'アカウントメニューの Requests で追います。pending の間は取り消せます。',
      'クリエイターが承認したら、その依頼を開き Download rate card で料金を読みます。',
    ],
    notes: [],
  },
  {
    id: 'approve',
    title: '依頼を承認するか断る',
    audience: 'インフルエンサー',
    summary:
      '届いた依頼にはブランドとキャンペーン概要が出ます。共有する公開済みレートカードを選ぶか、断ります。',
    steps: [
      'アカウントメニューから Requests を開きます。レートカードページの Incoming Requests も同じ一覧です。',
      'キャンペーン概要とブランドの会社プロフィールを読みます。',
      '公開済みのレートカードを選びます。',
      'Approve & share か Decline を押します。',
    ],
    notes: [
      '公開済みのカードがなければ、承認の前に Publish します。必要なときはボタンがその旨を示します。',
    ],
  },
  {
    id: 'contract',
    title: 'コラボ契約',
    audience: '双方',
    summary:
      'レートカードが承認されたあと、ブランドが契約を出します。クリエイターが条件を確認し、両方が署名します。',
    steps: [
      'ブランドは承認済みの依頼を開き、Release contract を押します。キャンペーン概要と共有されたレートカードから契約が作られます。',
      'クリエイターは Review contract を開き、概要とレートカードの条件を読みます。',
      'Accept terms、メモ付きの Request changes、または Decline contract を押します。',
      '変更が求められたら、ブランドは修正して Revise & re-release を押すか、End process を押します。',
      '条件が受け入れられたら、先にブランドが署名し、次にクリエイターが署名します。署名は契約ページに描きます。',
      '両方が署名すると契約は成立です。ページに SHA-256 の指紋が出るので、署名した文書と今の文書が一致するか確認できます。',
    ],
    notes: [
      '完了前に、どちらかがプロセスを終了できます。契約は終了になります。そのあと新しい契約を出せます。',
      '署名の履歴は、アカウントメニューの Signatures にあります。',
    ],
  },
  {
    id: 'delivery',
    title: '成果物を渡す',
    audience: '両方が署名したあと',
    summary:
      'クリエイターが成果物を出し、ブランドがプレビューを確認して、支払い証明をアップロードします。Spotena はお金を預かりません。クリエイターが支払いを確認すると、透かしのないファイルが開きます。',
    steps: [
      'クリエイターは写真、動画、またはファイルを、タイトルとブランドへのメモ付きで提出します。',
      '写真と動画は、ブランドには透かし付きプレビューとして見えます。通常のファイルは、アップロードしたファイルそのものです。',
      'ブランドは Accept preview を押すか、Request changes で直してほしい点を書きます。クリエイターは再提出できます。',
      'プレビューが受け入れられたら、ブランドは Upload payment proof を押します。クリエイターへ直接支払い、その証明をアップロードします。',
      '入金を確認したクリエイターは Confirm payment received を押します。',
      '透かしのない最終の写真または動画が開けるようになります。終わったら Mark collaboration complete を押します。',
    ],
    notes: [
      'Spotena が記録するのは証明とファイルです。支払いはブランドとクリエイターの間で行われます。',
    ],
  },
  {
    id: 'live',
    title: 'YouTube でライブ配信する',
    audience: 'インフルエンサー',
    summary:
      '配信そのものは YouTube のままです。Spotena はその動画をチャンネルページに埋め込み、横にモデレーション付きチャットを置きます。',
    steps: [
      'YouTube でライブを始め、動画 URL をコピーします。watch のリンク、youtu.be、youtube.com/live、埋め込みリンク、11文字の動画 ID が使えます。',
      'Spotena でアカウントメニューを開き、Live、それから Go Live を選びます。',
      'タイトル、任意の説明、YouTube の URL を入れて Go live now を押します。',
      'spotena.com/あなたのユーザー名 を共有します。視聴者はそのページで動画とチャットを見ます。誰がライブ中かは spotena.com/live でも一覧できます。',
      '終わったら Spotena で End stream を押します。YouTube 側を終了しただけでは、Spotena の配信は終わりません。',
    ],
    notes: [
      '同時にできるライブは1本です。',
    ],
  },
  {
    id: 'chat',
    title: 'チャットのモデレーション',
    audience: 'ホストと視聴者',
    summary:
      '誰でも視聴できます。メッセージを送るにはログインします。ホストとログイン中の視聴者は、部屋全体から詐欺フレーズを隠せます。',
    steps: [
      'プロフィールの Chat moderation words は、ライブチャットで常にブロックしたい語句です。単語やフレーズを追加すると、自分の配信に適用されます。',
      '配信中はメッセージにカーソルを合わせ、シールドから詐欺フレーズを送れます。xyz のような短い断片は、x . y . z や X-Y-Z、x_y_z のような分割にも一致します。',
      '一致したメッセージは、すでにチャットにあるものも含めて “blocked” に置き換わります。視聴者一人につき1配信あたり10フレーズまでです。ホストはどれでも削除できます。',
      'ホストの Allowed in chat は、英字、数字、記号、絵文字を止められます。チェックを外すと、その文字を含むメッセージは拒否されます。ホスト自身のメッセージはこのルールの対象外です。',
      'ブロック語句、すべて大文字の叫び、500文字を超える長さ、数秒間に約5件の連投でも拒否されます。',
    ],
    notes: [
      '配信中に追加されたフレーズ一覧は、配信が終わるとリセットされます。プロフィールに保存した語句は残ります。',
      'サイトで AI モデレーションが有効なとき、投稿後に有害なメッセージが削除されることがあります。その確認がオンのときはチャットのヘッダーに出ます。',
    ],
  },
];

const byLocale: Record<GuideLocale, FeatureGuide[]> = { en, id, ja };

export function guideLocale(language: string | undefined): GuideLocale {
  if (language?.startsWith('id')) return 'id';
  if (language?.startsWith('ja')) return 'ja';
  return 'en';
}

export function guidesFor(language: string | undefined): FeatureGuide[] {
  return byLocale[guideLocale(language)];
}
