// Bilirkişi Baki Bey AI ve Muhakeme Motoru
// Emekli 1. Sınıf Ağır Ceza Reisi Baki Bey Karakteristik Analiz Sistemi

class BakiEngine {
  constructor() {
    this.apiKey = localStorage.getItem('baki_gemini_api_key') || '';
    this.fallacyList = [
      {
        id: 'whataboutism',
        name: 'Whataboutism ("Ama Sen de..." Safsatası)',
        desc: 'Mevcut suçu aklamak için geçmişteki ilgisiz vakaları mahkemeye sürme kurnazlığı.',
        penalty: 'Geçmiş defterleri açma suçu'
      },
      {
        id: 'ad_hominem',
        name: 'Ad Hominem (Şahsa Taarruz)',
        desc: 'Konuyu tartışmak yerine doğrudan karşı tarafın karakterine veya burcuna saldırma.',
        penalty: 'Kişilik haklarına haksız tecavüz'
      },
      {
        id: 'straw_man',
        name: 'Saman Adam (Lafı Çarpıtma)',
        desc: 'Karşı tarafın masum sözünü alıp "Demek beni hiç sevmiyorsun" şeklinde abartma suçu.',
        penalty: 'Kasıtlı delil tahrifatı'
      },
      {
        id: 'fark_etmez_paradox',
        name: '"Fark Etmez" Paradoksu & Tuzak İhlali',
        desc: '"Bana uyar" deyip sunulan 5 farklı alternatifi de mırın kırın ederek reddetme.',
        penalty: 'İdari kararsızlıkla vakit gasbı'
      },
      {
        id: 'mazlum_defense',
        name: 'Mazlum Edebiyatı (Duygu Sömürüsü)',
        desc: 'Haksız olduğu halde kurban rolüne bürünerek vicdan sömürüsüyle beraat arama.',
        penalty: 'Mahkeme heyetini duygusal manipülasyon'
      },
      {
        id: 'gaslighting_light',
        name: 'Hafif Gaslighting ("Ben Öyle Demedim" Savunması)',
        desc: 'Yazılı mesaj veya şahit varken bile "Sen yanlış anladın" diyerek gerçeği bükme.',
        penalty: 'Yalan beyanla mahkemeyi yanıltma'
      },
      {
        id: 'kaytarma_reflex',
        name: 'Organize Kaytarma ve Erteleme Refleksi',
        desc: '"Tam yapacaktım işim çıktı" veya "Yarın ilk işim o" diyerek süreci zamanaşımına uğratma.',
        penalty: 'Görevi kasten savsaklama'
      }
    ];

    // Örnek Hazır Dava Dosyaları
    this.sampleCases = [
      {
        title: "Pazar Akşamı Bulaşıkları ve Lavabo İhlali",
        plaintiff: "Merve (Maktul Derecesinde Sabırlı)",
        defendant: "Ahmet (Gözlerini Maçtan Ayırmayan)",
        plaintiffArg: "Yemek yapmayı ben üstlendim, anlaşmamıza göre bulaşıklar Ahmet'indi. Saat gece 23:00 oldu, tava hala suda bekletiliyor bahanesiyle tezgahta küf tuttu. 'Biraz yumuşasın' diyeli 6 saat geçti!",
        defendantArg: "Hakim Bey, tava teflon kaplama! Sıcakken sünger vurulmaz, metale zarar verir. Bilimsel olarak yağların çözünmesini bekliyordum. Üstelik tam kalkıyordum ki bana emir kipinde konuştu, hevesimi kırdı.",
        evidence: "Fotoğraf: Tezgahta 3 katlı kule yapmış tencere ve 'suda yumuşuyor' savunması."
      },
      {
        title: "Netflix'te 45 Dakika Film Seçip Sonunda Uyumak",
        plaintiff: "Can (Açık ve Net Karar İnsanı)",
        defendant: "Selin ('Bana Fark Etmez' Diyen Taraf)",
        plaintiffArg: "Akşam film izleyelim dedi. Ne izleyelim dedim, 'fark etmez sen seç' dedi. 8 tane film önerdim; ona çok karanlık dedi, buna çok uzun dedi, diğerinin puanı düşükmüş. 50 dakika fragman izledik, patlamış mısır bitti ve koltukta uyuyakaldı!",
        defendantArg: "Önerdiği filmlerin hepsi kasvetli uzay filmiydi Hakim Bey! İnsan biraz romantik komedi ya da kafa dağıtıcı bir şey koymaz mı? Ben yorgundum ama uyumayacaktım, gözlerimi dinlendiriyordum.",
        evidence: "İzleme Geçmişi: 9 fragman izlenmiş, 0 film açılmış."
      },
      {
        title: "WhatsApp 'Görüldü' Atıp 4 Saat Sonra Cevap Verme Davası",
        plaintiff: "Zeynep (Mavi Tik Mağduru)",
        defendant: "Burak (Bildirimi Bildirim Panelinden Okuyan)",
        plaintiffArg: "Saat 14:15'te 'Akşam kaçta buluşuyoruz?' diye sordum. Mavi tik yandı. Cevap yok. Saat 18:00'de 'Kusura bakma canım işim vardı' diye yazıyor. Ama Instagram'da kedi videosu beğenmeyi ihmal etmemiş!",
        defendantArg: "Telefon masada açıktı, ekran kendi aydınlanıp görüldü olmuş olabilir! Ayrıca çalıştığım ortamda patron tepemdeydi. Instagram'daki beğeni ise parmağımın istemsizce ekrana çarpması sonucu gerçekleşmiş bir reflekstir.",
        evidence: "Ekran Görüntüsü: 14:15 Mavi Tik, 16:30 Instagram Reels beğenisi."
      },
      {
        title: "Arkadaş Grubunda Hesabı 'Sonra Atarım' Deyip Unutma",
        plaintiff: "Emre (Bütün Masayı Kartla Çeken Kurban)",
        defendant: "Mert (IBAN İsteyip Dekont Yollamayan)",
        plaintiffArg: "Restoranda 'Tek çekim olsun hesap karışmasın' dediler, kartı ben uzattım. 1.800 TL ödedim. Herkes IBAN attı ödedi, Mert ise 'Kanka mobil bankacılık şifrem bloke olmuş yarın sendeyim' dedi. Üzerinden 3 hafta geçti!",
        defendantArg: "Ben asla unutmadım! Sadece o gün banka güncellemesi vardı. Sonra da Emre arayıp hatırlatmadı. Hatırlatsa hemen atardım, sanki kaçıyoruz! Dostluk parayla ölçülür mü?",
        evidence: "Banka Bildirimi: 0 TL gelen transfer, 1 adet 'hallederiz kanka' mesajı."
      }
    ];
  }

  // Gemini API Anahtarını Kaydet / Al
  setApiKey(key) {
    this.apiKey = (key || '').trim();
    localStorage.setItem('baki_gemini_api_key', this.apiKey);
  }

  getApiKey() {
    return this.apiKey;
  }

  // Metin duygu, trip ve fallacy analizi
  analyzeText(plaintiffText, defendantText, topic) {
    const textCombined = (plaintiffText + ' ' + defendantText).toLowerCase();
    const pLower = plaintiffText.toLowerCase();
    const dLower = defendantText.toLowerCase();

    // Fallacy tespitleri
    const detectedFallacies = [];

    if (dLower.includes('sen de') || dLower.includes('sen geçen') || dLower.includes('sen sanki') || dLower.includes('sen hiç')) {
      detectedFallacies.push(this.fallacyList.find(f => f.id === 'whataboutism'));
    }
    if (dLower.includes('zaten sen') || dLower.includes('senin burcun') || dLower.includes('beceriksiz') || pLower.includes('beceriksiz') || pLower.includes('bencil') || dLower.includes('bencil')) {
      detectedFallacies.push(this.fallacyList.find(f => f.id === 'ad_hominem'));
    }
    if (textCombined.includes('fark etmez') || textCombined.includes('sen bilirsin') || textCombined.includes('farketmez')) {
      detectedFallacies.push(this.fallacyList.find(f => f.id === 'fark_etmez_paradox'));
    }
    if (dLower.includes('demek ki beni') || dLower.includes('artık sevmiyorsun') || pLower.includes('beni hiç')) {
      detectedFallacies.push(this.fallacyList.find(f => f.id === 'straw_man'));
    }
    if (dLower.includes('tam yapacaktım') || dLower.includes('hallederiz') || dLower.includes('yarın') || dLower.includes('birazdan')) {
      detectedFallacies.push(this.fallacyList.find(f => f.id === 'kaytarma_reflex'));
    }
    if (dLower.includes('yorgunum') || dLower.includes('başım ağrıyor') || dLower.includes('hep benim üstüme') || dLower.includes('kıyamet koptu')) {
      detectedFallacies.push(this.fallacyList.find(f => f.id === 'mazlum_defense'));
    }

    if (detectedFallacies.length === 0) {
      // Default fallback
      detectedFallacies.push(this.fallacyList[Math.floor(Math.random() * this.fallacyList.length)]);
    }

    // Metin uzunluk ve agresiflik faktörleri
    const exclamationCount = (plaintiffText.match(/!/g) || []).length;
    const questionCount = (plaintiffText.match(/\?/g) || []).length;
    const tripScoreP = Math.min(96, Math.max(45, 55 + (exclamationCount * 6) + (questionCount * 4)));

    const excusesCount = (defendantText.match(/ama|fakat|çünkü|aslında|zaten|işim|yorgun/gi) || []).length;
    const escapeScoreD = Math.min(98, Math.max(50, 60 + (excusesCount * 7)));

    return {
      fallacies: detectedFallacies.slice(0, 2),
      tripScorePlaintiff: tripScoreP,
      escapeScoreDefendant: escapeScoreD
    };
  }

  // Çapraz Sorgu Soruları Üret (Hakim Baki Bey Divanı)
  async generateCrossExamination(caseData) {
    if (this.apiKey) {
      try {
        const geminiRes = await this.callGeminiCrossExam(caseData);
        if (geminiRes) return geminiRes;
      } catch (e) {
        console.warn('Gemini API hatası, yerel motora dönülüyor:', e);
      }
    }

    // Yerel akıllı heuristik motor
    return this.generateLocalCrossExam(caseData);
  }

  generateLocalCrossExam(caseData) {
    const { plaintiff, defendant, topic, plaintiffArg, defendantArg } = caseData;
    const pName = plaintiff.split(' ')[0] || 'Davacı';
    const dName = defendant.split(' ')[0] || 'Davalı';

    const pQuestions = [
      {
        question: `Evladım ${pName}, elini vicdanına koy da söyle: Bu olay patlak vermeden evvel 'Bana uyar, sen bilirsin' deyip konuyu sürüncemede bıraktın mı bırakmadın mı? Zabıtlara doğru geçsin!`,
        options: [
          "Baki Bey, 'sen bilirsin' dedim ama böyle yapacağını tahmin etmedim!",
          "Asla öyle bir taviz vermedim, başından beri ikaz ettim!",
          "Kabul ediyorum biraz trip attım ama haklı sebebim vardı!"
        ]
      },
      {
        question: `Kızım/Oğlum ${pName}, sen bu ${dName}'nin huyunu suyunu hiç mi bilmezsin? Bir kere 'tamam' demesiyle işin biteceğine gerçekten inandın mı, yoksa bile bile lades mi dedin?`,
        options: [
          "Belki düzelir diye hüsnü niyet gösterdim Hakim Bey!",
          "Her defasında aynı film, artık sabır taşım çatladı!",
          "İnanmadım ama bu sefer resmi delil olsun diye bekledim."
        ]
      },
      {
        question: `Bak ${pName}, tutanaklara göre ses tonunda bariz bir 'pasif-agresif fırtına öncesi sessizliği' seziyorum. Kapıyı biraz sert çarptın mı çarpmadın mı, itiraf et?`,
        options: [
          "Rüzgardan kapandı efendim, kasıt yok!",
          "Hak etmişti ama bilerek çarptım, inkar etmiyorum!",
          "Ben gayet sakindim, asıl kendisi yangına körükle gitti."
        ]
      }
    ];

    const dQuestions = [
      {
        question: `Sanık ${dName}! Bak gözlerimin içine... 'Birazdan yapıyorum' derken aslında o 'birazdan'ın gece yarısına veya kıyamete kadar süreceğini bal gibi biliyor muydun, bilmiyor muydun?`,
        options: [
          "Hakim Bey vallahi niyetim halisti, araya talihsiz aksilikler girdi!",
          "Şimdi şöyle ki... Zaman kavramı izafi bir meseledir Sayın Hakimim.",
          "İtiraf ediyorum, biraz ağırdan aldım ama o da çok darladı!"
        ]
      },
      {
        question: `Oğlum/Kızım ${dName}, savunmanda 'Bana emir kipinde konuştu' diye edebiyat yapmışsın. Sen bu işi tatlı dille söyleselerdi tıkır tıkır yapacak mıydın, yoksa yine kaytaracak mıydın?`,
        options: [
          "Güleryüz görseydim dünyaları sererdim önüne Baki Bey!",
          "Şey... Yine biraz gecikebilirdim ama bu kadar inatlaşmazdım.",
          "Ben prensip olarak baskı altında verimli çalışamam efendim."
        ]
      },
      {
        question: `Sanık ${dName}, telefonun ekranı açıkken veya elindeyken 'görmedim', 'duymadım' demek Türk Ceza Kanunu'na sığmaz! O sırada gerçekten meşgul müydün, yoksa boş boş ekrana mı bakıyordun?`,
        options: [
          "İstemsizce ekrana bakıyordum, beynim durmuştu Hakim Bey.",
          "Mühim bir mesele araştırıyordum, keyfi değildi!",
          "Suçumu kabul ediyorum, affınıza sığınıyorum Reisim."
        ]
      }
    ];

    const qP = pQuestions[Math.floor(Math.random() * pQuestions.length)];
    const qD = dQuestions[Math.floor(Math.random() * dQuestions.length)];

    return {
      judgeIntro: `Tarafların dilekçeleri heyetimizce tetkik edilmiştir. İki tarafın da samimiyetinde ciddi çatlaklar var! Evrakta sahtecilik ve vicdani ihmal kokusu alıyorum. Çapraz sorguya geçilsin!`,
      plaintiffQuestion: qP,
      defendantQuestion: qD
    };
  }

  // Nihai Hüküm ve Karar (Gerekçeli Karar Tutanak Motoru)
  async generateVerdict(caseData, crossExamAnswers) {
    if (this.apiKey) {
      try {
        const geminiRes = await this.callGeminiVerdict(caseData, crossExamAnswers);
        if (geminiRes) return geminiRes;
      } catch (e) {
        console.warn('Gemini API karar hatası, yerel motora dönülüyor:', e);
      }
    }

    return this.generateLocalVerdict(caseData, crossExamAnswers);
  }

  generateLocalVerdict(caseData, crossExamAnswers) {
    const { plaintiff, defendant, topic, plaintiffArg, defendantArg } = caseData;
    const pName = plaintiff.split(' ')[0] || 'Davacı';
    const dName = defendant.split(' ')[0] || 'Davalı';

    const analysis = this.analyzeText(plaintiffArg, defendantArg, topic);

    // Haklılık oranları hesabı
    // Davacı genelde %55 - %78 haklı çıkar ama sıfır kusur çıkmaz (Baki Bey tarafların ikisine de giydirir!)
    let pRatio = 64;
    if (plaintiffArg.length > defendantArg.length * 1.5) pRatio += 6;
    if (defendantArg.toLowerCase().includes('özür')) pRatio += 8;
    if (plaintiffArg.toLowerCase().includes('hep') || plaintiffArg.toLowerCase().includes('hiç')) pRatio -= 5;
    pRatio = Math.min(85, Math.max(52, pRatio));
    const dRatio = 100 - pRatio;

    // Yaptırımlar / Cezalar havuzu (Eğlenceli ve sosyal cezalar)
    const penalties = [
      {
        penalty: `${dName}, önümüzdeki 3 gün boyunca akşam çayını bizzat demleyecek ve fırından taze simit/ekmek tedarik edecektir.`,
        clause: "Ev İçi Asayiş ve Demlik Kanunu Madde 14"
      },
      {
        penalty: `${dName}, televizyon/Netflix kumandasını 48 saatliğine koşulsuz şartsız ${pName}'ye teslim edecek; dizi tercihlerine 'öff' demeyecektir.`,
        clause: "Medya ve Seyir İntizamı Tüzüğü Madde 9"
      },
      {
        penalty: `${dName}, ilk dışarı çıkıldığında ${pName}'ye büyük boy filtre kahve veya tatlı ısmarlayacak, hesabı tartışmasız ödeyecektir.`,
        clause: "Sosyal Telafi ve İkram Kararnamesi Madde 3"
      },
      {
        penalty: `${dName}, bulaşık makinesini 1 hafta boyunca tek başına doldurup boşaltacak; 'tava suda beklesin' savunması yasaklanmıştır.`,
        clause: "Mutfak Temizlik ve Hijyen Nizamnamesi Madde 22"
      },
      {
        penalty: `${dName}, WhatsApp'tan gelen mesajlara bundan böyle en geç 7 dakika içinde 'makul ve edepli' bir cümleyle dönecektir.`,
        clause: "Sanal İletişim ve Mavi Tik Ahlakı Madde 11"
      }
    ];

    const selectedPenalty = penalties[Math.floor(Math.random() * penalties.length)];

    // Baki Bey'in Özlü ve Sivri Nasihati
    const advices = [
      `"Bakın evlatlarım, ben Ağır Ceza'da 35 sene kan davaları, arazi kavgaları çözdüm; sizin şu bir avuç suda kopardığınız fırtınaya benim tansiyon ilacım bile yetmez! Biriniz 'ben haklıyım' diye gurur yapıyor, öbürünüz 'aman kaytarayım' diye ayak diriyor. Sevgi dediğin şey kanun maddesi değildir, fedakarlıkla yürür. Şimdi el sıkışın, çayı koyun!"`,
      `"Davanın tutanaklarına bakınca görüyorum ki akıl tatile çıkmış, inat nöbete geçmiş! İki taraf da sütten çıkmış ak kaşık değil ama ${dName}'nin pişkinliği ve sorumluluktan kaçışı zabıtları ağlatmıştır. ${pName} de pire için yorgan yakmayı bıraksın. Karara itiraz edenin davasını Yargıtay'a değil, bizzat kayınvalide divanına sevk ederim!"`,
      `"Gereği düşünüldü dedik ama sizin bu halinizi düşünmekten saçımda siyah tel kalmadı! Biri 'bana fark etmez' der öbürü saatlerce tavana bakar. Bu mahkeme şımarıklık değil hakkaniyet dağıtır. Verilen cezayı harfiyen uygulayın, aranızdaki husumeti de derhal sonlandırın!"`
    ];

    const caseNumber = `2026/${Math.floor(100 + Math.random() * 890)} E.`;
    const decisionNumber = `2026/${Math.floor(10 + Math.random() * 89)} K.`;

    return {
      caseNumber: caseNumber,
      decisionNumber: decisionNumber,
      date: new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }),
      plaintiffShare: pRatio,
      defendantShare: dRatio,
      verdictSummary: `%${pRatio} ${pName} HAKLI, %${dRatio} ${dName} KUSURLU VE HAKSIZDIR.`,
      fallaciesDetected: analysis.fallacies,
      tripScorePlaintiff: analysis.tripScorePlaintiff,
      escapeScoreDefendant: analysis.escapeScoreDefendant,
      bakiAdvice: advices[Math.floor(Math.random() * advices.length)],
      legalGrounds: `Davalı ${dName}'nin olay anındaki savsaklama, vaktinde intikal etmeme ve kaytarma kastı sabit görülmüş; buna mukabil Davacı ${pName}'nin de 'fark etmez' kalkanı ardına sığınarak pasif direnç gösterdiği ve ortam gerilimini %${analysis.tripScorePlaintiff} seviyesine tırmandırdığı sübuta ermiştir.`,
      penalty: selectedPenalty.penalty,
      penaltyClause: selectedPenalty.clause,
      appealStatus: "Karar kesindir. Temyiz ve mızmızlanma yolları ebediyen kapalıdır!"
    };
  }

  // Opsiyonel Gemini Entegrasyonları (Kullanıcı API Key girerse çalışır)
  async callGeminiCrossExam(caseData) {
    const prompt = `Sen "Emekli Hakim Baki Bey"sin. 35 yıllık eski bir ağır ceza mahkemesi reisisin. Görmüş geçirmiş, hafif bıkkın, hukuk terimlerini mahalle ağzıyla harmanlayan efsanevi bir halk hakimisin.
Önüne gelen dava:
Dava Konusu: ${caseData.topic}
Davacı: ${caseData.plaintiff}
Davacının İddiası: ${caseData.plaintiffArg}
Davalı: ${caseData.defendant}
Davalının Savunması: ${caseData.defendantArg}

Görevin:
1. İki tarafın da tutarsız, samimiyetsiz veya mantık hatası içeren noktalarını yakala.
2. Davacıya sivri dilli, esprili ama lafı gediğine koyan 1 soru sor. (3 şık seçeneği de üret).
3. Davalıya da kaytarmasını veya yalanını yüzüne vuran 1 soru sor. (3 şık seçeneği de üret).
JSON formatında tam olarak şu yapıda döndür:
{
  "judgeIntro": "Baki Bey'in duruşmayı açış ve tarafları paylayış sözü",
  "plaintiffQuestion": {
    "question": "Davacıya sorulan sivri soru",
    "options": ["Cevap 1", "Cevap 2", "Cevap 3"]
  },
  "defendantQuestion": {
    "question": "Davalıya sorulan sivri soru",
    "options": ["Cevap 1", "Cevap 2", "Cevap 3"]
  }
}`;

    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${this.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    if (!res.ok) throw new Error(`Gemini HTTP error ${res.status}`);
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return JSON.parse(text);
  }

  async callGeminiVerdict(caseData, crossExamAnswers) {
    const prompt = `Sen "Emekli Hakim Baki Bey"sin (eski Ağır Ceza Reisi, sivri dilli, esprili, hukuk terimlerini mahalle lisanıyla konuşturan bilge hakim).
Dava: ${caseData.topic}
Davacı: ${caseData.plaintiff} (Savunması: ${caseData.plaintiffArg}, Çapraz sorgu yanıtı: ${crossExamAnswers.plaintiffAnswer})
Davalı: ${caseData.defendant} (Savunması: ${caseData.defendantArg}, Çapraz sorgu yanıtı: ${crossExamAnswers.defendantAnswer})

Nihai gerekçeli hükmü ver!
Gerekenler:
1. Haklılık oranları (Örn: Davacı %65, Davalı %35).
2. Yakalanan mantık hatası (Fallacy - Whataboutism, Ad Hominem, Saman Adam vb.)
3. Trip / Gerginlik puanları (0-100).
4. Baki Bey'in özlü, sivri dilli ve babacan nasihati ("Bakın evlatlarım...").
5. Gülümseten, caydırıcı sosyal bir ceza/yaptırım (Çay demleme, kahve ısmarlama, kumandayı teslim etme vb.) ve uydurma resmi kanun maddesi.

JSON formatında tam olarak şu yapıda cevap ver:
{
  "plaintiffShare": 65,
  "defendantShare": 35,
  "verdictSummary": "%65 Davacı Haklı, %35 Davalı Haksızdır.",
  "fallaciesDetected": [{"name": "Tespit Edilen Safsata", "desc": "Açıklaması", "penalty": "Cezai karşılığı"}],
  "tripScorePlaintiff": 78,
  "escapeScoreDefendant": 88,
  "bakiAdvice": "Baki Bey'in bilge ve sivri nasihati",
  "legalGrounds": "Mahkemenin resmi gerekçeli karar metni",
  "penalty": "Somut uygulanacak ceza",
  "penaltyClause": "Uydurma kanun maddesi (Örn: Ev İçi Asayiş Kanunu Madde 12)",
  "appealStatus": "Karar kesindir. Temyiz yolu kapalıdır!"
}`;

    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${this.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    if (!res.ok) throw new Error(`Gemini HTTP error ${res.status}`);
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsed = JSON.parse(text);
    parsed.caseNumber = `2026/${Math.floor(100 + Math.random() * 890)} E.`;
    parsed.decisionNumber = `2026/${Math.floor(10 + Math.random() * 89)} K.`;
    parsed.date = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    return parsed;
  }
}

window.bakiEngine = new BakiEngine();
