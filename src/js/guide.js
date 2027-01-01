import { head, back, next, icon } from './ui.js';

export class Guide {
  title = '개념 노트';
  render(root) {
    root.innerHTML = `<article class="wrap narrow lesson">
      ${head('Concept notes', '매개변수를 질의 함수로 바꾸기', 'Replace Parameter with Query · 마틴 파울러의 리팩터링')}
      <section class="panel reading">
        <h2>${icon('book')}질의란 무엇인가요?</h2>
        <p>여기서 질의는 상태를 바꾸지 않고 필요한 값을 얻는 일입니다. 이미 넘긴 객체의 속성을 읽는 것만으로도 충분합니다. 데이터베이스에 접속할 필요는 없습니다.</p>
        <div class="formula"><code>f(x, x.value)</code>${icon('arrow')}<code>f(x)</code></div>
        <p>오른쪽 함수는 안에서 <code>x.value</code>를 읽습니다. 예매 화면은 예매 정보 하나만 건네고, 조조 요금 판정에 어떤 값이 필요한지는 요금 함수가 맡습니다.</p>
      </section>
      <section class="panel reading">
        <h2>${icon('quiz')}바꾸기 전에 세 가지를 확인하세요</h2>
        <ol>
          <li><strong>같은 뜻인가요?</strong> 모든 호출에서 두 번째 인수가 예매 정보에 적힌 상영 시각과 같아야 합니다. 할인 행사에서 기준 시각을 별도로 정한다면 그 값을 보존하세요.</li>
          <li><strong>같은 값을 얻나요?</strong> 데이터가 중간에 바뀌거나 조회에 부작용이 있으면 이전과 결과가 달라질 수 있습니다. 특히 현재 시각과 상영 시각은 다릅니다.</li>
          <li><strong>이미 접근할 수 있나요?</strong> 별도 서버나 전역 설정에 의존해야 한다면 호출하는 쪽에서 확정한 값을 넘기는 편이 더 단순할 수 있습니다.</li>
        </ol>
      </section>
      <section class="panel reading">
        <h2>${icon('code')}실제 코드에 적용할 때</h2>
        <p>먼저 정상 입력과 요금 경계의 결과를 테스트로 고정하세요. 함수 안으로 조회를 옮긴 뒤, 매개변수와 호출부의 인수를 함께 제거하고 테스트를 다시 실행합니다.</p>
        <p>자바스크립트는 함수에 남은 인수를 더 넘겨도 허용합니다. 테스트가 통과해도 호출부에 옛 코드가 남을 수 있어 사용처를 함께 검색해야 합니다. 공개 API라면 기존 사용자의 의도도 확인하세요.</p>
        <p>함수를 선언할 때의 <code>hour</code>는 값을 받는 자리인 <strong>매개변수</strong>입니다. 함수를 부를 때 그 자리에 넘기는 <code>booking.hour</code>는 <strong>인수</strong>입니다. 이 예제에서는 처음부터 전달하던 <code>booking</code> 하나면 충분합니다.</p>
      </section>
      <div class="sources">
        <a href="https://refactoring.com/catalog/replaceParameterWithQuery.html" target="_blank" rel="noopener noreferrer">파울러의 원문 예제 ${icon('external')}</a>
        <a href="https://refactoring.com/catalog/replaceQueryWithParameter.html" target="_blank" rel="noopener noreferrer">반대 기법 · Replace Query with Parameter ${icon('external')}</a>
      </div>
      <div class="lesson-foot">${back('요금 실험','lab')}${next('코드 비교','code')}</div>
    </article>`;
  }
}
