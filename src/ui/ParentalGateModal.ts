import {
  MAX_SELECTED_LANGUAGES,
  SUPPORTED_LANGUAGES,
  type LangCode,
} from '../data/languages';

/**
 * Apple Kids Category (Guideline 1.3) & COPPA Compliant Adult Parental Gate:
 * - Adult-level random addition challenge preventing accidental toddler bypass
 * - Global Multi-Language Selector (choose 1 to 3 display & pronunciation languages from 8 popular languages)
 * - Sound Mute, Reset Adventure & Privacy Summary
 */
export class ParentalGateModal {
  private overlay: HTMLElement;
  private card: HTMLElement;
  private langNotice = '';

  constructor(
    private isMuted: () => boolean,
    private getSelectedLanguages: () => LangCode[],
    private onToggleMute: () => void,
    private onChangeLanguages: (next: LangCode[]) => void,
    private onResetJourney: () => void,
    private onClose: () => void,
  ) {
    this.overlay = document.getElementById('parent-overlay')!;
    this.card = document.getElementById('parent-card-body')!;

    this.overlay.addEventListener('pointerdown', (e) => {
      if (e.target === this.overlay) this.close();
    });
  }

  open(): void {
    this.langNotice = '';
    this.overlay.classList.add('open');
    this.renderMathGate();
  }

  close(): void {
    this.overlay.classList.remove('open');
    this.onClose();
  }

  private renderMathGate(errorText = ''): void {
    const a = 12 + Math.floor(Math.random() * 16);
    const b = 11 + Math.floor(Math.random() * 14);
    const answer = a + b;
    const choices = [answer, answer + 3, answer - 2].sort(() => Math.random() - 0.5);

    this.card.innerHTML = `
      <h2>Khu Vực Dành Cho Phụ Huynh</h2>
      <p>Vui lòng giải phép tính nhỏ dưới đây để mở cài đặt:</p>
      <div class="math-question">${a} + ${b} = ?</div>
      <div class="gate-error">${errorText}</div>
      <div class="answer-grid">
        ${choices.map((c) => `<button class="wood-btn" data-val="${c}">${c}</button>`).join('')}
      </div>
      <button class="wood-btn ghost" id="gate-cancel">Quay lại màn chơi</button>
    `;

    this.card.querySelectorAll<HTMLButtonElement>('button[data-val]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (Number(btn.dataset.val) === answer) {
          this.renderParentPanel();
        } else {
          this.renderMathGate('Chưa đúng rồi, mời bố/mẹ thử lại nhé!');
        }
      });
    });

    this.card.querySelector('#gate-cancel')?.addEventListener('click', () => this.close());
  }

  private toggleLanguage(code: LangCode): void {
    const current = [...this.getSelectedLanguages()];
    const idx = current.indexOf(code);

    if (idx >= 0) {
      if (current.length <= 1) {
        this.langNotice = 'Cần giữ lại ít nhất 1 ngôn ngữ hiển thị & phát âm.';
        this.renderParentPanel();
        return;
      }
      current.splice(idx, 1);
      this.langNotice = '';
      this.onChangeLanguages(current);
      this.renderParentPanel();
      return;
    }

    if (current.length >= MAX_SELECTED_LANGUAGES) {
      this.langNotice = `Tối đa ${MAX_SELECTED_LANGUAGES} ngôn ngữ — chạm để bỏ bớt 1 ngôn ngữ trước khi chọn thêm.`;
      this.renderParentPanel();
      return;
    }

    current.push(code);
    this.langNotice = '';
    this.onChangeLanguages(current);
    this.renderParentPanel();
  }

  private renderParentPanel(): void {
    const muted = this.isMuted();
    const selected = this.getSelectedLanguages();
    const atLimit = selected.length >= MAX_SELECTED_LANGUAGES;

    const chipsHtml = SUPPORTED_LANGUAGES.map((lang) => {
      const orderIdx = selected.indexOf(lang.code);
      const isSelected = orderIdx >= 0;
      const dimmed = !isSelected && atLimit;
      return `
        <button
          class="lang-chip ${isSelected ? 'selected' : ''} ${dimmed ? 'dimmed' : ''}"
          data-lang="${lang.code}"
          type="button"
        >
          <span class="lang-flag">${lang.flag}</span>
          <span class="lang-titles">
            <strong>${lang.nativeName}</strong>
            <small>${lang.viLabel}</small>
          </span>
          ${isSelected ? `<span class="lang-order">${orderIdx + 1}</span>` : ''}
        </button>
      `;
    }).join('');

    this.card.innerHTML = `
      <h2>Cài Đặt Phụ Huynh</h2>
      <p>
        <strong>Kính Lúp Thám Hiểm</strong> — Trọn Bộ 3 Chương • 12 Thế Giới • 72 Loài Vật<br/>
        • 0% quảng cáo • 0% thu thập dữ liệu trẻ em • 8 ngôn ngữ chuẩn giọng dễ thương
      </p>

      <div class="lang-section">
        <div class="lang-section-head">
          <span>🌍 Ngôn Ngữ Hiển Thị &amp; Phát Âm</span>
          <span class="lang-counter">${selected.length} / ${MAX_SELECTED_LANGUAGES}</span>
        </div>
        <div class="lang-grid">${chipsHtml}</div>
        <div class="lang-hint">
          ${this.langNotice || 'Chọn từ 1 đến tối đa 3 ngôn ngữ (hiển thị & đọc theo đúng thứ tự số 1 → 2 → 3).'}
        </div>
      </div>

      <div class="parent-actions">
        <button class="wood-btn secondary" id="btn-mute">
          ${muted ? '🔊 Bật Âm Thanh' : '🔇 Tắt Âm Thanh'}
        </button>
        <button class="wood-btn" id="btn-reset">🔄 Chơi Lại Hành Trình Từ Đầu</button>
        <a class="wood-btn ghost" href="./privacy.html" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">🛡️ Chính Sách Quyền Riêng Tư (COPPA)</a>
        <button class="wood-btn ghost" id="btn-done">Đóng &amp; Quay Lại Chơi</button>
      </div>
    `;

    this.card.querySelectorAll<HTMLButtonElement>('button[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.lang as LangCode;
        this.toggleLanguage(code);
      });
    });

    this.card.querySelector('#btn-mute')?.addEventListener('click', () => {
      this.onToggleMute();
      this.renderParentPanel();
    });

    this.card.querySelector('#btn-reset')?.addEventListener('click', () => {
      this.onResetJourney();
      this.close();
    });

    this.card.querySelector('#btn-done')?.addEventListener('click', () => this.close());
  }
}
