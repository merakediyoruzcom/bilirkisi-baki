// Bilirkişi Baki: Dijital Kadı - Uygulama Kontrolcüsü (App.js)

class BakiApp {
  constructor() {
    this.currentStep = 1;
    this.caseData = {
      topic: '',
      plaintiff: '',
      defendant: '',
      plaintiffArg: '',
      defendantArg: '',
      evidence: ''
    };
    this.crossExamData = null;
    this.crossExamAnswers = {
      plaintiffAnswer: '',
      defendantAnswer: ''
    };
    this.verdictData = null;
    this.history = this.loadHistory();

    this.initElements();
    this.bindEvents();
    this.renderHistoryList();
  }

  loadHistory() {
    try {
      const parsed = JSON.parse(localStorage.getItem('baki_case_history') || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const styles = {
      info: 'bg-slate-900 border-amber-500/60 text-amber-100',
      success: 'bg-emerald-950 border-emerald-500/60 text-emerald-100',
      error: 'bg-red-950 border-red-500/70 text-red-100'
    };
    const icons = {
      info: 'fa-gavel text-amber-400',
      success: 'fa-check-circle text-emerald-400',
      error: 'fa-exclamation-circle text-red-400'
    };

    const el = document.createElement('div');
    el.className = `toast-item pointer-events-auto border rounded-xl px-3.5 py-2.5 shadow-2xl text-xs font-medium flex items-center gap-2.5 ${styles[type] || styles.info}`;
    el.innerHTML = `<i class="fas ${icons[type] || icons.info} shrink-0"></i><span>${this.escapeHtml(message)}</span>`;
    container.appendChild(el);

    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3000);
  }

  initElements() {
    // Steppers
    this.stepIndicators = document.querySelectorAll('.step-indicator');
    this.stepViews = {
      1: document.getElementById('step-1-view'),
      2: document.getElementById('step-2-view'),
      3: document.getElementById('step-3-view'),
      4: document.getElementById('step-4-view')
    };

    // Baki Bey Dialog
    this.judgeQuote = document.getElementById('judge-quote');
    this.judgeAvatar = document.getElementById('judge-avatar');
    this.gavelBtn = document.getElementById('gavel-interactive-btn');

    // Inputs Step 1
    this.topicInput = document.getElementById('topic-input');
    this.plaintiffInput = document.getElementById('plaintiff-input');
    this.defendantInput = document.getElementById('defendant-input');

    // Inputs Step 2
    this.plaintiffArgInput = document.getElementById('plaintiff-arg');
    this.defendantArgInput = document.getElementById('defendant-arg');
    this.evidenceInput = document.getElementById('evidence-input');

    // Modals
    this.historyModal = document.getElementById('history-modal');
    this.settingsModal = document.getElementById('settings-modal');
    this.apiKeyInput = document.getElementById('api-key-input');
  }

  bindEvents() {
    // Tokmak butonu
    if (this.gavelBtn) {
      this.gavelBtn.addEventListener('click', () => {
        this.strikeGavel();
      });
    }

    // Ses Aç/Kapa
    const soundToggle = document.getElementById('sound-toggle-btn');
    if (soundToggle) {
      soundToggle.addEventListener('click', () => {
        window.bakiAudio.enabled = !window.bakiAudio.enabled;
        soundToggle.innerHTML = window.bakiAudio.enabled 
          ? '<i class="fas fa-volume-up"></i>' 
          : '<i class="fas fa-volume-mute text-red-400"></i>';
      });
    }

    // Modal aç/kapa
    document.getElementById('open-history-btn')?.addEventListener('click', () => {
      this.historyModal.classList.remove('hidden');
    });
    document.getElementById('close-history-btn')?.addEventListener('click', () => {
      this.historyModal.classList.add('hidden');
    });
    document.getElementById('clear-history-btn')?.addEventListener('click', () => {
      if (this.history.length === 0) return;
      this.history = [];
      localStorage.removeItem('baki_case_history');
      this.renderHistoryList();
      this.showToast('Dava arşivi temizlendi.', 'info');
    });

    document.getElementById('open-settings-btn')?.addEventListener('click', () => {
      this.apiKeyInput.value = window.bakiEngine.getApiKey();
      this.settingsModal.classList.remove('hidden');
    });
    document.getElementById('close-settings-btn')?.addEventListener('click', () => {
      this.settingsModal.classList.add('hidden');
    });
    document.getElementById('save-settings-btn')?.addEventListener('click', () => {
      window.bakiEngine.setApiKey(this.apiKeyInput.value);
      this.settingsModal.classList.add('hidden');
      this.setJudgeQuote("Gemini API ayarı kayda geçti. Şimdi ister yapay zeka desteğiyle, ister benim 35 yıllık tecrübemle adaleti sağlayalım!");
      this.showToast('Yapay zeka ayarları kaydedildi.', 'success');
    });

    // Backdrop tıklama & Escape ile modal kapatma
    [this.historyModal, this.settingsModal].forEach(modal => {
      modal?.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.historyModal?.classList.add('hidden');
        this.settingsModal?.classList.add('hidden');
      }
    });

    // Hızlı Örnek Dava Düğmeleri
    document.querySelectorAll('.sample-case-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(e.currentTarget.dataset.caseIndex, 10);
        this.loadSampleCase(idx);
      });
    });

    // Adım 1 -> 2
    document.getElementById('btn-goto-step-2')?.addEventListener('click', () => {
      if (!this.topicInput.value.trim()) {
        this.showToast('Lütfen dava mevzuunu giriniz!', 'error');
        this.topicInput.focus();
        return;
      }
      this.caseData.topic = this.topicInput.value.trim();
      this.caseData.plaintiff = this.plaintiffInput.value.trim() || 'Davacı';
      this.caseData.defendant = this.defendantInput.value.trim() || 'Davalı';

      // Dinamik isim güncelleme Step 2 etiketleri
      document.getElementById('plaintiff-name-label').textContent = this.caseData.plaintiff;
      document.getElementById('defendant-name-label').textContent = this.caseData.defendant;

      this.strikeGavel();
      this.goToStep(2);
      this.setJudgeQuote(`Dava açıldı! Bakalım ${this.caseData.plaintiff} neyden şikayetçi, ${this.caseData.defendant} nasıl kıvıracak? Layihaları döksenize önüme.`);
    });

    // Adım 2 -> 1
    document.getElementById('btn-back-step-1')?.addEventListener('click', () => {
      this.goToStep(1);
    });

    // Adım 3 -> 2
    document.getElementById('btn-back-step-2')?.addEventListener('click', () => {
      this.goToStep(2);
    });

    // Adım 2 -> 3 (Çapraz Sorgu Başlat)
    document.getElementById('btn-goto-step-3')?.addEventListener('click', async () => {
      if (!this.plaintiffArgInput.value.trim() || !this.defendantArgInput.value.trim()) {
        this.showToast('Lütfen her iki tarafın da savunmasını yazınız!', 'error');
        if (!this.plaintiffArgInput.value.trim()) this.plaintiffArgInput.focus();
        else this.defendantArgInput.focus();
        return;
      }
      this.caseData.plaintiffArg = this.plaintiffArgInput.value.trim();
      this.caseData.defendantArg = this.defendantArgInput.value.trim();
      this.caseData.evidence = this.evidenceInput.value.trim();

      this.strikeGavel();
      this.goToStep(3);
      await this.startCrossExamination();
    });

    // Adım 3 -> 4 (Hüküm ve Karar)
    document.getElementById('btn-goto-step-4')?.addEventListener('click', async () => {
      const pAnswer = document.querySelector('input[name="plaintiff_cross"]:checked')?.value || 
                       document.getElementById('plaintiff-custom-answer')?.value || 'İtirazım yok';
      const dAnswer = document.querySelector('input[name="defendant_cross"]:checked')?.value || 
                       document.getElementById('defendant-custom-answer')?.value || 'Affınıza sığınıyorum';

      this.crossExamAnswers.plaintiffAnswer = pAnswer;
      this.crossExamAnswers.defendantAnswer = dAnswer;

      this.goToStep(4);
      await this.deliverVerdict();
    });

    // Yeniden Dava Aç
    document.getElementById('btn-new-case')?.addEventListener('click', () => {
      this.resetCase();
    });

    // Belgeyi İndir Butonu
    document.getElementById('btn-download-doc')?.addEventListener('click', () => {
      window.bakiAudio.playStamp();
      window.courtCardRenderer.downloadImage(this.caseData, this.verdictData);
    });

    // WhatsApp'ta Paylaş
    document.getElementById('btn-share-whatsapp')?.addEventListener('click', () => {
      const shareUrl = 'https://merakediyoruzcom.github.io/bilirkisi-baki/';
      const text = `⚖️ *BİLİRKİŞİ BAKİ BEY DİVANI KARARI*\n\n📋 *Dava:* ${this.caseData.topic}\n🏆 *Hüküm:* %${this.verdictData.plaintiffShare} ${this.caseData.plaintiff} Haklı, %${this.verdictData.defendantShare} ${this.caseData.defendant} Kusurlu!\n🚨 *Ceza:* ${this.verdictData.penalty}\n\n_Baki Bey Diyor ki:_ ${this.verdictData.bakiAdvice}\n\n(Temyiz yolu kapalıdır!)\n🔗 ${shareUrl}`;
      const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });

    // Metni Panoya Kopyala
    document.getElementById('btn-copy-verdict')?.addEventListener('click', () => {
      const text = `T.C. GAYRİRESMİ SOSYAL UYUŞMAZLIKLAR MAHKEMESİ\nEsas No: ${this.verdictData.caseNumber}\nDava: ${this.caseData.topic}\nKarar: %${this.verdictData.plaintiffShare} Haklı - %${this.verdictData.defendantShare} Kusurlu\nCeza: ${this.verdictData.penalty}\nNasihat: ${this.verdictData.bakiAdvice}`;
      const onSuccess = () => this.showToast('Mahkeme kararı panoya kopyalandı!', 'success');
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).then(onSuccess).catch(() => this.fallbackCopy(text, onSuccess));
      } else {
        this.fallbackCopy(text, onSuccess);
      }
    });
  }

  fallbackCopy(text, onSuccess) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      onSuccess();
    } catch {
      this.showToast('Kopyalama başarısız oldu.', 'error');
    } finally {
      ta.remove();
    }
  }

  // Örnek Davayı Formlara Yükle
  loadSampleCase(index) {
    const sample = window.bakiEngine.sampleCases[index];
    if (!sample) return;

    this.topicInput.value = sample.title;
    this.plaintiffInput.value = sample.plaintiff;
    this.defendantInput.value = sample.defendant;
    this.plaintiffArgInput.value = sample.plaintiffArg;
    this.defendantArgInput.value = sample.defendantArg;
    this.evidenceInput.value = sample.evidence;

    this.setJudgeQuote(`"${sample.title}" dosyası önüme geldi. Tam bir klasik! Ne zaman bu çiftler birbirini dinlemeyi öğrenecek merak ediyorum.`);
    this.strikeGavel();
  }

  // Adım Değişimi
  goToStep(stepNumber) {
    this.currentStep = stepNumber;

    // View görünürlüğü
    Object.keys(this.stepViews).forEach(step => {
      const view = this.stepViews[step];
      if (parseInt(step, 10) === stepNumber) {
        view.classList.remove('hidden', 'step-fade-in');
        void view.offsetWidth;
        view.classList.add('step-fade-in');
      } else {
        view.classList.add('hidden');
      }
    });

    // Stepper başlıkları
    this.stepIndicators.forEach((el, idx) => {
      const stepIdx = idx + 1;
      const badge = el.querySelector('.step-badge');
      if (stepIdx === stepNumber) {
        el.classList.add('text-amber-400', 'font-bold');
        el.classList.remove('text-slate-400');
        badge?.classList.add('bg-amber-500', 'text-slate-900', 'ring-2', 'ring-amber-300');
        badge?.classList.remove('bg-slate-700', 'text-slate-300');
      } else if (stepIdx < stepNumber) {
        el.classList.add('text-emerald-400');
        el.classList.remove('text-slate-400', 'text-amber-400');
        badge?.classList.add('bg-emerald-600', 'text-white');
        badge?.classList.remove('bg-amber-500', 'bg-slate-700');
      } else {
        el.classList.add('text-slate-400');
        el.classList.remove('text-amber-400', 'text-emerald-400', 'font-bold');
        badge?.classList.add('bg-slate-700', 'text-slate-300');
        badge?.classList.remove('bg-amber-500', 'bg-emerald-600', 'ring-2');
      }
    });

    // Sayfa tepeye kaysın
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Tokmak Vuruş ve Efekt
  strikeGavel() {
    window.bakiAudio.playGavel();

    const gavel = document.getElementById('gavel-icon');
    if (gavel) {
      gavel.classList.remove('animate-gavel');
      void gavel.offsetWidth; // trigger reflow
      gavel.classList.add('animate-gavel');
    }

    const appWrapper = document.getElementById('app-container');
    if (appWrapper) {
      appWrapper.classList.remove('shake-screen');
      void appWrapper.offsetWidth;
      appWrapper.classList.add('shake-screen');
    }
  }

  // Baki Bey Replik Güncelleme
  setJudgeQuote(text) {
    if (this.judgeQuote) {
      this.judgeQuote.textContent = text;
      // Daktilo sesi
      window.bakiAudio.playTypewriter();
    }
  }

  // 3. Adım: Çapraz Sorgu Yükleme
  async startCrossExamination() {
    const loadingEl = document.getElementById('cross-loading');
    const contentEl = document.getElementById('cross-content');
    loadingEl.classList.remove('hidden');
    contentEl.classList.add('hidden');

    this.setJudgeQuote("Dilekçelerdeki tutarsızlıkları inceliyorum... Gözlüğümün üstünden bakmaya başladım, durum vahim!");

    try {
      this.crossExamData = await window.bakiEngine.generateCrossExamination(this.caseData);
      
      // Davacı Soru & Şıklar
      document.getElementById('cross-plaintiff-title').textContent = `${this.caseData.plaintiff}'ye Çapraz Soru:`;
      document.getElementById('cross-plaintiff-question').textContent = `"${this.crossExamData.plaintiffQuestion.question}"`;

      const pOptionsBox = document.getElementById('cross-plaintiff-options');
      pOptionsBox.innerHTML = '';
      this.crossExamData.plaintiffQuestion.options.forEach((opt, idx) => {
        const id = `p_opt_${idx}`;
        const safeOpt = this.escapeHtml(opt);
        pOptionsBox.innerHTML += `
          <label for="${id}" class="flex items-start gap-3 p-3 rounded-lg border border-slate-700 bg-slate-800/80 hover:bg-slate-700/80 cursor-pointer transition text-sm text-slate-200">
            <input type="radio" id="${id}" name="plaintiff_cross" value="${safeOpt}" ${idx === 0 ? 'checked' : ''} class="mt-1 accent-amber-500">
            <span>${safeOpt}</span>
          </label>
        `;
      });

      // Davalı Soru & Şıklar
      document.getElementById('cross-defendant-title').textContent = `${this.caseData.defendant}'e Çapraz Soru:`;
      document.getElementById('cross-defendant-question').textContent = `"${this.crossExamData.defendantQuestion.question}"`;

      const dOptionsBox = document.getElementById('cross-defendant-options');
      dOptionsBox.innerHTML = '';
      this.crossExamData.defendantQuestion.options.forEach((opt, idx) => {
        const id = `d_opt_${idx}`;
        const safeOpt = this.escapeHtml(opt);
        dOptionsBox.innerHTML += `
          <label for="${id}" class="flex items-start gap-3 p-3 rounded-lg border border-slate-700 bg-slate-800/80 hover:bg-slate-700/80 cursor-pointer transition text-sm text-slate-200">
            <input type="radio" id="${id}" name="defendant_cross" value="${safeOpt}" ${idx === 0 ? 'checked' : ''} class="mt-1 accent-amber-500">
            <span>${safeOpt}</span>
          </label>
        `;
      });

      this.setJudgeQuote(this.crossExamData.judgeIntro);

    } catch (err) {
      console.error(err);
    } finally {
      loadingEl.classList.add('hidden');
      contentEl.classList.remove('hidden');
    }
  }

  // 4. Adım: Hüküm ve Karar Açıklama
  async deliverVerdict() {
    const loadingEl = document.getElementById('verdict-loading');
    const contentEl = document.getElementById('verdict-content');
    loadingEl.classList.remove('hidden');
    contentEl.classList.add('hidden');

    this.setJudgeQuote("Zabıt katibi yazsın! Delilleri tartıyorum, tansiyon hapımı aldım, kararımı açıklıyorum...");

    // 3'lü Tokmak Vuruşu
    window.bakiAudio.playTripleGavel();

    try {
      this.verdictData = await window.bakiEngine.generateVerdict(this.caseData, this.crossExamAnswers);

      // Verileri Arayüze Doldur
      document.getElementById('verdict-case-number').textContent = `${this.verdictData.caseNumber} / ${this.verdictData.decisionNumber}`;
      document.getElementById('verdict-plaintiff-badge').textContent = `%${this.verdictData.plaintiffShare} HAKLI (${this.caseData.plaintiff.split(' ')[0]})`;
      document.getElementById('verdict-defendant-badge').textContent = `%${this.verdictData.defendantShare} KUSURLU (${this.caseData.defendant.split(' ')[0]})`;

      // Oran Barı
      const pBar = document.getElementById('verdict-bar-plaintiff');
      const dBar = document.getElementById('verdict-bar-defendant');
      pBar.style.width = `${this.verdictData.plaintiffShare}%`;
      dBar.style.width = `${this.verdictData.defendantShare}%`;

      // Trip & Kaçış Ölçerler
      const tripScore = this.verdictData.tripScorePlaintiff;
      const escapeScore = this.verdictData.escapeScoreDefendant;
      document.getElementById('score-plaintiff-trip').textContent = `%${tripScore}`;
      document.getElementById('bar-plaintiff-trip').style.width = `${tripScore}%`;
      const tripBadge = document.getElementById('badge-plaintiff-trip');
      if (tripBadge) {
        tripBadge.textContent = tripScore >= 80 ? 'Yüksek Risk' : tripScore >= 60 ? 'Orta Gerilim' : 'Makul';
      }

      document.getElementById('score-defendant-escape').textContent = `%${escapeScore}`;
      document.getElementById('bar-defendant-escape').style.width = `${escapeScore}%`;
      const escapeBadge = document.getElementById('badge-defendant-escape');
      if (escapeBadge) {
        escapeBadge.textContent = escapeScore >= 80 ? 'Tescilli' : escapeScore >= 60 ? 'Şüpheli' : 'Hafif';
      }

      // Fallacy Kartları
      const fallaciesBox = document.getElementById('verdict-fallacies-box');
      fallaciesBox.innerHTML = '';
      (this.verdictData.fallaciesDetected || []).forEach(f => {
        fallaciesBox.innerHTML += `
          <div class="p-3 bg-red-950/40 border border-red-800/60 rounded-xl text-left">
            <div class="flex items-center gap-2 text-red-400 font-bold text-sm mb-1">
              <i class="fas fa-exclamation-triangle"></i>
              <span>${this.escapeHtml(f.name)}</span>
            </div>
            <p class="text-xs text-slate-300 mb-1">${this.escapeHtml(f.desc)}</p>
            <span class="text-[11px] bg-red-900/60 text-red-200 px-2 py-0.5 rounded">${this.escapeHtml(f.penalty)}</span>
          </div>
        `;
      });

      // Baki Bey Nasihat ve Ceza
      document.getElementById('verdict-baki-advice').textContent = this.verdictData.bakiAdvice;
      document.getElementById('verdict-penalty-text').textContent = this.verdictData.penalty;
      document.getElementById('verdict-penalty-clause').textContent = this.verdictData.penaltyClause;

      // Resmi Mahkeme Kararı Kartı Önizlemesi Oluştur
      const previewImg = document.getElementById('court-document-preview');
      const dataUrl = window.courtCardRenderer.renderDocument(this.caseData, this.verdictData);
      previewImg.src = dataUrl;

      // Mühür ve Çan Sesi
      setTimeout(() => {
        window.bakiAudio.playStamp();
        window.bakiAudio.playChime();
        this.setJudgeQuote("GEREĞİ DÜŞÜNÜLDÜ! Karar kesindir. Birbirinizi kırmayın, çayı koyun, cezayı çekin!");
      }, 600);

      // Geçmişe Kaydet
      this.saveToHistory(this.caseData, this.verdictData);

    } catch (err) {
      console.error(err);
    } finally {
      loadingEl.classList.add('hidden');
      contentEl.classList.remove('hidden');
    }
  }

  // Geçmiş Dava Kaydı (localStorage)
  saveToHistory(cData, vData) {
    const item = {
      id: Date.now(),
      topic: cData.topic,
      plaintiff: cData.plaintiff,
      defendant: cData.defendant,
      date: vData.date,
      plaintiffShare: vData.plaintiffShare,
      defendantShare: vData.defendantShare,
      penalty: vData.penalty
    };
    this.history.unshift(item);
    if (this.history.length > 20) this.history.pop();
    localStorage.setItem('baki_case_history', JSON.stringify(this.history));
    this.renderHistoryList();
  }

  renderHistoryList() {
    const container = document.getElementById('history-list-container');
    if (!container) return;

    if (this.history.length === 0) {
      container.innerHTML = `<p class="text-slate-400 text-center py-6 text-sm">Henüz görülmüş bir dava bulunmuyor.</p>`;
      return;
    }

    container.innerHTML = '';
    this.history.forEach(item => {
      container.innerHTML += `
        <div class="p-3 bg-slate-800/80 border border-slate-700 rounded-xl flex items-center justify-between gap-2 text-left">
          <div class="min-w-0">
            <h4 class="font-bold text-amber-300 text-sm truncate">${this.escapeHtml(item.topic)}</h4>
            <p class="text-xs text-slate-300 truncate">${this.escapeHtml(item.plaintiff)} vs ${this.escapeHtml(item.defendant)}</p>
            <span class="text-[11px] text-slate-400">${this.escapeHtml(item.date)} • %${Number(item.plaintiffShare) || 0} Haklılık</span>
          </div>
          <span class="shrink-0 text-xs bg-red-900/60 text-red-200 px-2 py-1 rounded border border-red-800 text-right max-w-[140px] truncate">
            ${this.escapeHtml(item.penalty)}
          </span>
        </div>
      `;
    });
  }

  // Dava Sıfırlama
  resetCase() {
    this.caseData = { topic: '', plaintiff: '', defendant: '', plaintiffArg: '', defendantArg: '', evidence: '' };
    this.crossExamData = null;
    this.verdictData = null;
    this.topicInput.value = '';
    this.plaintiffInput.value = '';
    this.defendantInput.value = '';
    this.plaintiffArgInput.value = '';
    this.defendantArgInput.value = '';
    this.evidenceInput.value = '';
    this.goToStep(1);
    this.setJudgeQuote("Yeni bir dava dosyası açıldı. Kim kimin canını sıktı bakalım, anlatın bakalım.");
  }
}

// Başlat
document.addEventListener('DOMContentLoaded', () => {
  window.bakiApp = new BakiApp();
});
