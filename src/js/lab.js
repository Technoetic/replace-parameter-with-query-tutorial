import { DEFAULT, HOURS, LIMIT, clean, opposite, quote, time, won } from './cinema.js';
import { read, write } from './session.js';
import { icon, next } from './ui.js';

function hero() {
  return `<header class="hero">
    <div class="wrap hero-inner">
      <div class="eyebrow" lang="en">Replace Parameter with Query</div>
      <h1>매개변수를 질의 함수로 바꾸기</h1>
      <p>예매 정보에 있는 상영 시각을 요금 함수에 또 넘겨야 할까요?</p>
    </div>
  </header>`;
}

function boxOffice() {
  return `<section class="panel booking" aria-labelledby="booking-title">
    <div class="row-title"><h2 id="booking-title">${icon('ticket')}영화 예매</h2>
      <button class="reset" data-act="reset">${icon('reset')}초기화</button>
    </div>
    <fieldset>
      <legend>상영 시각</legend>
      <div class="hours">${HOURS.map(hour => `<button data-hour="${hour}">${time(hour)}</button>`).join('')}</div>
    </fieldset>
    <div class="seats"><span>관람 인원</span>
      <div class="counter">
        <button data-act="minus" aria-label="한 명 줄이기">${icon('minus')}</button>
        <span class="count"></span>
        <button data-act="plus" aria-label="한 명 늘리기">${icon('plus')}</button>
      </div>
    </div>
    <div class="ticket">
      <div class="ticket-body">
        <div class="ticket-line"><span class="tariff"></span><span class="summary"></span></div>
        <div class="ticket-line"><strong>예매 금액</strong><strong class="price"></strong></div>
      </div>
      <div class="stub" aria-hidden="true"><div class="bars"></div><span>ADMIT</span></div>
    </div>
  </section>`;
}

function flowPanel() {
  return `<section class="panel flow" aria-labelledby="flow-title">
    <div class="row-title"><h2 id="flow-title">${icon('flow')}데이터 흐름</h2>
      <div class="segment" role="group" aria-label="리팩토링 전후 비교">
        <button data-mode="before">변경 전</button><button data-mode="after">변경 후</button>
      </div>
    </div>
    <div class="diagram" aria-hidden="true">
      <div class="endpoint caller">${icon('monitor')}예매 화면</div>
      <div class="lines">
        <div class="wire object"><span>booking<small></small></span></div>
        <div class="wire arg"><span></span></div>
      </div>
      <div class="endpoint callee"><span class="fx">ƒ<span>(x)</span></span>요금 함수</div>
    </div>
    <div class="console"><code></code><span class="result"></span></div>
    <div class="explain"><p></p><button class="experiment" data-act="experiment"></button></div>
    <p class="sr-only live" role="status" aria-live="polite" aria-atomic="true"></p>
  </section>`;
}

export class Lab {
  title = '매개변수를 질의 함수로 바꾸기';

  render(root, { mode }) {
    const state = clean(read('experiment'));
    if (mode) state.mode = mode;
    root.innerHTML = hero() + `<div class="wrap stage">
      <div class="panels">${boxOffice()}${flowPanel()}</div>
      <div class="lab-foot"><p>${icon('clock')}<span>오전 11시 전 <b>조조 8,000원</b><i></i>11시부터 <b>일반 12,000원</b></span></p>
        ${next('코드로 살펴보기','code')}</div>
    </div>`;
    const stage = root.querySelector('.stage');
    this.stage = stage;
    this.state = state;
    this.paint();
    stage.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || button.disabled) return;
      const { hour, mode, act } = button.dataset;
      if (hour) state.hour = Number(hour);
      if (mode) state.mode = mode;
      if (act === 'minus') state.count--;
      if (act === 'plus') state.count++;
      if (act === 'experiment') {
        if (state.mode === 'after') {
          state.mode = 'before';
          state.mismatch = true;
        } else state.mismatch = !state.mismatch;
      }
      if (act === 'reset') Object.assign(state, DEFAULT);
      if (mode || act === 'experiment' || act === 'reset') {
        const url = new URL(location.href);
        if (state.mode === 'after') url.searchParams.set('mode', 'after');
        else url.searchParams.delete('mode');
        history.replaceState(history.state, '', url);
      }
      this.paint();
    });
  }

  paint() {
    const find = selector => this.stage.querySelector(selector);
    const { hour, count, mismatch, mode } = this.state;
    const { argument, expected, received, difference } = quote(this.state);
    const after = mode === 'after';
    const error = difference !== 0;
    write('experiment', this.state);
    this.stage.dataset.mode = mode;
    this.stage.dataset.error = String(error);
    for (const button of this.stage.querySelectorAll('[data-hour]')) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.hour) === hour));
    }
    for (const button of this.stage.querySelectorAll('[data-mode]')) {
      button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    }
    find('.count').textContent = count + '명';
    find('[data-act="minus"]').disabled = count === 1;
    find('[data-act="plus"]').disabled = count === LIMIT;
    find('.tariff').textContent = hour < 11 ? '조조' : '일반';
    find('.summary').textContent = time(hour) + ' 상영  ·  ' + won(expected / count) + ' × ' + count + '명';
    find('.price').textContent = won(expected);
    find('.object small').textContent = 'hour: ' + hour + ', count: ' + count;
    find('.arg span').textContent = 'hour = ' + argument;
    const second = after ? '' : ', <em>' + (error ? argument : 'booking.hour') + '</em>';
    find('.console code').innerHTML = 'total(<span>booking</span>' + second + ')';
    find('.result').innerHTML = icon('arrow') + won(received);
    let text;
    let action;
    if (after) {
      text = '요금 함수가 booking.hour에서 시각을 읽습니다. 예매 정보만 넘기면 됩니다.';
      action = icon('reset') + '오류 재현하기';
    } else if (mismatch) {
      text = time(hour) + ' 상영인데 ' + time(argument) + '를 넘겨 ' + won(Math.abs(difference))
        + (difference > 0 ? '이 더' : '이 덜') + ' 청구됩니다. ‘변경 후’를 눌러 보세요.';
      action = icon('reset') + '시각 복원';
    } else {
      text = '상영 시각을 두 번 전달합니다. 두 값이 다르면 요금은 어떻게 될까요?';
      action = icon('warning') + '다른 시각 넘기기';
    }
    find('.explain p').textContent = text;
    if (after) {
      const read = document.createElement('code');
      read.textContent = 'booking.hour';
      const [start, end] = text.split(read.textContent);
      find('.explain p').replaceChildren(start, read, end);
    }
    const button = find('.experiment');
    button.innerHTML = action;
    button.title = error ? '상영 시각과 일치시키기' : '변경 전 코드에 ' + time(opposite(hour)) + '를 잘못 전달합니다.';
    find('.live').textContent = `${time(hour)} 상영, ${count}명, 예매 금액 ${won(expected)}. ${after ? '변경 후' : '변경 전'} 함수 결과 ${won(received)}. ${text}`;
  }
}
